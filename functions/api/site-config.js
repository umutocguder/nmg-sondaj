/**
 * Created by 11Hopem
 * Copyright (c) 2026 11Hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

import { jsonResponse } from '../_lib/adminUtils.js';
import { buildSiteConfigFromRows, ensureCmsSchema } from '../_lib/cmsUtils.js';

const PUBLIC_CACHE = { 'Cache-Control': 'public, max-age=60' };

/**
 * Serves the public site layout, custom sections, and text overrides from D1.
 */
export async function onRequestGet(context) {
  const { env } = context;
  if (!env?.DB) {
    return jsonResponse({ ok: true, ...buildSiteConfigFromRows([]) }, 200, PUBLIC_CACHE);
  }

  const readConfig = async () => {
    const res = await env.DB.prepare('SELECT key, value_json, updated_at FROM site_settings').all();
    const rows = Array.isArray(res?.results) ? res.results : [];
    return buildSiteConfigFromRows(rows);
  };

  try {
    return jsonResponse({ ok: true, ...(await readConfig()) }, 200, PUBLIC_CACHE);
  } catch {
    try {
      await ensureCmsSchema(env.DB);
      return jsonResponse({ ok: true, ...(await readConfig()) }, 200, PUBLIC_CACHE);
    } catch {
      return jsonResponse({ ok: true, ...buildSiteConfigFromRows([]) }, 200);
    }
  }
}
