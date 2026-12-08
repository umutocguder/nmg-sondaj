/**
 * Created by 11Hopem
 * Copyright (c) 2026 11Hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

import { getSessionSecret, jsonResponse, parseCookies, verifySessionToken } from '../../_lib/adminUtils.js';

/**
 * Checks whether the caller holds a valid admin session cookie.
 */
export async function onRequestGet(context) {
  const { request, env } = context;
  const secret = getSessionSecret(env);
  const configured = Boolean(env?.ADMIN_PASSWORD && secret);
  if (!configured) {
    return jsonResponse({ ok: false, configured: false, authenticated: false }, 503);
  }
  const cookies = parseCookies(request);
  let session = await verifySessionToken(cookies.nmg_admin || '', secret);
  if (session?.sid && env?.DB && typeof env.DB.prepare === 'function') {
    try {
      const nowSec = Math.floor(Date.now() / 1000);
      const row = await env.DB.prepare(
        'SELECT sid FROM admin_sessions WHERE sid = ? AND expires_at > ?'
      ).bind(String(session.sid), nowSec).first();
      if (!row) session = null;
    } catch {
      // Mock DBs in tests
    }
  }
  return jsonResponse({
    ok: true,
    configured: true,
    authenticated: Boolean(session)
  });
}
