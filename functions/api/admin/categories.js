/**
 * Created by 11Hopem
 * Copyright (c) 2026 11Hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

import {
  jsonResponse,
  logCloudAudit,
  mergeCatalogWithOverrides,
  requireAdmin,
  slugify
} from '../../_lib/adminUtils.js';
import { ensureCmsSchema } from '../../_lib/cmsUtils.js';

async function loadBaseCatalog(request, env) {
  const assetUrl = new URL('/data/catalog.json', request.url);
  const res = env?.ASSETS ? await env.ASSETS.fetch(assetUrl) : await fetch(assetUrl);
  if (!res.ok) {
    throw new Error('Base catalog asset missing');
  }
  return res.json();
}

function sanitizeCategoryImage(rawImg) {
  const val = String(rawImg || '').trim();
  if (!val) return '';
  if (val.startsWith('/assets/') || val.startsWith('/api/media/') || val.startsWith('https://')) {
    return val.slice(0, 400);
  }
  return '';
}

function sanitizeColumns(rawCols, fallbackCols = []) {
  if (!Array.isArray(rawCols) || rawCols.length === 0) return fallbackCols;
  const clean = [];
  const seen = new Set();
  for (const col of rawCols) {
    const key = slugify(col?.key || '') || '';
    if (!key || seen.has(key)) continue;
    seen.add(key);
    const tr = String(col?.label?.tr || col?.label || key).trim().slice(0, 60);
    const en = String(col?.label?.en || '').trim().slice(0, 60) || tr;
    const ru = String(col?.label?.ru || '').trim().slice(0, 60) || en;
    clean.push({ key, label: { tr, en, ru } });
  }
  return clean.length ? clean : fallbackCols;
}

async function loadAllRows(db) {
  await ensureCmsSchema(db);
  const [prodRes, catRes] = await Promise.all([
    db.prepare('SELECT * FROM catalog_products ORDER BY sort_order ASC, updated_at DESC').all(),
    db.prepare('SELECT * FROM catalog_categories ORDER BY sort_order ASC, updated_at DESC').all()
  ]);
  return {
    productRows: Array.isArray(prodRes?.results) ? prodRes.results : [],
    categoryRows: Array.isArray(catRes?.results) ? catRes.results : []
  };
}

/**
 * Lists all categories (including hidden ones) and merged products for category/featured management.
 */
export async function onRequestGet(context) {
  const auth = await requireAdmin(context);
  if (!auth.ok) return auth.response;
  const { request, env } = context;

  if (!env?.DB) {
    return jsonResponse({ ok: false, error: 'Database binding missing.' }, 503);
  }

  const baseCatalog = await loadBaseCatalog(request, env);
  const { productRows, categoryRows } = await loadAllRows(env.DB);
  const merged = mergeCatalogWithOverrides(baseCatalog, productRows, categoryRows, { includeHidden: true });

  return jsonResponse({
    ok: true,
    cats: merged.cats,
    products: merged.products
  });
}

