/**
 * Created by 11Hopem
 * Copyright (c) 2026 11Hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

import { jsonResponse, logCloudAudit, requireAdmin, slugify } from '../../_lib/adminUtils.js';

const ALLOWED_TYPES = new Map([
  ['image/webp', 'webp'],
  ['image/jpeg', 'jpg'],
  ['image/png', 'png']
]);
const MAX_UPLOAD_BYTES = 12 * 1024 * 1024; // 12 MB

/**
 * Lists uploaded media assets stored in R2 and indexed in D1.
 */
export async function onRequestGet(context) {
  const auth = await requireAdmin(context);
  if (!auth.ok) return auth.response;
  const { request, env } = context;

  if (!env?.DB) {
    return jsonResponse({ ok: false, error: 'Database binding missing.' }, 503);
  }

  const url = new URL(request.url);
  const productId = String(url.searchParams.get('productId') || '').trim();
  const stmt = productId
    ? env.DB.prepare('SELECT * FROM media_assets WHERE product_id = ? ORDER BY created_at DESC LIMIT 500').bind(productId)
    : env.DB.prepare('SELECT * FROM media_assets ORDER BY created_at DESC LIMIT 500');

  const res = await stmt.all();
  const assets = (res?.results || []).map((row) => ({
    ...row,
    url: `/api/media/${row.key}`
  }));
  return jsonResponse({ ok: true, assets });
}

/**
 * Uploads an image file to R2 and records metadata in D1.
 */
export async function onRequestPost(context) {
  const auth = await requireAdmin(context);
  if (!auth.ok) return auth.response;
  const { request, env } = context;

  if (!env?.MEDIA_BUCKET || !env?.DB) {
    return jsonResponse({ ok: false, error: 'Storage or database binding missing.' }, 503);
  }

  let form;
  try {
    form = await request.formData();
  } catch {
    return jsonResponse({ ok: false, error: 'Expected multipart/form-data.' }, 400);
  }

  const file = form.get('file');
  if (!file || typeof file.arrayBuffer !== 'function') {
    return jsonResponse({ ok: false, error: 'File field is required.' }, 400);
  }

  const contentType = String(file.type || '').toLowerCase();
  const ext = ALLOWED_TYPES.get(contentType);
  if (!ext) {
    return jsonResponse({ ok: false, error: 'Only WebP, JPEG, and PNG images are allowed.' }, 400);
  }

  if (file.size <= 0 || file.size > MAX_UPLOAD_BYTES) {
    return jsonResponse({ ok: false, error: 'Image size must be between 1 byte and 12 MB.' }, 400);
  }

  const productId = slugify(form.get('productId') || form.get('slug') || '') || 'general';
  const rand = crypto.randomUUID().slice(0, 8);
  const stamp = Date.now();
  const key = `products/${productId}/${stamp}-${rand}.${ext}`;
  const buffer = await file.arrayBuffer();
  const now = new Date().toISOString();
  const origName = String(file.name || `photo.${ext}`).slice(0, 120);

  await env.MEDIA_BUCKET.put(key, buffer, {
    httpMetadata: { contentType }
  });

  await env.DB.prepare(`
    INSERT INTO media_assets (key, filename, content_type, size_bytes, product_id, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `)
    .bind(key, origName, contentType, file.size, productId, now)
    .run();

  const mediaUrl = `/api/media/${key}`;
  context.waitUntil(
    logCloudAudit('telemetry_logs', 'admin_media_upload', {
      key,
      productId,
      sizeBytes: file.size,
      contentType
    })
  );

  return jsonResponse({
    ok: true,
    key,
    url: mediaUrl,
    asset: {
      key,
      filename: origName,
      content_type: contentType,
      size_bytes: file.size,
      product_id: productId,
      created_at: now,
      url: mediaUrl
    }
  });
}

/**
 * Deletes an uploaded image from R2, removes its D1 metadata, and unlinks it from overrides.
 */
export async function onRequestDelete(context) {
  const auth = await requireAdmin(context);
  if (!auth.ok) return auth.response;
  const { request, env } = context;

  if (!env?.MEDIA_BUCKET || !env?.DB) {
    return jsonResponse({ ok: false, error: 'Storage or database binding missing.' }, 503);
  }

  const url = new URL(request.url);
  const key = String(url.searchParams.get('key') || '').trim();
  if (!key || key.includes('..') || !key.startsWith('products/')) {
    return jsonResponse({ ok: false, error: 'Valid media key is required.' }, 400);
  }

  await env.MEDIA_BUCKET.delete(key);
  await env.DB.prepare('DELETE FROM media_assets WHERE key = ?').bind(key).run();

  // Remove stale media URL from any custom product overrides referencing it
  const targetUrl = `/api/media/${key}`;
  const affected = await env.DB.prepare(
    'SELECT id, imgs_json, caps_json FROM catalog_products WHERE imgs_json LIKE ?'
  )
    .bind(`%${targetUrl}%`)
    .all();

  const now = new Date().toISOString();
  for (const row of affected?.results || []) {
    try {
      const imgs = JSON.parse(row.imgs_json || '[]');
      const caps = JSON.parse(row.caps_json || '[]');
      const nextImgs = [];
      const nextCaps = [];
      for (let i = 0; i < imgs.length; i += 1) {
        if (imgs[i] !== targetUrl) {
          nextImgs.push(imgs[i]);
          if (caps[i] !== undefined) nextCaps.push(caps[i]);
        }
      }
      await env.DB.prepare(
        'UPDATE catalog_products SET imgs_json = ?, caps_json = ?, updated_at = ? WHERE id = ?'
      )
        .bind(JSON.stringify(nextImgs), JSON.stringify(nextCaps), now, row.id)
        .run();
    } catch {
      // Skip malformed JSON rows
    }
  }

  context.waitUntil(logCloudAudit('security_audit_logs', 'admin_media_delete', { key }));
  return jsonResponse({ ok: true, key, deleted: true });
}
