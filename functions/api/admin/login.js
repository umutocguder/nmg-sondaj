/**
 * Created by 11Hopem
 * Copyright (c) 2026 11Hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

import {
  buildSessionCookie,
  checkRateLimit,
  getSessionSecret,
  hasValidSameOrigin,
  hashClientIp,
  jsonResponse,
  logAdminAudit,
  readBodyCapped,
  signSessionToken,
  timingSafeEqual
} from '../../_lib/adminUtils.js';
import { ensureCmsSchema } from '../../_lib/cmsUtils.js';

const LOGIN_MAX_FAILS = 5;
const LOGIN_WINDOW_SEC = 15 * 60;
const LOGIN_LOCK_SEC = 15 * 60;
const SESSION_TTL_SEC = 60 * 60 * 4;

/**
 * Authenticates an admin session using HTTPS check, Origin guard, D1 rate limit, timing-safe password check, and revocable HttpOnly HMAC cookie.
 */
export async function onRequestPost(context) {
  const { request, env } = context;
  const reqUrl = new URL(request.url);
  if (reqUrl.protocol !== 'https:' && reqUrl.hostname !== 'localhost' && reqUrl.hostname !== '127.0.0.1') {
    return jsonResponse({ ok: false, error: 'HTTPS required.' }, 403);
  }
  if (!hasValidSameOrigin(request)) {
    return jsonResponse({ ok: false, error: 'Forbidden origin.' }, 403);
  }

  const expected = String(env?.ADMIN_PASSWORD || '');
  const secret = getSessionSecret(env);

  if (!expected || !secret) {
    return jsonResponse({ ok: false, error: 'Admin password or session secret is not configured on server.' }, 503);
  }

  if (!env?.DB || typeof env.DB.prepare !== 'function') {
    return jsonResponse({ ok: false, error: 'Login storage is not configured.' }, 503);
  }
  await ensureCmsSchema(env.DB);

  const rawBody = await readBodyCapped(request, 4096);
  if (rawBody === null) {
    return jsonResponse({ ok: false, error: 'Request payload is too large.' }, 413);
  }
  let body = {};
  try {
    body = JSON.parse(rawBody || '{}');
  } catch {
    return jsonResponse({ ok: false, error: 'Invalid JSON payload.' }, 400);
  }

  const ipHash = await hashClientIp(request, secret);
  const rateKey = `login:${ipHash}`;
  const attempt = await checkRateLimit(env.DB, rateKey, LOGIN_MAX_FAILS, LOGIN_WINDOW_SEC, LOGIN_LOCK_SEC);
  if (!attempt.allowed) {
    return jsonResponse(
      { ok: false, error: 'Too many login attempts. Please wait 15 minutes.' },
      429,
      { 'Retry-After': String(attempt.retryAfter) }
    );
  }

  const candidate = String(body?.password || '');
  if (!candidate || !timingSafeEqual(candidate, expected)) {
    const failed = await checkRateLimit(env.DB, rateKey, LOGIN_MAX_FAILS, LOGIN_WINDOW_SEC, LOGIN_LOCK_SEC, { increment: true });
    await logAdminAudit(env, request, 'admin_login_failed', { path: '/api/admin/login' });
    if (!failed.allowed) {
      return jsonResponse(
        { ok: false, error: 'Too many login attempts. Please wait 15 minutes.' },
        429,
        { 'Retry-After': String(failed.retryAfter) }
      );
    }
    return jsonResponse({ ok: false, error: 'Invalid credentials.' }, 401);
  }

  await checkRateLimit(env.DB, rateKey, LOGIN_MAX_FAILS, LOGIN_WINDOW_SEC, LOGIN_LOCK_SEC, { reset: true });

  const sid = crypto.randomUUID();
  const nowSec = Math.floor(Date.now() / 1000);
  if (env?.DB && typeof env.DB.prepare === 'function') {
    try {
      await env.DB.prepare('DELETE FROM admin_sessions WHERE expires_at <= ?').bind(nowSec).run();
      await env.DB.prepare(
        'INSERT INTO admin_sessions (sid, expires_at, created_at) VALUES (?, ?, ?)'
      ).bind(sid, nowSec + SESSION_TTL_SEC, new Date().toISOString()).run();
    } catch (err) {
      console.error('Admin session insert failed', err);
      return jsonResponse({ ok: false, error: 'Session storage unavailable.' }, 503);
    }
  }

  const token = await signSessionToken({ role: 'admin', sid }, secret);
  await logAdminAudit(env, request, 'admin_login_success', { path: '/api/admin/login' });

  return jsonResponse(
    { ok: true, authenticated: true },
    200,
    { 'Set-Cookie': buildSessionCookie(token, request) }
  );
}
