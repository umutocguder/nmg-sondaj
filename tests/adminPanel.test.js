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

import {
  mergeCatalogWithOverrides,
  signSessionToken,
  slugify,
  timingSafeEqual,
  verifySessionToken
} from '../functions/_lib/adminUtils.js';
import { onRequestPost as loginPost } from '../functions/api/admin/login.js';
import { onRequestGet as mediaGet } from '../functions/api/media/[[key]].js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

test('Admin panel static files, noindex guard, and robots.txt rules exist', () => {
  const adminHtml = fs.readFileSync(path.join(ROOT_DIR, 'public/yonetim/index.html'), 'utf8');
  const robots = fs.readFileSync(path.join(ROOT_DIR, 'public/robots.txt'), 'utf8');
  assert.match(adminHtml, /meta name="robots" content="noindex, nofollow"/);
  assert.match(adminHtml, /\/yonetim\/admin\.js/);
  assert.match(robots, /Disallow: \/yonetim\//);
  assert.match(robots, /Disallow: \/api\//);
});

test('Admin HMAC session tokens sign, verify, and reject tampered payloads', async () => {
  const secret = 'test-hmac-secret-nmg-2026';
  const token = await signSessionToken({ role: 'admin' }, secret);
  const verified = await verifySessionToken(token, secret);
  assert.equal(verified?.role, 'admin');

  const tampered = `${token.slice(0, -2)}xx`;
  assert.equal(await verifySessionToken(tampered, secret), null);
  assert.equal(await verifySessionToken(token, 'wrong-secret'), null);
  assert.equal(timingSafeEqual('NMG2026', 'NMG2026'), true);
  assert.equal(timingSafeEqual('NMG2026', 'NMG2027'), false);
});

test('Admin login endpoint enforces fail-closed config and issues HttpOnly cookie on valid password', async () => {
  const missingEnvRes = await loginPost({
    request: new Request('https://sondaj.11hopem.com/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: 'any' })
    }),
    env: {},
    waitUntil: () => {}
  });
  assert.equal(missingEnvRes.status, 503);

  const badRes = await loginPost({
    request: new Request('https://sondaj.11hopem.com/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: 'wrong' })
    }),
    env: { ADMIN_PASSWORD: 'correct-password-123' },
    waitUntil: () => {}
  });
  assert.equal(badRes.status, 401);

  const okRes = await loginPost({
    request: new Request('https://sondaj.11hopem.com/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: 'correct-password-123' })
    }),
    env: { ADMIN_PASSWORD: 'correct-password-123' },
    waitUntil: () => {}
  });
  assert.equal(okRes.status, 200);
  const setCookie = okRes.headers.get('Set-Cookie') || '';
  assert.match(setCookie, /nmg_admin=/);
  assert.match(setCookie, /HttpOnly/);
  assert.match(setCookie, /SameSite=Strict/);
});

test('mergeCatalogWithOverrides adds, updates, soft-deletes products and recalculates counts', () => {
  const base = {
    cats: [
      { id: 'tricone', name: { tr: 'Tricone' }, count: 2 },
      { id: 'dth-hammer', name: { tr: 'DTH' }, count: 1 }
    ],
    products: [
      { id: 'p1', cat: 'tricone', name: { tr: 'Bit 1' }, imgs: ['p:1.webp'] },
      { id: 'p2', cat: 'tricone', name: { tr: 'Bit 2' }, imgs: ['p:2.webp'] },
      { id: 'h1', cat: 'dth-hammer', name: { tr: 'Hammer 1' }, imgs: [] }
    ]
  };

  const rows = [
    {
      id: 'p1',
      cat: 'tricone',
      code: 'DGA-NEW',
      name_tr: 'Bit 1 Updated',
      name_en: 'Bit 1 Updated',
      name_ru: 'Bit 1 Updated',
      cols_json: '{"size":"15\\""}',
      text_json: '["Updated copy"]',
      specs_json: '[["Pin","7 5/8 REG"]]',
      imgs_json: '["/api/media/products/p1/photo.webp"]',
      caps_json: '["New cover"]',
      related_json: '[]',
      is_deleted: 0,
      sort_order: 0,
      updated_at: '2026-11-30T00:00:00Z'
    },
    {
      id: 'p2',
      cat: 'tricone',
      name_tr: 'Bit 2',
      is_deleted: 1
    },
    {
      id: 'custom-hammer',
      cat: 'dth-hammer',
      code: 'NMG-900',
      name_tr: 'NMG 900 Custom',
      name_en: 'NMG 900 Custom',
      name_ru: 'NMG 900 Custom',
      cols_json: '{}',
      text_json: '[]',
      specs_json: '[]',
      imgs_json: '["/api/media/products/custom/01.webp"]',
      caps_json: '[]',
      related_json: '[]',
      is_deleted: 0,
      sort_order: -10,
      updated_at: '2026-11-30T00:00:00Z'
    }
  ];

  const merged = mergeCatalogWithOverrides(base, rows);
  assert.equal(merged.products.length, 3);
  assert.equal(merged.cats.find((c) => c.id === 'tricone').count, 1);
  assert.equal(merged.cats.find((c) => c.id === 'dth-hammer').count, 2);
  assert.equal(merged.products.some((p) => p.id === 'p2'), false);
  assert.equal(merged.products[0].id, 'custom-hammer');
  assert.equal(merged.products.find((p) => p.id === 'p1').imgs[0], '/api/media/products/p1/photo.webp');
  assert.equal(slugify('17 1/2″ Üç Konili Çekiç!'), '17-1-2-uc-konili-cekic');
});

test('R2 media endpoint rejects traversal and streams stored WebP objects', async () => {
  const traversalRes = await mediaGet({
    params: { key: ['products', '..', 'secret'] },
    env: { MEDIA_BUCKET: { get: async () => null } }
  });
  assert.equal(traversalRes.status, 400);

  const okRes = await mediaGet({
    params: { key: ['products', 'demo', 'img.webp'] },
    env: {
      MEDIA_BUCKET: {
        get: async (key) => {
          if (key !== 'products/demo/img.webp') return null;
          return {
            body: new Uint8Array([82, 73, 70, 70]),
            httpEtag: '"etag-123"',
            writeHttpMetadata: (headers) => headers.set('Content-Type', 'image/webp')
          };
        }
      }
    }
  });
  assert.equal(okRes.status, 200);
  assert.equal(okRes.headers.get('Content-Type'), 'image/webp');
  assert.equal(okRes.headers.get('ETag'), '"etag-123"');
});
