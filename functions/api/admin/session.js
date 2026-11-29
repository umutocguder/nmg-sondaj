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
  const configured = Boolean(env?.ADMIN_PASSWORD && getSessionSecret(env));
  if (!configured) {
    return jsonResponse({ ok: false, configured: false, authenticated: false }, 503);
  }
  const cookies = parseCookies(request);
  const session = await verifySessionToken(cookies.nmg_admin || '', getSessionSecret(env));
  return jsonResponse({
    ok: true,
    configured: true,
    authenticated: Boolean(session)
  });
}
