/**
 * Created by 11Hopem
 * Copyright (c) 2026 11Hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

/**
 * Streams uploaded product media directly from Cloudflare R2.
 */
export async function onRequestGet(context) {
  const { params, env } = context;
  if (!env?.MEDIA_BUCKET) {
    return new Response('Media storage is not configured.', { status: 503 });
  }

  const segments = Array.isArray(params?.key) ? params.key : [params?.key].filter(Boolean);
  const cleanSegments = [];
  for (const seg of segments) {
    let decoded;
    try {
      decoded = decodeURIComponent(String(seg || ''));
    } catch {
      return new Response('Invalid media key.', { status: 400 });
    }
    if (!decoded || decoded === '.' || decoded === '..' || decoded.includes('/') || decoded.includes('\\')) {
      return new Response('Invalid media key.', { status: 400 });
    }
    cleanSegments.push(decoded);
  }

  const objectKey = cleanSegments.join('/');
  if (!objectKey || !objectKey.startsWith('products/')) {
    return new Response('Media key required.', { status: 400 });
  }

  const rangeHeader = context.request?.headers?.get('Range') || '';
  const isThumb = /-t\.[a-z0-9]+$/i.test(objectKey);
  let obj = rangeHeader
    ? await env.MEDIA_BUCKET.get(objectKey, { range: context.request.headers })
    : await env.MEDIA_BUCKET.get(objectKey);
  // photos uploaded before thumbnails existed have no "-t" object: serve the photo itself
  if (!obj && isThumb) {
    obj = await env.MEDIA_BUCKET.get(objectKey.replace(/-t(\.[a-z0-9]+)$/i, '$1'));
  }
  if (!obj) {
    return new Response('Not found.', { status: 404 });
  }

  const inferType = (k) => {
    const lower = k.toLowerCase();
    if (lower.endsWith('.mp4')) return 'video/mp4';
    if (lower.endsWith('.webm')) return 'video/webm';
    if (lower.endsWith('.mov')) return 'video/quicktime';
    if (lower.endsWith('.png')) return 'image/png';
    if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'image/jpeg';
    return 'image/webp';
  };

  const headers = new Headers();
  obj.writeHttpMetadata(headers);
  if (!headers.has('Content-Type')) {
    headers.set('Content-Type', inferType(objectKey));
  }
  headers.set('ETag', obj.httpEtag);
  headers.set('Accept-Ranges', 'bytes');
  headers.set('Cache-Control', 'public, max-age=31536000, immutable');
  headers.set('X-Content-Type-Options', 'nosniff');

  if (rangeHeader && obj.range && typeof obj.size === 'number') {
    const start = obj.range.offset || 0;
    const length = obj.range.length ?? (obj.size - start);
    const end = Math.max(start, start + length - 1);
    headers.set('Content-Range', `bytes ${start}-${end}/${obj.size}`);
    headers.set('Content-Length', String(length));
    return new Response(obj.body, { status: 206, headers });
  }

  if (typeof obj.size === 'number') {
    headers.set('Content-Length', String(obj.size));
  }
  return new Response(obj.body, { status: 200, headers });
}
