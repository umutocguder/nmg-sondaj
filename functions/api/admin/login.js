/**
 * Created by 11Hopem
 * Copyright (c) 2026 11Hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

import {
  buildSessionCookie,
  getSessionSecret,
  jsonResponse,
  logCloudAudit,
  signSessionToken,
  timingSafeEqual
} from '../../_lib/adminUtils.js';

/**
 * Authenticates an admin session using timing-safe password check and HttpOnly HMAC cookie.
 */
export async function onRequestPost(context) {
  const { request, env } = context;
  const expected = String(env?.ADMIN_PASSWORD || '');
  const secret = getSessionSecret(env);

  if (!expected || !secret) {
    return jsonResponse({ ok: false, error: 'Admin password is not configured on server.' }, 503);
  }

  let body = {};
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ ok: false, error: 'Invalid JSON payload.' }, 400);
  }

  const candidate = String(body?.password || '');
  if (!candidate || !timingSafeEqual(candidate, expected)) {
    context.waitUntil(
      logCloudAudit('security_audit_logs', 'admin_login_failed', {
        path: '/api/admin/login',
        country: request.cf?.country || 'unknown'
      })
    );
    return jsonResponse({ ok: false, error: 'Invalid credentials.' }, 401);
  }

  const token = await signSessionToken({ role: 'admin' }, secret);
  context.waitUntil(
    logCloudAudit('security_audit_logs', 'admin_login_success', {
      path: '/api/admin/login',
      country: request.cf?.country || 'unknown'
    })
  );

  return jsonResponse(
    { ok: true, authenticated: true },
    200,
    { 'Set-Cookie': buildSessionCookie(token, request) }
  );
}
