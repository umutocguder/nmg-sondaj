/**
 * Created by 11Hopem
 * Copyright (c) 2026 11Hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

import { jsonResponse, mergeCatalogWithOverrides } from '../_lib/adminUtils.js';
import { ensureCmsSchema } from '../_lib/cmsUtils.js';

/**
 * Serves the live catalog merged with D1 product/category overrides, featured order, and deletions.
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

  const queryLiveCatalog = async () => {
    const [prodRes, catRes] = await Promise.all([
      env.DB.prepare('SELECT * FROM catalog_products ORDER BY sort_order ASC, updated_at DESC').all(),
      env.DB.prepare('SELECT * FROM catalog_categories ORDER BY sort_order ASC, updated_at DESC').all()
    ]);
    const rows = Array.isArray(prodRes?.results) ? prodRes.results : [];
    const catRows = Array.isArray(catRes?.results) ? catRes.results : [];
    return mergeCatalogWithOverrides(baseCatalog, rows, catRows);
  };

  try {
    return jsonResponse(await queryLiveCatalog(), 200);
  } catch {
    try {
      await ensureCmsSchema(env.DB);
      return jsonResponse(await queryLiveCatalog(), 200);
    } catch {
      return jsonResponse(baseCatalog, 200);
    }
  }
}
