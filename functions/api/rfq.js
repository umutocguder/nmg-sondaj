/**
 * Created by 11Hopem
 * Copyright (c) 2026 11Hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

import { validateRfqRequest } from '../../src/lib/drillingEngine.js';
import {
  checkRateLimit,
  getSessionSecret,
  hasValidSameOrigin,
  hashClientIp,
  jsonResponse,
  readBodyCapped,
  signSessionToken,
  timingSafeEqual,
  verifySessionToken
} from '../_lib/adminUtils.js';
import { ensureCmsSchema } from '../_lib/cmsUtils.js';

const MAX_RFQ_BODY_BYTES = 16 * 1024;
const RFQ_MAX_PER_HOUR = 8;
const RFQ_WINDOW_SEC = 60 * 60;
const CHALLENGE_TOKEN_TTL_SEC = 4 * 60 * 60;
const NONCE_RETENTION_SEC = CHALLENGE_TOKEN_TTL_SEC + 60 * 60;
const EXTERNAL_TIMEOUT_MS = 5000;

function deriveRfqKey(env, purpose) {
  const secret = getSessionSecret(env);
  return secret ? `${secret}:${purpose}` : '';
}

async function hashCaptchaAnswer(secret, nonce, answer) {
  const bytes = new TextEncoder().encode(`${secret}:${nonce}:${String(answer).trim()}`);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Issues a server-signed CAPTCHA challenge (never exposing the expected answer) and public Turnstile site key.
 */
export async function onRequestGet(context) {
  const { env } = context;
  const challengeKey = deriveRfqKey(env, 'rfq-challenge');
  if (!challengeKey) {
    return jsonResponse({ ok: false, error: 'RFQ security is not configured.' }, 503);
  }
  const a = Math.floor(Math.random() * 12) + 3;
  const b = Math.floor(Math.random() * 12) + 2;
  const nonce = crypto.randomUUID().slice(0, 12);
  const ansHash = await hashCaptchaAnswer(challengeKey, nonce, String(a + b));
  const token = await signSessionToken(
    { purpose: 'rfq_captcha', nonce, ansHash },
    challengeKey
  );
  return jsonResponse({
    ok: true,
    turnstileSiteKey: String(env?.TURNSTILE_SECRET_KEY || '').trim() ? String(env?.TURNSTILE_SITE_KEY || '') : '',
    challenge: {
      token,
      questionText: `${a} + ${b} = ?`
    }
  });
}

/**
 * Validates and persists customer RFQ submissions into D1 with rate-limiting, honeypot, and server verification.
 */
