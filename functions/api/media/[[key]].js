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
    const decoded = decodeURIComponent(String(seg || ''));
    if (!decoded || decoded === '.' || decoded === '..' || decoded.includes('/') || decoded.includes('\\')) {
      return new Response('Invalid media key.', { status: 400 });
    }
    cleanSegments.push(decoded);
  }

  const objectKey = cleanSegments.join('/');
  if (!objectKey) {
    return new Response('Media key required.', { status: 400 });
  }

  const obj = await env.MEDIA_BUCKET.get(objectKey);
  if (!obj) {
    return new Response('Not found.', { status: 404 });
  }

  const headers = new Headers();
  obj.writeHttpMetadata(headers);
  if (!headers.has('Content-Type')) {
    headers.set('Content-Type', 'image/webp');
  }
  headers.set('ETag', obj.httpEtag);
  headers.set('Cache-Control', 'public, max-age=31536000, immutable');
  headers.set('X-Content-Type-Options', 'nosniff');
  return new Response(obj.body, { status: 200, headers });
}
