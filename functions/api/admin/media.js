/**
 * Created by 11Hopem
 * Copyright (c) 2026 11Hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

import {
  imageInfo,
  jsonResponse,
  logAdminAudit,
  requireAdmin,
  slugify,
  videoInfo
} from '../../_lib/adminUtils.js';
import { ensureCmsSchema } from '../../_lib/cmsUtils.js';

const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;
const MAX_SIDE = 1800;
const MAX_DERIVED_BYTES = 1024 * 1024;
const MAX_MID_SIDE = 960;
const MAX_THUMB_SIDE = 480;
const MAX_VIDEO_BYTES = 25 * 1024 * 1024;

async function readImage(file, maxBytes, maxSide) {
  if (!file || typeof file.arrayBuffer !== 'function') return { error: 'File field is required.', status: 400 };
  if (file.size <= 0 || file.size > maxBytes) return { error: `Image must be at most ${Math.round(maxBytes / 1024)} KB.`, status: 413 };
  const buffer = await file.arrayBuffer();
  const info = imageInfo(new Uint8Array(buffer));
  if (!info) return { error: 'Only WebP, JPEG, and PNG images are allowed.', status: 400 };
  if (!info.width || !info.height || info.width > maxSide || info.height > maxSide) {
    return { error: `Image is ${info.width}×${info.height} px; the limit is ${maxSide} px per side.`, status: 422 };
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

  await ensureCmsSchema(env.DB);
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

  await ensureCmsSchema(env.DB);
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
  const declaredType = String(file.type || '').toLowerCase();
  if (declaredType.startsWith('video/') && (file.size <= 0 || file.size > MAX_VIDEO_BYTES)) {
    return jsonResponse({ ok: false, error: 'Video must be at most 25 MB (run optimize-media first).' }, 400);
  }
  const rawBuffer = await file.arrayBuffer();
  const rawBytes = new Uint8Array(rawBuffer);
  const vInfo = videoInfo(rawBytes);

  const productId = slugify(form.get('productId') || form.get('slug') || '') || 'general';
  const rand = crypto.randomUUID().slice(0, 8);
  const stamp = Date.now();
  const now = new Date().toISOString();

  if (vInfo || declaredType.startsWith('video/')) {
    if (!vInfo) {
      return jsonResponse({ ok: false, error: 'Only MP4, WebM, and MOV videos are allowed.' }, 400);
    }
    if (rawBuffer.byteLength <= 0 || rawBuffer.byteLength > MAX_VIDEO_BYTES) {
      return jsonResponse({ ok: false, error: 'Video must be at most 25 MB (run optimize-media first).' }, 400);
    }
    const key = `products/${productId}/${stamp}-${rand}.${vInfo.ext}`;
    const origName = String(file.name || `video.${vInfo.ext}`).slice(0, 120);
    const posterFile = form.get('poster');
    const poster = posterFile ? await readImage(posterFile, MAX_DERIVED_BYTES, 1280) : null;
    if (poster?.error) return jsonResponse({ ok: false, error: `Poster: ${poster.error}` }, poster.status);

    await env.MEDIA_BUCKET.put(key, rawBuffer, {
      httpMetadata: { contentType: vInfo.type }
    });
    let posterKey = '';
    let posterUrl = '';
    if (poster) {
      posterKey = key.replace(/(\.[a-z0-9]+)$/, `-poster.${poster.info.ext}`);
      await env.MEDIA_BUCKET.put(posterKey, poster.buffer, {
        httpMetadata: { contentType: poster.info.type }
      });
      posterUrl = `/api/media/${posterKey}`;
    }

    try {
      await env.DB.prepare(`
        INSERT INTO media_assets (key, filename, content_type, size_bytes, product_id, created_at)
        VALUES (?, ?, ?, ?, ?, ?)
      `)
        .bind(key, origName, vInfo.type, rawBuffer.byteLength, productId, now)
        .run();
    } catch (err) {
      await Promise.all([env.MEDIA_BUCKET.delete(key), posterKey ? env.MEDIA_BUCKET.delete(posterKey) : null].filter(Boolean));
      console.error('media_assets video insert failed', err);
      return jsonResponse({ ok: false, error: 'Failed to store video metadata.' }, 500);
    }

    const mediaUrl = `/api/media/${key}`;
    await logAdminAudit(env, request, 'admin_video_upload', {
      key,
      productId,
      sizeBytes: rawBuffer.byteLength,
      contentType: vInfo.type
    });

    return jsonResponse({
      ok: true,
      key,
      url: mediaUrl,
      posterUrl,
      asset: {
        key,
        filename: origName,
        content_type: vInfo.type,
        size_bytes: rawBuffer.byteLength,
        product_id: productId,
        created_at: now,
        url: mediaUrl
      }
    });
  }

  const main = await readImage(file, MAX_UPLOAD_BYTES, MAX_SIDE);
  if (main.error) return jsonResponse({ ok: false, error: main.error }, main.status);
  const midFile = form.get('mid');
  const mid = midFile ? await readImage(midFile, MAX_DERIVED_BYTES, MAX_MID_SIDE) : null;
  if (mid?.error) return jsonResponse({ ok: false, error: `Mid: ${mid.error}` }, mid.status);
  const thumbFile = form.get('thumb');
  const thumb = thumbFile ? await readImage(thumbFile, MAX_DERIVED_BYTES, MAX_THUMB_SIDE) : null;
  if (thumb?.error) return jsonResponse({ ok: false, error: `Thumbnail: ${thumb.error}` }, thumb.status);
  const { buffer, info } = main;
  const contentType = info.type;
  const ext = info.ext;

  const key = `products/${productId}/${stamp}-${rand}.${ext}`;
  const origName = String(file.name || `photo.${ext}`).slice(0, 120);

  const midKey = mid ? key.replace(/(\.[a-z0-9]+)$/, '-m$1') : '';
  const thumbKey = thumb ? key.replace(/(\.[a-z0-9]+)$/, '-t$1') : '';
  await env.MEDIA_BUCKET.put(key, buffer, {
    httpMetadata: { contentType }
  });
  if (mid) {
    await env.MEDIA_BUCKET.put(midKey, mid.buffer, { httpMetadata: { contentType: mid.info.type } });
  }
  if (thumb) {
    await env.MEDIA_BUCKET.put(thumbKey, thumb.buffer, { httpMetadata: { contentType: thumb.info.type } });
  }

  try {
    await env.DB.prepare(`
      INSERT INTO media_assets (key, filename, content_type, size_bytes, product_id, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `)
      .bind(key, origName, contentType, buffer.byteLength, productId, now)
      .run();
  } catch (err) {
    await Promise.all([env.MEDIA_BUCKET.delete(key), midKey ? env.MEDIA_BUCKET.delete(midKey) : null, thumbKey ? env.MEDIA_BUCKET.delete(thumbKey) : null].filter(Boolean));
    console.error('media_assets image insert failed', err);
    return jsonResponse({ ok: false, error: 'Failed to store media metadata.' }, 500);
  }

  const mediaUrl = `/api/media/${key}`;
  await logAdminAudit(env, request, 'admin_media_upload', {
    key,
    productId,
    sizeBytes: buffer.byteLength,
    width: info.width,
    height: info.height,
    contentType
  });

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

  await ensureCmsSchema(env.DB);
  const url = new URL(request.url);
  const key = String(url.searchParams.get('key') || '').trim();
  if (!/^products\/[a-z0-9-]+\/[a-zA-Z0-9._-]+$/.test(key) || key.includes('..')) {
    return jsonResponse({ ok: false, error: 'Valid media key is required.' }, 400);
  }

  const targetUrl = `/api/media/${key}`;
  const catRefs = await env.DB.prepare('SELECT id, name_tr FROM catalog_categories WHERE img = ?')
    .bind(targetUrl)
    .all();
  if ((catRefs?.results || []).length > 0) {
    const names = catRefs.results.map((r) => r.name_tr || r.id).join(', ');
    return jsonResponse({
      ok: false,
      error: `Medya şu kategorilerde kapak görseli olarak kullanılıyor: ${names}`
    }, 409);
  }

  const layoutRefs = await env.DB.prepare(
    "SELECT key, value_json FROM site_settings WHERE key IN ('layout', 'videos', 'bg_video') AND value_json LIKE ?"
  )
    .bind(`%${targetUrl}%`)
    .all();
  if ((layoutRefs?.results || []).length > 0) {
    return jsonResponse({
      ok: false,
      error: 'Medya site düzeni (özel bölüm/video/arka plan) içinde kullanılıyor; önce oradan kaldırın.'
    }, 409);
  }

  const base = key.replace(/\.[a-z0-9]+$/i, '');
  const ext = key.slice(base.length);
  const deleteKeys = [
    key,
    `${base}-t${ext}`,
    `${base}-m${ext}`,
    ...['webp', 'jpg', 'png'].map((e) => `${base}-poster.${e}`)
  ];

  try {
    await Promise.all(deleteKeys.map((k) => env.MEDIA_BUCKET.delete(k)));
    await env.DB.prepare('DELETE FROM media_assets WHERE key = ?').bind(key).run();
  } catch (err) {
    console.error('admin media delete failed', err);
    return jsonResponse({ ok: false, error: 'Failed to delete media.' }, 500);
  }

  // Remove stale media URL from any custom product overrides referencing it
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

  try {
    const vidAffected = await env.DB.prepare(
      'SELECT id, videos_json FROM catalog_products WHERE videos_json LIKE ?'
    )
      .bind(`%${targetUrl}%`)
      .all();
    for (const row of vidAffected?.results || []) {
      const vids = JSON.parse(row.videos_json || '[]');
      const nextVids = Array.isArray(vids)
        ? vids.filter((v) => v && v.url !== targetUrl && v.poster !== targetUrl)
        : [];
      await env.DB.prepare('UPDATE catalog_products SET videos_json = ?, updated_at = ? WHERE id = ?')
        .bind(JSON.stringify(nextVids), now, row.id)
        .run();
    }
  } catch {
    // Ignore if videos_json column is not yet present on mock/older schemas
  }

  await logAdminAudit(env, request, 'admin_media_delete', { key });
  return jsonResponse({ ok: true, key, deleted: true });
}