/**
 * Creates, updates, reorders categories, or configures featured primary products per category.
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

  const baseCatalog = await loadBaseCatalog(request, env);
  const { productRows, categoryRows } = await loadAllRows(env.DB);
  const merged = mergeCatalogWithOverrides(baseCatalog, productRows, categoryRows, { includeHidden: true });
  const catById = new Map(merged.cats.map((c) => [c.id, c]));
  const now = new Date().toISOString();

  const upsertCategoryRow = async (catObj) => {
    await env.DB.prepare(`
      INSERT INTO catalog_categories (
        id, name_tr, name_en, name_ru,
        intro_tr, intro_en, intro_ru,
        img, cols_json, featured_ids_json,
        sort_order, is_hidden, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        name_tr = excluded.name_tr,
        name_en = excluded.name_en,
        name_ru = excluded.name_ru,
        intro_tr = excluded.intro_tr,
        intro_en = excluded.intro_en,
        intro_ru = excluded.intro_ru,
        img = excluded.img,
        cols_json = excluded.cols_json,
        featured_ids_json = excluded.featured_ids_json,
        sort_order = excluded.sort_order,
        is_hidden = excluded.is_hidden,
        updated_at = excluded.updated_at
    `)
      .bind(
        catObj.id,
        catObj.name?.tr || catObj.id,
        catObj.name?.en || catObj.name?.tr || catObj.id,
        catObj.name?.ru || catObj.name?.en || catObj.name?.tr || catObj.id,
        catObj.intro?.tr || '',
        catObj.intro?.en || catObj.intro?.tr || '',
        catObj.intro?.ru || catObj.intro?.en || catObj.intro?.tr || '',
        catObj.img || '',
        JSON.stringify(catObj.cols || []),
        JSON.stringify(catObj.featuredIds || []),
        Number(catObj.sortOrder || 0),
        catObj.isHidden ? 1 : 0,
        now
      )
      .run();
  };

  if (body?.action === 'reorder') {
    const orderIds = Array.isArray(body.order) ? body.order.map(String) : [];
    const seen = new Set();
    let idx = 0;
    for (const id of orderIds) {
      const cat = catById.get(id);
      if (!cat || seen.has(id)) continue;
      seen.add(id);
      await upsertCategoryRow({ ...cat, sortOrder: idx * 10 });
      idx += 1;
    }
    for (const cat of merged.cats) {
      if (seen.has(cat.id)) continue;
      await upsertCategoryRow({ ...cat, sortOrder: idx * 10 });
      idx += 1;
    }
    context.waitUntil(logCloudAudit('telemetry_logs', 'admin_categories_reorder', { count: idx }));
    return jsonResponse({ ok: true, reordered: idx, updatedAt: now });
  }

  if (body?.action === 'set_featured') {
    const catId = String(body.id || '').trim();
    const cat = catById.get(catId);
    if (!cat) {
      return jsonResponse({ ok: false, error: 'Category not found.' }, 404);
    }
    const validProductIds = new Set(merged.products.filter((p) => p.cat === catId).map((p) => p.id));
    const featuredIds = Array.isArray(body.featuredIds)
      ? [...new Set(body.featuredIds.map(String).filter((pid) => validProductIds.has(pid)))]
      : [];
    await upsertCategoryRow({ ...cat, featuredIds });
    context.waitUntil(
      logCloudAudit('telemetry_logs', 'admin_category_featured_update', {
        categoryId: catId,
        featuredCount: featuredIds.length
      })
    );
    return jsonResponse({ ok: true, id: catId, featuredIds, updatedAt: now });
  }

  if (body?.action === 'toggle_featured_product') {
    const catId = String(body.cat || '').trim();
    const productId = String(body.productId || '').trim();
    const cat = catById.get(catId);
    if (!cat || !productId) {
      return jsonResponse({ ok: false, error: 'Category and product id are required.' }, 400);
    }
    const current = Array.isArray(cat.featuredIds) ? [...cat.featuredIds] : [];
    const exists = current.includes(productId);
    const next = exists ? current.filter((x) => x !== productId) : [productId, ...current];
    await upsertCategoryRow({ ...cat, featuredIds: next });
    context.waitUntil(
      logCloudAudit('telemetry_logs', 'admin_category_featured_toggle', {
        categoryId: catId,
        productId,
        featured: !exists
      })
    );
    return jsonResponse({ ok: true, id: catId, productId, featured: !exists, featuredIds: next, updatedAt: now });
  }

  const nameTr = String(body?.nameTr || body?.name?.tr || '').trim().slice(0, 120);
  if (!nameTr) {
    return jsonResponse({ ok: false, error: 'Category name (TR) is required.' }, 400);
  }
  const nameEn = String(body?.nameEn || body?.name?.en || '').trim().slice(0, 120) || nameTr;
  const nameRu = String(body?.nameRu || body?.name?.ru || '').trim().slice(0, 120) || nameEn;

  const introTr = String(body?.introTr || body?.intro?.tr || '').trim().slice(0, 600);
  const introEn = String(body?.introEn || body?.intro?.en || '').trim().slice(0, 600) || introTr;
  const introRu = String(body?.introRu || body?.intro?.ru || '').trim().slice(0, 600) || introEn;

  let id = slugify(body?.id || '');
  if (!id) {
    const baseSlug = slugify(nameTr) || 'category';
    id = catById.has(baseSlug) ? `${baseSlug}-${Date.now().toString(36).slice(-4)}` : baseSlug;
  }

  const existing = catById.get(id);
  const img = body?.img !== undefined ? sanitizeCategoryImage(body.img) : (existing?.img || '');
  const defaultCols = existing?.cols || [
    { key: 'code', label: { tr: 'Model / kod', en: 'Model / code', ru: 'Модель / код' } },
    { key: 'size', label: { tr: 'Ölçü', en: 'Size', ru: 'Размер' } }
  ];
  const cols = sanitizeColumns(body?.cols, defaultCols);
  const featuredIds = Array.isArray(body?.featuredIds)
    ? [...new Set(body.featuredIds.map(String))]
    : (existing?.featuredIds || []);
  const sortOrder = Number.isFinite(Number(body?.sortOrder))
    ? Number(body.sortOrder)
    : (existing?.sortOrder ?? (merged.cats.length * 10));
  const isHidden = body?.isHidden !== undefined ? Boolean(body.isHidden) : Boolean(existing?.isHidden);

  await upsertCategoryRow({
    id,
    name: { tr: nameTr, en: nameEn, ru: nameRu },
    intro: { tr: introTr, en: introEn, ru: introRu },
    img,
    cols,
    featuredIds,
    sortOrder,
    isHidden
  });

  context.waitUntil(
    logCloudAudit('telemetry_logs', 'admin_category_upsert', {
      categoryId: id,
      isHidden,
      featuredCount: featuredIds.length
    })
  );

  return jsonResponse({ ok: true, id, updatedAt: now });
}

/**
 * Hides a static category or permanently deletes a custom category with no products.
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
    return jsonResponse({ ok: false, error: 'Category id is required.' }, 400);
  }

  const baseCatalog = await loadBaseCatalog(request, env);
  const baseCat = (baseCatalog.cats || []).find((c) => c.id === id);
  const { productRows, categoryRows } = await loadAllRows(env.DB);
  const merged = mergeCatalogWithOverrides(baseCatalog, productRows, categoryRows, { includeHidden: true });
  const cat = merged.cats.find((c) => c.id === id);

  if (!cat) {
    return jsonResponse({ ok: false, error: 'Category not found.' }, 404);
  }

  if (hard && !baseCat) {
    await env.DB.prepare('DELETE FROM catalog_categories WHERE id = ?').bind(id).run();
    context.waitUntil(logCloudAudit('security_audit_logs', 'admin_category_hard_delete', { categoryId: id }));
    return jsonResponse({ ok: true, id, deleted: 'hard' });
  }

  const now = new Date().toISOString();
  await env.DB.prepare(`
    INSERT INTO catalog_categories (
      id, name_tr, name_en, name_ru, intro_tr, intro_en, intro_ru,
      img, cols_json, featured_ids_json, sort_order, is_hidden, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
    ON CONFLICT(id) DO UPDATE SET is_hidden = 1, updated_at = excluded.updated_at
  `)
    .bind(
      cat.id,
      cat.name?.tr || cat.id,
      cat.name?.en || cat.name?.tr || cat.id,
      cat.name?.ru || cat.name?.en || cat.name?.tr || cat.id,
      cat.intro?.tr || '',
      cat.intro?.en || cat.intro?.tr || '',
      cat.intro?.ru || cat.intro?.en || cat.intro?.tr || '',
      cat.img || '',
      JSON.stringify(cat.cols || []),
      JSON.stringify(cat.featuredIds || []),
      Number(cat.sortOrder || 0),
      now
    )
    .run();

  context.waitUntil(logCloudAudit('security_audit_logs', 'admin_category_hide', { categoryId: id }));
  return jsonResponse({ ok: true, id, hidden: true });
}
