/**
 * Created by 11Hopem
 * Copyright (c) 2026 11Hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

import { getSessionSecret, jsonResponse, loadAdminSession, parseCookies } from '../../_lib/adminUtils.js';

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
  const { session } = await loadAdminSession(env, cookies.nmg_admin || '', secret);
  return jsonResponse({
    ok: true,
    configured: true,
    authenticated: Boolean(session)
  });
}
