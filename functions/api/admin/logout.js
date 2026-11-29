/**
 * Created by 11Hopem
 * Copyright (c) 2026 11Hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

import { buildSessionCookie, jsonResponse } from '../../_lib/adminUtils.js';

/**
 * Clears the admin session cookie.
 */
export async function onRequestPost(context) {
  return jsonResponse(
    { ok: true, authenticated: false },
    200,
    { 'Set-Cookie': buildSessionCookie('', context.request, 0) }
  );
}