export async function onRequestPost(context) {
  const { request, env } = context;
  if (!hasValidSameOrigin(request)) {
    return jsonResponse({ ok: false, error: 'Forbidden origin.' }, 403);
  }
  const challengeKey = deriveRfqKey(env, 'rfq-challenge');
  const ipKey = deriveRfqKey(env, 'rfq-ip');
  if (!challengeKey) {
    return jsonResponse({ ok: false, error: 'RFQ security is not configured.' }, 503);
  }
  if (!env?.DB) {
    return jsonResponse({ ok: false, error: 'RFQ storage is not configured.' }, 503);
  }

  const rawText = await readBodyCapped(request, MAX_RFQ_BODY_BYTES);
  if (rawText === null) {
    return jsonResponse({ ok: false, error: 'Request payload is too large.' }, 413);
  }

  let body = {};
  try {
    body = JSON.parse(rawText || '{}');
  } catch {
    return jsonResponse({ ok: false, error: 'Invalid JSON payload.' }, 400);
  }

  await ensureCmsSchema(env.DB);

  const ipHash = await hashClientIp(request, ipKey);
  const rate = await checkRateLimit(env.DB, `rfq:${ipHash}`, RFQ_MAX_PER_HOUR, RFQ_WINDOW_SEC, RFQ_WINDOW_SEC, { increment: true });
  if (!rate.allowed) {
    return jsonResponse(
      { ok: false, error: 'Too many quote requests from your connection. Please wait before trying again.' },
      429,
      { 'Retry-After': String(rate.retryAfter) }
    );
  }

  if (body?.honeypot && String(body.honeypot).trim() !== '') {
    return jsonResponse({ ok: false, error: 'Automated bot submission rejected.' }, 400);
  }

  const turnstileSecret = String(env?.TURNSTILE_SECRET_KEY || '').trim();
  if (turnstileSecret) {
    const cfToken = String(body?.turnstileToken || '').trim();
    if (!cfToken) {
      return jsonResponse({ ok: false, error: 'Human verification required.' }, 400);
    }
    let verifyJson;
    try {
      const verifyRes = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          secret: turnstileSecret,
          response: cfToken,
          remoteip: request.headers.get('CF-Connecting-IP') || undefined
        }),
        signal: AbortSignal.timeout(EXTERNAL_TIMEOUT_MS)
      });
      verifyJson = await verifyRes.json().catch(() => ({}));
    } catch {
      return jsonResponse({ ok: false, error: 'Human verification is temporarily unavailable.' }, 503);
    }
    if (!verifyJson?.success) {
      return jsonResponse({ ok: false, error: 'Turnstile verification failed.' }, 400);
    }
  } else {
    const verifiedChallenge = await verifySessionToken(String(body?.challengeToken || ''), challengeKey);
    if (!verifiedChallenge || verifiedChallenge.purpose !== 'rfq_captcha' || !verifiedChallenge.nonce) {
      return jsonResponse({ ok: false, error: 'CAPTCHA challenge expired or invalid.' }, 400);
    }
    const answer = String(body?.captchaAnswer || '').trim();
    const expectedHash = String(verifiedChallenge.ansHash || '');
    const actualHash = await hashCaptchaAnswer(challengeKey, String(verifiedChallenge.nonce), answer);
    if (!answer || !expectedHash || !timingSafeEqual(actualHash, expectedHash)) {
      return jsonResponse({ ok: false, error: 'Incorrect CAPTCHA answer.' }, 400);
    }

    const nowSec = Math.floor(Date.now() / 1000);
    try {
      await env.DB.prepare(`
        DELETE FROM login_rate_limits
        WHERE (ip_hash LIKE 'nonce:%' AND first_attempt_at < ?1)
           OR (ip_hash NOT LIKE 'nonce:%' AND first_attempt_at < ?2 AND locked_until <= ?3)
      `).bind(nowSec - NONCE_RETENTION_SEC, nowSec - RFQ_WINDOW_SEC, nowSec).run();
    } catch {}

    const nonceKey = `nonce:${String(verifiedChallenge.nonce).slice(0, 24)}`;
    let nonceInserted = false;
    try {
      const res = await env.DB.prepare(
        'INSERT OR IGNORE INTO login_rate_limits (ip_hash, attempts, first_attempt_at, locked_until) VALUES (?, 1, ?, 0)'
      ).bind(nonceKey, nowSec).run();
      nonceInserted = Number(res?.meta?.changes) > 0;
    } catch {
      return jsonResponse({ ok: false, error: 'Verification is temporarily unavailable.' }, 503);
    }
    if (!nonceInserted) {
      return jsonResponse({ ok: false, error: 'CAPTCHA challenge expired or invalid.' }, 400);
    }
  }

  const validation = validateRfqRequest({
    full_name: body?.full_name,
    company_name: body?.company_name,
    email: body?.email,
    phone: body?.phone,
    product_category: body?.product_category,
    target_diameter_mm: body?.target_diameter_mm,
    target_depth_meters: body?.target_depth_meters,
    project_notes: body?.project_notes,
    kvkk_consent: body?.kvkk_consent === true || body?.kvkk_consent === 1,
    honeypot: body?.honeypot || ''
  });

  if (!validation.ok) {
    return jsonResponse({ ok: false, error: validation.error }, 400);
  }

  const rec = validation.record;
  const rfqCode = `NMG-RFQ-${new Date().getFullYear()}-${crypto.randomUUID().slice(0, 6).toUpperCase()}`;
  const createdAt = new Date().toISOString();

  await env.DB.prepare(`
    INSERT INTO rfq_requests (
      rfq_code, full_name, company_name, email, phone,
      product_category, target_diameter_mm, target_depth_meters,
      project_notes, kvkk_consent, status, ip_hash, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 'PENDING_ENGINEERING_REVIEW', ?, ?)
  `)
    .bind(
      rfqCode,
      rec.full_name,
      rec.company_name,
      rec.email,
      rec.phone,
      rec.product_category,
      rec.target_diameter_mm,
      rec.target_depth_meters,
      rec.project_notes,
      ipHash,
      createdAt
    )
    .run();

  if (env?.RFQ_WEBHOOK_URL) {
    const notify = fetch(String(env.RFQ_WEBHOOK_URL), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        rfq_code: rfqCode,
        full_name: rec.full_name,
        company_name: rec.company_name,
        email: rec.email,
        phone: rec.phone,
        product_category: rec.product_category,
        target_diameter_mm: rec.target_diameter_mm,
        target_depth_meters: rec.target_depth_meters,
        project_notes: rec.project_notes,
        created_at: createdAt
      }),
      signal: AbortSignal.timeout(EXTERNAL_TIMEOUT_MS)
    }).catch(() => {});
    if (typeof context.waitUntil === 'function') {
      context.waitUntil(notify);
    } else {
      await notify;
    }
  }

  return jsonResponse({ ok: true, rfq_code: rfqCode, created_at: createdAt }, 201);
}
