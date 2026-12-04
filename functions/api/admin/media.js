/**
 * Created by 11Hopem
 * Copyright (c) 2026 11Hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

import { imageInfo, jsonResponse, logCloudAudit, requireAdmin, slugify } from '../../_lib/adminUtils.js';

// The admin panel resizes photos to 1800 px (thumbnail 480 px) before upload; these limits enforce it on the server.
const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;
const MAX_SIDE = 2000;
const MAX_THUMB_BYTES = 400 * 1024;
const MAX_THUMB_SIDE = 600;

/** Reads an uploaded file and checks it is a real PNG/JPEG/WebP within the byte and pixel limits. */
async function readImage(file, maxBytes, maxSide) {
  if (!file || typeof file.arrayBuffer !== 'function') return { error: 'File field is required.' };
  if (file.size <= 0 || file.size > maxBytes) return { error: `Image must be at most ${Math.round(maxBytes / 1024)} KB.` };
  const buffer = await file.arrayBuffer();
  const info = imageInfo(new Uint8Array(buffer));
  if (!info) return { error: 'Only WebP, JPEG, and PNG images are allowed.' };
  if (!info.width || !info.height || info.width > maxSide || info.height > maxSide) {
    return { error: `Image is ${info.width}×${info.height} px; the limit is ${maxSide} px per side.` };
  }
  return { buffer, info };
}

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
  const main = await readImage(file, MAX_UPLOAD_BYTES, MAX_SIDE);
  if (main.error) return jsonResponse({ ok: false, error: main.error }, 400);
  const thumbFile = form.get('thumb');
  const thumb = thumbFile ? await readImage(thumbFile, MAX_THUMB_BYTES, MAX_THUMB_SIDE) : null;
  if (thumb?.error) return jsonResponse({ ok: false, error: `Thumbnail: ${thumb.error}` }, 400);
  const { buffer, info } = main;
  const contentType = info.type;
  const ext = info.ext;

  const productId = slugify(form.get('productId') || form.get('slug') || '') || 'general';
  const rand = crypto.randomUUID().slice(0, 8);
  const stamp = Date.now();
  const key = `products/${productId}/${stamp}-${rand}.${ext}`;
  const now = new Date().toISOString();
  const origName = String(file.name || `photo.${ext}`).slice(0, 120);

  await env.MEDIA_BUCKET.put(key, buffer, {
    httpMetadata: { contentType }
  });
  if (thumb) {
    // thumbnail key = main key with "-t" before the extension (the public site derives it the same way)
    await env.MEDIA_BUCKET.put(key.replace(/(\.[a-z0-9]+)$/, '-t$1'), thumb.buffer, { httpMetadata: { contentType: thumb.info.type } });
  }

  await env.DB.prepare(`
    INSERT INTO media_assets (key, filename, content_type, size_bytes, product_id, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `)
    .bind(key, origName, contentType, buffer.byteLength, productId, now)
    .run();

  const mediaUrl = `/api/media/${key}`;
  context.waitUntil(
    logCloudAudit('telemetry_logs', 'admin_media_upload', {
      key,
      productId,
      sizeBytes: buffer.byteLength,
      width: info.width,
      height: info.height,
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
      size_bytes: buffer.byteLength,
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

  await env.MEDIA_BUCKET.delete([key, key.replace(/(\.[a-z0-9]+)$/, '-t$1')]);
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
