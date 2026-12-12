/**
 * Created by 11Hopem
 * Copyright (c) 2026 11Hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

import {
  jsonResponse,
  logAdminAudit,
  mergeCatalogWithOverrides,
  normalizeProductVideos,
  requireAdmin,
  rowToCatalogProduct,
  sanitizeSafeMediaUrl,
  serializeCodeField,
  slugify
} from '../../_lib/adminUtils.js';
import { ensureCmsSchema, loadProductOrderMap } from '../../_lib/cmsUtils.js';

async function loadBaseCatalog(request, env) {
  const assetUrl = new URL('/data/catalog.json', request.url);
  const res = env?.ASSETS ? await env.ASSETS.fetch(assetUrl) : await fetch(assetUrl);
  if (!res.ok) {
    throw new Error('Base catalog asset missing');
  }
  return res.json();
}

function sanitizeImageList(rawImgs, rawCaps) {
  const imgs = [];
  const caps = [];
  if (!Array.isArray(rawImgs)) return { imgs, caps };
  const seen = new Set();
  rawImgs.forEach((item, idx) => {
    const val = sanitizeSafeMediaUrl(item, 400);
    if (!val || seen.has(val)) return;
    seen.add(val);
    imgs.push(val);
    caps.push(rawCaps[idx]);
  });
  return { imgs, caps };
}

/**
 * Lists all active and deleted catalog products for the admin workspace.
 */
export async function onRequestGet(context) {
  const auth = await requireAdmin(context);
  if (!auth.ok) return auth.response;
  const { request, env } = context;

  if (!env?.DB) {
    return jsonResponse({ ok: false, error: 'Database binding missing.' }, 503);
  }

  await ensureCmsSchema(env.DB);
  const baseCatalog = await loadBaseCatalog(request, env);
  const [res, catRes, productOrderByCat] = await Promise.all([
    env.DB.prepare('SELECT * FROM catalog_products ORDER BY sort_order ASC, updated_at DESC').all(),
    env.DB.prepare('SELECT * FROM catalog_categories ORDER BY sort_order ASC, updated_at DESC').all(),
    loadProductOrderMap(env.DB)
  ]);
  const rows = Array.isArray(res?.results) ? res.results : [];
  const catRows = Array.isArray(catRes?.results) ? catRes.results : [];
  const merged = mergeCatalogWithOverrides(baseCatalog, rows, catRows, {
    includeHidden: true,
    productOrderByCat
  });
  const baseById = new Map((baseCatalog.products || []).map((p) => [p.id, p]));

  const deletedProducts = rows
    .filter((r) => Number(r.is_deleted) === 1)
    .map((r) => baseById.get(r.id) || rowToCatalogProduct(r));

  return jsonResponse({
    ok: true,
    cats: merged.cats,
    products: merged.products,
    deletedProducts,
    overrideCount: rows.filter((r) => Number(r.is_deleted) !== 1).length
  });
}

/**
 * Creates, updates, or restores a catalog product in D1.
 */
