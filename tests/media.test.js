/**
 * Created by 11Hopem
 * Copyright (c) 2026 11Hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { normalizeBgVideo } from '../functions/_lib/cmsUtils.js';

import { signSessionToken } from '../functions/_lib/adminUtils.js';
import { onRequestPost as mediaPost, onRequestDelete as mediaDelete } from '../functions/api/admin/media.js';
import { onRequestGet as mediaGet } from '../functions/api/media/[[key]].js';

const here = path.dirname(fileURLToPath(import.meta.url));
const FIX = (name) => new Uint8Array(fs.readFileSync(path.join(here, 'fixtures', name)));
const catalogSource = fs.readFileSync(path.join(here, '..', 'public', 'catalog.js'), 'utf8');
const from = catalogSource.indexOf('const PRODUCT_ASSET_V');
const to = catalogSource.indexOf('const catOf');
const { thumb, mid, full } = new Function(`${catalogSource.slice(from, to)}\nreturn { thumb, mid, full };`)();

const V = '20261212';

test('catalog image helpers map product paths to list thumb, detail mid and full-size files', () => {
  assert.equal(thumb('/assets/products/a.webp'), `/assets/products/a-t.webp?v=${V}`);
  assert.equal(mid('/assets/products/a.webp'), `/assets/products/a-m.webp?v=${V}`);
  assert.equal(full('/assets/products/a.webp'), `/assets/products/a.webp?v=${V}`);
  assert.equal(mid('/assets/products/a'), `/assets/products/a-m.webp?v=${V}`);
  assert.equal(mid('/api/media/products/demo/123-abcd1234.jpg'), '/api/media/products/demo/123-abcd1234-m.jpg');
  assert.equal(thumb('/api/media/products/demo/123-abcd1234.jpg'), '/api/media/products/demo/123-abcd1234-t.jpg');
  assert.equal(full('/api/media/products/demo/123-abcd1234.jpg'), '/api/media/products/demo/123-abcd1234.jpg');
  assert.equal(mid('javascript:alert(1)'), '');
  assert.equal(mid('https://example.com/x.webp'), 'https://example.com/x.webp');
});

const SECRET = 'test-hmac-secret-nmg-2026';

async function adminRequest(token, { method = 'POST', body, search = '' } = {}) {
  return new Request(`https://sondaj.11hopem.com/api/admin/media${search}`, {
    method,
    headers: { Origin: 'https://sondaj.11hopem.com', Cookie: `nmg_admin=${encodeURIComponent(token)}` },
    body
  });
}

function sessionDb() {
  const run = async () => ({ success: true });
  const all = async () => ({ results: [] });
  return {
    prepare: (sql) => ({
      run,
      all,
      first: async () => null,
      bind: () => ({ run, all, first: async () => (sql.includes('FROM admin_sessions') ? { sid: 'test-sid' } : null) })
    })
  };
}

test('media POST rejects a photo over 1800 px and stores the optional -m detail image beside the photo', async () => {
  const token = await signSessionToken({ role: 'admin', sid: 'test-sid' }, SECRET);
  const put = [];
  const env = {
    ADMIN_PASSWORD: 'correct-password-123',
    SESSION_SECRET: SECRET,
    MEDIA_BUCKET: { put: async (key) => put.push(key), delete: async () => {} },
    DB: sessionDb()
  };
  const upload = async (files) => {
    const fd = new FormData();
    for (const [field, name, type, bytes] of files) fd.append(field, new File([bytes || FIX(name)], name, { type }));
    fd.append('productId', 'demo');
    return mediaPost({ request: await adminRequest(token, { body: fd }), env, waitUntil: () => {} });
  };

  const wide = FIX('img-640x480.png').slice();
  new DataView(wide.buffer).setUint32(16, 1900);
  assert.equal((await upload([['file', 'wide.png', 'image/png', wide]])).status, 422);
  assert.equal(put.length, 0);

  const ok = await upload([
    ['file', 'img-640x480.jpg', 'image/jpeg'],
    ['mid', 'img-640x480.webp', 'image/webp'],
    ['thumb', 'img-300x200-alpha.webp', 'image/webp']
  ]);
  assert.equal(ok.status, 200);
  const { key } = await ok.json();
  assert.deepEqual(put, [key, key.replace('.jpg', '-m.jpg'), key.replace('.jpg', '-t.jpg')]);

  const oversizeMid = await upload([['file', 'img-640x480.jpg', 'image/jpeg'], ['mid', 'img-640x480.png', 'image/png', (() => {
    const b = FIX('img-640x480.png').slice();
    new DataView(b.buffer).setUint32(16, 961);
    return b;
  })()]]);
  assert.equal(oversizeMid.status, 422);
});

test('media DELETE removes the photo, -t, -m and every poster variant', async () => {
  const token = await signSessionToken({ role: 'admin', sid: 'test-sid' }, SECRET);
  const deleted = [];
  const env = {
    ADMIN_PASSWORD: 'correct-password-123',
    SESSION_SECRET: SECRET,
    MEDIA_BUCKET: { delete: async (k) => deleted.push(k) },
    DB: sessionDb()
  };
  const res = await mediaDelete({
    request: await adminRequest(token, { method: 'DELETE', search: '?key=products%2Fdemo%2F1-abcdef12.jpg' }),
    env,
    waitUntil: () => {}
  });
  assert.equal(res.status, 200);
  assert.ok(deleted.includes('products/demo/1-abcdef12.jpg'));
  assert.ok(deleted.includes('products/demo/1-abcdef12-t.jpg'));
  assert.ok(deleted.includes('products/demo/1-abcdef12-m.jpg'));
  for (const ext of ['webp', 'jpg', 'png']) {
    assert.ok(deleted.includes(`products/demo/1-abcdef12-poster.${ext}`), `poster.${ext} removed`);
  }
});

test('media GET serves -m and falls back to the original when the -m object is missing', async () => {
  const bucket = {
    get: async (key) => (key === 'products/demo/a.webp'
      ? { body: new Uint8Array([1]), httpEtag: '"e"', writeHttpMetadata: (h) => h.set('Content-Type', 'image/webp') }
      : null)
  };
  assert.equal((await mediaGet({ params: { key: ['products', 'demo', 'a-m.webp'] }, env: { MEDIA_BUCKET: bucket } })).status, 200);
  assert.equal((await mediaGet({ params: { key: ['products', 'demo', 'b-m.webp'] }, env: { MEDIA_BUCKET: bucket } })).status, 404);
});

test('background video config swaps heavy sources for light variants', () => {
  assert.equal(normalizeBgVideo({ url: '/assets/videos/surtunme-kaynagi-tij-imalati.mp4' }).url, '/assets/videos/surtunme-kaynagi-tij-imalati-bg.mp4');
  const legacy = normalizeBgVideo({ url: '/assets/media/bg-production.mp4', poster: '/assets/media/bg-production-poster.jpg' });
  assert.equal(legacy.url, '/assets/media/bg-production-480.mp4');
  assert.equal(legacy.poster, '/assets/media/bg-production-poster-640.jpg');
  assert.equal(normalizeBgVideo({ url: '/api/media/custom.mp4' }).url, '/api/media/custom.mp4');
  for (const f of ['public/assets/videos/surtunme-kaynagi-tij-imalati-bg.mp4', 'public/assets/media/bg-production-480.mp4']) {
    assert.ok(fs.statSync(f).size < 3 * 1024 * 1024, f);
  }
});
