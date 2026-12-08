/**
 * Created by 11Hopem
 * Copyright (c) 2026 11Hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

import {
  buildSessionCookie,
  getSessionSecret,
  hasValidSameOrigin,
  jsonResponse,
  logAdminAudit,
  parseCookies,
  verifySessionToken
} from '../../_lib/adminUtils.js';

/**
 * Revokes the current admin session in D1 (if present) and clears the session cookie.
 */
export async function onRequestPost(context) {
  const { request, env } = context;
  if (request.headers.get('Origin') && !hasValidSameOrigin(request)) {
    return jsonResponse({ ok: false, error: 'Forbidden origin.' }, 403);
  }

  const secret = getSessionSecret(env);
  const cookies = parseCookies(request);
  const session = secret ? await verifySessionToken(cookies.nmg_admin || '', secret) : null;
  if (session?.sid && env?.DB && typeof env.DB.prepare === 'function') {
    try {
      await env.DB.prepare('DELETE FROM admin_sessions WHERE sid = ?').bind(String(session.sid)).run();
    } catch {
      // Allow mock DBs in tests
    }
  }
  if (session) {
    await logAdminAudit(env, request, 'admin_logout', {});
  }

  return jsonResponse(
    { ok: true, authenticated: false },
    200,
    { 'Set-Cookie': buildSessionCookie('', request, 0) }
  );
}