export async function onRequestPost(context) {
  const auth = await requireAdmin(context);
  if (!auth.ok) return auth.response;
  const { request, env } = context;

  if (!env?.DB) {
    return jsonResponse({ ok: false, error: 'Database binding missing.' }, 503);
  }

  let body = {};
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ ok: false, error: 'Invalid JSON payload.' }, 400);
  }

  await ensureCmsSchema(env.DB);
  const baseCatalog = await loadBaseCatalog(request, env);
  const catRes = await env.DB.prepare('SELECT id FROM catalog_categories').all();
  const customCatIds = (catRes?.results || []).map((r) => String(r.id));
  const validCatIds = new Set([...(baseCatalog.cats || []).map((c) => c.id), ...customCatIds]);
  const baseIds = new Set((baseCatalog.products || []).map((p) => p.id));

  if (body?.action === 'restore') {
    const id = String(body.id || '').trim();
    if (!id) {
      return jsonResponse({ ok: false, error: 'Product id is required.' }, 400);
    }
    const res = await env.DB.prepare('UPDATE catalog_products SET is_deleted = 0, updated_at = ? WHERE id = ?')
      .bind(new Date().toISOString(), id)
      .run();
    if (res?.meta && Number(res.meta.changes) === 0) {
      return jsonResponse({ ok: false, error: 'Product not found.' }, 404);
    }
    await logAdminAudit(env, request, 'admin_product_restore', { productId: id });
    return jsonResponse({ ok: true, id, restored: true });
  }

  const cat = String(body?.cat || '').trim();
  if (!validCatIds.has(cat)) {
    return jsonResponse({ ok: false, error: 'Invalid product category.' }, 400);
  }

  const nameTr = String(body?.nameTr || body?.name?.tr || '').trim();
  const nameEn = String(body?.nameEn || body?.name?.en || '').trim() || nameTr;
  const nameRu = nameEn;
  if (!nameTr) {
    return jsonResponse({ ok: false, error: 'Product name (TR) is required.' }, 400);
  }

  let id = slugify(body?.id || '');
  if (!id) {
    const baseSlug = slugify(nameTr) || 'product';
    id = `${baseSlug}-${Date.now().toString(36).slice(-4)}`;
  }

  let existingRow = null;
  try {
    existingRow = await env.DB.prepare('SELECT id, related_json, sort_order FROM catalog_products WHERE id = ?').bind(id).first();
  } catch {
    existingRow = null;
  }
  if (body?.isNew === true && (baseIds.has(id) || existingRow)) {
    return jsonResponse({
      ok: false,
      error: 'Bu ürün kimliği (ID) zaten mevcut; düzenlemek için listeden seçin.'
    }, 409);
  }

  const code = serializeCodeField(body?.code);
  const cols = body?.cols && typeof body.cols === 'object' ? body.cols : {};
  const cleanCols = {};
  for (const [k, v] of Object.entries(cols)) {
    const key = String(k).slice(0, 40);
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      const tr = String(v.tr || '').trim().slice(0, 160);
      const en = String(v.en || '').trim().slice(0, 160) || tr;
      cleanCols[key] = { tr, en };
    } else {
      cleanCols[key] = String(v ?? '').trim().slice(0, 160);
    }
  }

  const textArr = Array.isArray(body?.text)
    ? body.text.map((entry) => {
        if (entry && typeof entry === 'object') {
          const tr = String(entry.tr || '').trim();
          const en = String(entry.en || '').trim() || tr;
          return { tr, en };
        }
        const s = String(entry || '').trim();
        return { tr: s, en: s };
      }).filter((x) => x.tr)
    : [];

  const specsArr = Array.isArray(body?.specs)
    ? body.specs
        .filter((pair) => Array.isArray(pair) && (pair[0] || pair[1]))
        .map(([label, val]) => [
          label && typeof label === 'object' ? label : String(label || '').trim(),
          val && typeof val === 'object' ? val : String(val || '').trim()
        ])
    : [];

  const rawCaps = Array.isArray(body?.caps) ? body.caps : [];
  const { imgs, caps: alignedRawCaps } = sanitizeImageList(body?.imgs, rawCaps);
  const caps = imgs.length && rawCaps.some((c) => c && (typeof c === 'string' ? c.trim() : c.tr))
    ? alignedRawCaps.map((cap) => {
        if (cap && typeof cap === 'object') {
          const tr = String(cap.tr || '').trim();
          const en = String(cap.en || '').trim() || tr;
          return { tr, en };
        }
        const s = String(cap || '').trim();
        return { tr: s, en: s };
      })
    : [];

  const baseProductEntry = (baseCatalog.products || []).find((p) => p.id === id);
  let fallbackRelated = Array.isArray(baseProductEntry?.related) ? baseProductEntry.related : [];
  if (existingRow?.related_json) {
    try {
      const parsed = JSON.parse(existingRow.related_json);
      if (Array.isArray(parsed)) fallbackRelated = parsed;
    } catch {
      // Keep base fallback if stored JSON is invalid
    }
  }
  const related = Array.isArray(body?.related)
    ? body.related.map((x) => String(x || '').trim()).filter(Boolean).slice(0, 20)
    : fallbackRelated;
  const videosArr = normalizeProductVideos(body?.videos);

  const now = new Date().toISOString();
  const sortOrder = Number.isFinite(Number(body?.sortOrder))
    ? Number(body.sortOrder)
    : Number.isFinite(Number(existingRow?.sort_order))
      ? Number(existingRow.sort_order)
      : (baseProductEntry ? 0 : -10);

  await env.DB.prepare(`
    INSERT INTO catalog_products (
      id, cat, code, name_tr, name_en, name_ru,
      cols_json, text_json, specs_json, imgs_json, caps_json, related_json,
      is_deleted, sort_order, created_at, updated_at, videos_json
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      cat = excluded.cat,
      code = excluded.code,
      name_tr = excluded.name_tr,
      name_en = excluded.name_en,
      name_ru = excluded.name_ru,
      cols_json = excluded.cols_json,
      text_json = excluded.text_json,
      specs_json = excluded.specs_json,
      imgs_json = excluded.imgs_json,
      caps_json = excluded.caps_json,
      related_json = excluded.related_json,
      videos_json = excluded.videos_json,
      is_deleted = 0,
      sort_order = excluded.sort_order,
      updated_at = excluded.updated_at
  `)
    .bind(
      id,
      cat,
      code,
      nameTr,
      nameEn,
      nameRu,
      JSON.stringify(cleanCols),
      JSON.stringify(textArr),
      JSON.stringify(specsArr),
      JSON.stringify(imgs),
      JSON.stringify(caps),
      JSON.stringify(related),
      sortOrder,
      now,
      now,
      JSON.stringify(videosArr)
    )
    .run();

  await logAdminAudit(env, request, 'admin_product_upsert', {
    productId: id,
    category: cat,
    imageCount: imgs.length
  });

  return jsonResponse({ ok: true, id, imageCount: imgs.length, updatedAt: now });
}

