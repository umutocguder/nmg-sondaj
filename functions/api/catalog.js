/**
 * Created by 11Hopem
 * Copyright (c) 2026 11Hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

import { jsonResponse, mergeCatalogWithOverrides } from '../_lib/adminUtils.js';
import { ensureCmsSchema, loadProductOrderMap } from '../_lib/cmsUtils.js';

const CATALOG_CACHE_HEADER = 'public, max-age=60, stale-while-revalidate=300';

function projectHomeCatalog(catalog) {
  return {
    cats: catalog.cats || [],
    figures: catalog.figures || [],
    products: (catalog.products || []).map((p) => ({
      id: p.id,
      cat: p.cat,
      name: p.name,
      code: p.code,
      cols: p.cols,
      tables: p.tables,
      imgs: Array.isArray(p.imgs) && p.imgs.length ? [p.imgs[0]] : [],
      ...(p._featured ? { _featured: true, _featuredRank: p._featuredRank ?? 0 } : {})
    }))
  };
}

/**
 * Serves the live catalog merged with D1 product/category overrides, featured order, and deletions.
 */
export async function onRequestGet(context) {
  const { request, env } = context;
  const reqUrl = new URL(request.url);
  const isHomeView = reqUrl.searchParams.get('view') === 'home';
  const assetUrl = new URL('/data/catalog.json', request.url);
  const baseRes = env?.ASSETS ? await env.ASSETS.fetch(assetUrl) : await fetch(assetUrl);
  if (!baseRes.ok) {
    return jsonResponse({ ok: false, error: 'Base catalog not found.' }, 500);
  }
  const baseCatalog = await baseRes.json();
  const formatOut = (data) => (isHomeView ? projectHomeCatalog(data) : data);

  if (!env?.DB) {
    return jsonResponse(formatOut(baseCatalog), 200, { 'Cache-Control': CATALOG_CACHE_HEADER });
  }

  const queryLiveCatalog = async () => {
    const [prodRes, catRes, productOrderByCat] = await Promise.all([
      env.DB.prepare('SELECT * FROM catalog_products ORDER BY sort_order ASC, updated_at DESC').all(),
      env.DB.prepare('SELECT * FROM catalog_categories ORDER BY sort_order ASC, updated_at DESC').all(),
      loadProductOrderMap(env.DB)
    ]);
    const rows = Array.isArray(prodRes?.results) ? prodRes.results : [];
    const catRows = Array.isArray(catRes?.results) ? catRes.results : [];
    return mergeCatalogWithOverrides(baseCatalog, rows, catRows, { productOrderByCat });
  };

  try {
    return jsonResponse(formatOut(await queryLiveCatalog()), 200, { 'Cache-Control': CATALOG_CACHE_HEADER });
  } catch (firstErr) {
    try {
      await ensureCmsSchema(env.DB);
      return jsonResponse(formatOut(await queryLiveCatalog()), 200, { 'Cache-Control': CATALOG_CACHE_HEADER });
    } catch (secondErr) {
      console.error('[catalog] D1 query failed, falling back to static catalog', secondErr || firstErr);
      return jsonResponse(formatOut(baseCatalog), 200, { 'Cache-Control': 'public, max-age=15' });
    }
  }
}
