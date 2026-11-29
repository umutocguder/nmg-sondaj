/**
 * Created by 11Hopem
 * Copyright (c) 2026 11Hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

import { jsonResponse, mergeCatalogWithOverrides } from '../_lib/adminUtils.js';

/**
 * Serves the live catalog merged with D1 overrides, additions, and deletions.
 */
export async function onRequestGet(context) {
  const { request, env } = context;
  const assetUrl = new URL('/data/catalog.json', request.url);
  const baseRes = env?.ASSETS ? await env.ASSETS.fetch(assetUrl) : await fetch(assetUrl);
  if (!baseRes.ok) {
    return jsonResponse({ ok: false, error: 'Base catalog not found.' }, 500);
  }
  const baseCatalog = await baseRes.json();

  if (!env?.DB) {
    return jsonResponse(baseCatalog, 200);
  }

  try {
    const result = await env.DB.prepare(
      'SELECT * FROM catalog_products ORDER BY sort_order ASC, updated_at DESC'
    ).all();
    const rows = Array.isArray(result?.results) ? result.results : [];
    const merged = mergeCatalogWithOverrides(baseCatalog, rows);
    return jsonResponse(merged, 200);
  } catch {
    return jsonResponse(baseCatalog, 200);
  }
}