/**
 * Soft-deletes (hides) a catalog product or permanently removes a custom entry.
 */
export async function onRequestDelete(context) {
  const auth = await requireAdmin(context);
  if (!auth.ok) return auth.response;
  const { request, env } = context;

  if (!env?.DB) {
    return jsonResponse({ ok: false, error: 'Database binding missing.' }, 503);
  }

  const url = new URL(request.url);
  const id = String(url.searchParams.get('id') || '').trim();
  const hard = url.searchParams.get('hard') === '1';
  if (!id) {
    return jsonResponse({ ok: false, error: 'Product id is required.' }, 400);
  }

  const baseCatalog = await loadBaseCatalog(request, env);
  const baseProduct = (baseCatalog.products || []).find((p) => p.id === id);

  if (hard && baseProduct) {
    return jsonResponse({ ok: false, error: 'Base products cannot be permanently deleted.' }, 400);
  }
  if (hard && !baseProduct) {
    const res = await env.DB.prepare('DELETE FROM catalog_products WHERE id = ?').bind(id).run();
    if (res?.meta && Number(res.meta.changes) === 0) {
      return jsonResponse({ ok: false, error: 'Product not found.' }, 404);
    }
    await logAdminAudit(env, request, 'admin_product_hard_delete', { productId: id });
    return jsonResponse({ ok: true, id, deleted: 'hard' });
  }

  const now = new Date().toISOString();
  try {
    const existing = await env.DB.prepare('SELECT id FROM catalog_products WHERE id = ?').bind(id).first();
    if (existing) {
      await env.DB.prepare('UPDATE catalog_products SET is_deleted = 1, updated_at = ? WHERE id = ?')
        .bind(now, id)
        .run();
    } else if (baseProduct) {
      await env.DB.prepare(`
        INSERT INTO catalog_products (
          id, cat, code, name_tr, name_en, name_ru,
          cols_json, text_json, specs_json, imgs_json, caps_json, related_json,
          is_deleted, sort_order, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 0, ?, ?)
      `)
        .bind(
          String(baseProduct.id),
          String(baseProduct.cat),
          serializeCodeField(baseProduct.code),
          String(baseProduct.name?.tr || baseProduct.id),
          String(baseProduct.name?.en || baseProduct.name?.tr || baseProduct.id),
          String(baseProduct.name?.ru || baseProduct.name?.en || baseProduct.name?.tr || baseProduct.id),
          JSON.stringify(baseProduct.cols || {}),
          JSON.stringify(baseProduct.text || []),
          JSON.stringify(baseProduct.specs || []),
          JSON.stringify(baseProduct.imgs || []),
          JSON.stringify(baseProduct.caps || []),
          JSON.stringify(baseProduct.related || []),
          now,
          now
        )
        .run();
    } else {
      return jsonResponse({ ok: false, error: 'Product not found.' }, 404);
    }
  } catch (err) {
    console.error('admin product delete failed', err);
    return jsonResponse({ ok: false, error: 'Failed to delete product.' }, 500);
  }

  await logAdminAudit(env, request, 'admin_product_delete', { productId: id });
  return jsonResponse({ ok: true, id, deleted: 'soft' });
}
