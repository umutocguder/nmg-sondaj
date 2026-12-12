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
  requireAdmin,
  getSessionSecret,
  imageInfo,
  mergeCatalogWithOverrides,
  parseCodeField,
  readBodyCapped,
  serializeCodeField,
  signSessionToken,
  slugify,
  timingSafeEqual,
  verifySessionToken,
  videoInfo
} from '../functions/_lib/adminUtils.js';
import { onRequestPost as loginPost } from '../functions/api/admin/login.js';
import { onRequestPost as logoutPost } from '../functions/api/admin/logout.js';
import {
  onRequestDelete as productsDelete,
  onRequestPost as productsPost
} from '../functions/api/admin/products.js';
import {
  onRequestDelete as categoriesDelete,
  onRequestPost as categoriesPost
} from '../functions/api/admin/categories.js';
import { onRequestPost as siteConfigPost } from '../functions/api/admin/site-config.js';
import { onRequestGet as publicSiteConfigGet } from '../functions/api/site-config.js';
import { onRequestDelete as mediaDelete } from '../functions/api/admin/media.js';
import { onRequestGet as mediaGet } from '../functions/api/media/[[key]].js';
import { onRequestPost as mediaPost } from '../functions/api/admin/media.js';
import { onRequestGet as rfqGet, onRequestPost as rfqPost } from '../functions/api/rfq.js';
import {
  onRequestDelete as adminRfqDelete,
  onRequestGet as adminRfqGet,
  onRequestPost as adminRfqPost
} from '../functions/api/admin/rfq.js';
import { onRequestGet as publicCatalogGet } from '../functions/api/catalog.js';
import { buildSiteConfigFromRows, DEFAULT_SECTIONS, normalizeTextOverrides, PRODUCT_ORDER_KEY, sanitizeCustomSection } from '../functions/_lib/cmsUtils.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');


function withAdminSession(db) {
  return {
    prepare(sql) {
      if (sql.includes('FROM admin_sessions')) {
        return { bind: (sid) => ({ first: async () => (sid === 'test-sid' ? { sid } : null) }) };
      }
      return db.prepare(sql);
    }
  };
}

function applyLoginRateUpsert(rates, args) {
  const prev = rates.get(args[0]);
  const attempts = (prev?.attempts || 0) + 1;
  const lockedUntil = attempts >= args[2] ? args[1] + args[3] : (prev?.locked_until || 0);
  rates.set(args[0], { attempts, locked_until: lockedUntil });
  return { attempts, locked_until: lockedUntil };
}

function rateLimitDb(rates = new Map()) {
  return {
    prepare: (sql) => ({
      bind: (...args) => ({
        first: async () => {
          if (sql.includes('INSERT INTO login_rate_limits')) return applyLoginRateUpsert(rates, args);
          if (sql.includes('FROM login_rate_limits')) return rates.get(args[0]) || null;
          return null;
        },
        run: async () => {
          if (sql.includes('DELETE FROM login_rate_limits')) rates.delete(args[0]);
          return { success: true, meta: { changes: 1 } };
        }
      }),
      all: async () => ({ results: [] }),
      run: async () => ({ success: true, meta: { changes: 1 } })
    })
  };
}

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
  const token = await signSessionToken({ role: 'admin', sid: 'test-sid' }, secret);
  const verified = await verifySessionToken(token, secret);
  assert.equal(verified?.role, 'admin');

  const tampered = `${token.slice(0, -2)}xx`;
  assert.equal(await verifySessionToken(tampered, secret), null);
  assert.equal(await verifySessionToken(token, 'wrong-secret'), null);
  assert.equal(timingSafeEqual('NMG2026', 'NMG2026'), true);
  assert.equal(timingSafeEqual('NMG2026', 'NMG2027'), false);
});

test('Admin login endpoint enforces fail-closed config and issues HttpOnly cookie on valid password', async () => {
  const secret = 'test-hmac-secret-nmg-2026';
  assert.equal(getSessionSecret({ ADMIN_PASSWORD: 'only-password' }), '');

  const missingEnvRes = await loginPost({
    request: new Request('https://sondaj.11hopem.com/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: 'https://sondaj.11hopem.com' },
      body: JSON.stringify({ password: 'any' })
    }),
    env: {},
    waitUntil: () => {}
  });
  assert.equal(missingEnvRes.status, 503);

  const missingSecretRes = await loginPost({
    request: new Request('https://sondaj.11hopem.com/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: 'https://sondaj.11hopem.com' },
      body: JSON.stringify({ password: 'correct-password-123' })
    }),
    env: { ADMIN_PASSWORD: 'correct-password-123' },
    waitUntil: () => {}
  });
  assert.equal(missingSecretRes.status, 503);

  const badRes = await loginPost({
    request: new Request('https://sondaj.11hopem.com/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: 'https://sondaj.11hopem.com' },
      body: JSON.stringify({ password: 'wrong' })
    }),
    env: { ADMIN_PASSWORD: 'correct-password-123', SESSION_SECRET: secret, DB: rateLimitDb() },
    waitUntil: () => {}
  });
  assert.equal(badRes.status, 401);

  const okRes = await loginPost({
    request: new Request('https://sondaj.11hopem.com/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: 'https://sondaj.11hopem.com' },
      body: JSON.stringify({ password: 'correct-password-123' })
    }),
    env: { ADMIN_PASSWORD: 'correct-password-123', SESSION_SECRET: secret, DB: rateLimitDb() },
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

test('Deleting a static product with trilingual object code succeeds without D1 type errors', async () => {
  const secret = 'test-hmac-secret-nmg-2026';
  const token = await signSessionToken({ role: 'admin', sid: 'test-sid' }, secret);
  const trilingualCode = { tr: 'Yedek parça', en: 'Spare part' };
  const fakeCatalog = {
    cats: [{ id: 'core', name: { tr: 'Karot' }, count: 1 }],
    products: [
      {
        id: 'bit-tutucu-halkalar',
        cat: 'core',
        code: trilingualCode,
        name: { tr: 'Bit tutucu halkalar', en: 'Bit retaining rings' },
        cols: { type: { tr: 'Yedek parça', en: 'Spare part' } },
        text: [],
        specs: [],
        imgs: [],
        caps: [],
        related: []
      }
    ]
  };

  const storedRows = [];
  const fakeDb = {
    prepare(sql) {
      return {
        all: async () => ({ results: [] }),
        bind(...args) {
          for (const arg of args) {
            assert.notEqual(typeof arg, 'object', `D1 bind received object argument for SQL: ${sql}`);
            assert.notEqual(arg, undefined, `D1 bind received undefined argument for SQL: ${sql}`);
          }
          return {
            first: async () => null,
            run: async () => {
              if (sql.includes('INSERT INTO catalog_products')) {
                storedRows.push({
                  id: args[0],
                  cat: args[1],
                  code: args[2],
                  name_tr: args[3],
                  name_en: args[4],
                  name_ru: args[5],
                  cols_json: args[6],
                  text_json: args[7],
                  specs_json: args[8],
                  imgs_json: args[9],
                  caps_json: args[10],
                  related_json: args[11],
                  is_deleted: 1
                });
              }
              return { success: true };
            }
          };
        }
      };
    }
  };

  const res = await productsDelete({
    request: new Request('https://sondaj.11hopem.com/api/admin/products?id=bit-tutucu-halkalar', {
      method: 'DELETE',
      headers: { Cookie: `nmg_admin=${encodeURIComponent(token)}`, Origin: 'https://sondaj.11hopem.com' }
    }),
    env: {
      ADMIN_PASSWORD: 'correct-password-123',
      SESSION_SECRET: secret,
      DB: withAdminSession(fakeDb),
      ASSETS: { fetch: async () => new Response(JSON.stringify(fakeCatalog), { status: 200 }) }
    },
    waitUntil: () => {}
  });

  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.ok, true);
  assert.equal(body.deleted, 'soft');
  assert.equal(storedRows.length, 1);
  assert.deepEqual(parseCodeField(serializeCodeField(trilingualCode)), trilingualCode);
  assert.deepEqual(parseCodeField(storedRows[0].code), trilingualCode);

  const mergedDeleted = mergeCatalogWithOverrides(fakeCatalog, storedRows);
  assert.equal(mergedDeleted.products.length, 0);

  const restored = mergeCatalogWithOverrides(fakeCatalog, [{ ...storedRows[0], is_deleted: 0 }]);
  assert.deepEqual(restored.products[0].code, trilingualCode);

  const adminJs = fs.readFileSync(path.join(ROOT_DIR, 'public/yonetim/admin.js'), 'utf8');
  assert.doesNotMatch(adminJs, /\$\{esc\(p\.code/);
});

test('Admin API allows creating and merging a catalog product without photos', async () => {
  const secret = 'test-hmac-secret-nmg-2026';
  const token = await signSessionToken({ role: 'admin', sid: 'test-sid' }, secret);
  const fakeCatalog = {
    cats: [
      { id: 'dth-bit', name: { tr: 'DTH bitler' }, count: 0 }
    ],
    products: []
  };

  const storedRows = [];
  const fakeDb = {
    prepare(sql) {
      return {
        all: async () => ({ results: [] }),
        bind(...args) {
          return {
            run: async () => {
              if (sql.includes('INSERT INTO catalog_products')) {
                storedRows.push({
                  id: args[0],
                  cat: args[1],
                  code: args[2],
                  name_tr: args[3],
                  name_en: args[4],
                  name_ru: args[5],
                  cols_json: args[6],
                  text_json: args[7],
                  specs_json: args[8],
                  imgs_json: args[9],
                  caps_json: args[10],
                  related_json: args[11],
                  is_deleted: 0,
                  sort_order: args[12],
                  created_at: args[13],
                  updated_at: args[14]
                });
              }
              return { success: true };
            }
          };
        }
      };
    }
  };

  const res = await productsPost({
    request: new Request('https://sondaj.11hopem.com/api/admin/products', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Origin: 'https://sondaj.11hopem.com',
        Cookie: `nmg_admin=${encodeURIComponent(token)}`
      },
      body: JSON.stringify({
        cat: 'dth-bit',
        code: 'DHD340 · 110 mm',
        nameTr: 'DTH bit 110 mm (DHD340)',
        cols: { size: '—', mm: '110', weight: '—', hammer: 'DHD340 (4″)', hammer_od: '—' },
        imgs: [],
        caps: []
      })
    }),
    env: {
      ADMIN_PASSWORD: 'correct-password-123',
      SESSION_SECRET: secret,
      DB: withAdminSession(fakeDb),
      ASSETS: { fetch: async () => new Response(JSON.stringify(fakeCatalog), { status: 200 }) }
    },
    waitUntil: () => {}
  });

  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.ok, true);
  assert.equal(body.imageCount, 0);
  assert.equal(storedRows.length, 1);
  assert.equal(storedRows[0].imgs_json, '[]');

  const merged = mergeCatalogWithOverrides(fakeCatalog, storedRows);
  assert.equal(merged.products.length, 1);
  assert.deepEqual(merged.products[0].imgs, []);
  assert.equal(merged.cats[0].count, 1);
});

test('mergeCatalogWithOverrides reorders categories, adds custom categories, hides hidden categories, and prioritizes featured products', () => {
  const base = {
    cats: [
      { id: 'dth-hammer', name: { tr: 'DTH' }, img: '/assets/catalog/a', cols: [], count: 2 },
      { id: 'dth-bit', name: { tr: 'Bit' }, img: '/assets/catalog/b', cols: [], count: 2 }
    ],
    products: [
      { id: 'h1', cat: 'dth-hammer', name: { tr: 'Hammer 1' }, imgs: [] },
      { id: 'h2', cat: 'dth-hammer', name: { tr: 'Hammer 2' }, imgs: [] },
      { id: 'b1', cat: 'dth-bit', name: { tr: 'Bit 1' }, imgs: [] },
      { id: 'b2', cat: 'dth-bit', name: { tr: 'Bit 2' }, imgs: [] }
    ]
  };

  const catRows = [
    {
      id: 'dth-bit',
      name_tr: 'DTH Bitler Özel',
      name_en: 'DTH Bits Special',
      name_ru: 'Коронки DTH',
      intro_tr: 'Yeni açıklama',
      intro_en: 'New intro',
      intro_ru: 'Новое описание',
      img: '',
      cols_json: '[]',
      featured_ids_json: '["b2"]',
      sort_order: 5,
      is_hidden: 0,
      updated_at: '2026-12-04T00:00:00Z'
    },
    {
      id: 'dth-hammer',
      name_tr: 'DTH',
      img: '/assets/catalog/a',
      cols_json: '[]',
      featured_ids_json: '[]',
      sort_order: 20,
      is_hidden: 1,
      updated_at: '2026-12-04T00:00:00Z'
    },
    {
      id: 'custom-accessories',
      name_tr: 'Özel Aksesuar',
      name_en: 'Custom Accessories',
      name_ru: 'Аксессуары',
      intro_tr: 'Özel grup',
      intro_en: 'Custom group',
      intro_ru: 'Группа',
      img: '',
      cols_json: '[]',
      featured_ids_json: '[]',
      sort_order: 10,
      is_hidden: 0,
      updated_at: '2026-12-04T00:00:00Z'
    }
  ];

  const publicMerged = mergeCatalogWithOverrides(base, [], catRows);
  assert.deepEqual(publicMerged.cats.map((c) => c.id), ['dth-bit', 'custom-accessories']);
  assert.equal(publicMerged.cats[0].name.tr, 'DTH Bitler Özel');
  assert.equal(publicMerged.cats[0].img, '');
  assert.equal(publicMerged.products.length, 2);
  assert.equal(publicMerged.products[0].id, 'b2');
  assert.equal(publicMerged.products[0]._featured, true);

  const adminMerged = mergeCatalogWithOverrides(base, [], catRows, { includeHidden: true });
  assert.equal(adminMerged.cats.length, 3);
  assert.equal(adminMerged.cats[2].isHidden, true);
});

test('Admin site-config API updates section order, custom sections, and text overrides and serves them publicly', async () => {
  const secret = 'test-hmac-secret-nmg-2026';
  const token = await signSessionToken({ role: 'admin', sid: 'test-sid' }, secret);
  const settingsStore = new Map();

  const fakeDb = {
    prepare(sql) {
      return {
        bind(...args) {
          return {
            run: async () => {
              if (sql.includes('INSERT INTO site_settings')) {
                settingsStore.set(args[0], { key: args[0], value_json: args[1], updated_at: args[2] });
              }
              return { success: true };
            }
          };
        },
        all: async () => ({ results: [...settingsStore.values()] })
      };
    }
  };

  const reorderedSections = [
    { id: 'el-kitabi', visible: true },
    { id: 'giris', visible: true },
    { id: 'dth-3d', visible: false }
  ];

  const postRes = await siteConfigPost({
    request: new Request('https://sondaj.11hopem.com/api/admin/site-config', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Origin: 'https://sondaj.11hopem.com',
        Cookie: `nmg_admin=${encodeURIComponent(token)}`
      },
      body: JSON.stringify({
        layout: {
          sections: reorderedSections,
          customSections: [
            {
              title: { tr: 'Yeni Kampanya', en: 'New Campaign' },
              lede: { tr: 'Özel stok', en: 'Special stock' },
              body: { tr: 'Detay metni', en: 'Body copy' },
              ctaLabel: { tr: 'Teklif Al', en: 'Get Quote' },
              ctaUrl: '#teklif-al',
              lith: 'hard'
            }
          ]
        },
        texts: {
          'hero.desc': { tr: 'Güncel açıklama', en: 'Updated description' },
          'bad key with spaces': { tr: 'ignored' }
        }
      })
    }),
    env: { ADMIN_PASSWORD: 'correct-password-123', SESSION_SECRET: secret, DB: withAdminSession(fakeDb) },
    waitUntil: () => {}
  });

  assert.equal(postRes.status, 200);
  const postData = await postRes.json();
  assert.equal(postData.ok, true);
  assert.equal(postData.layout.sections[0].id, 'el-kitabi');
  assert.equal(postData.layout.sections.find((s) => s.id === 'dth-3d').visible, false);
  assert.equal(postData.layout.customSections.length, 1);
  assert.equal(postData.layout.customSections[0].id, 'custom-yeni-kampanya');
  assert.equal(postData.texts['hero.desc'].tr, 'Güncel açıklama');
  assert.equal(postData.texts['bad key with spaces'], undefined);

  const pubRes = await publicSiteConfigGet({ env: { DB: fakeDb } });
  assert.equal(pubRes.status, 200);
  const pubData = await pubRes.json();
  assert.equal(pubData.layout.sections[0].id, 'el-kitabi');
  assert.equal(pubData.texts['hero.desc'].en, 'Updated description');

  const fallback = buildSiteConfigFromRows([]);
  assert.equal(fallback.layout.sections.length, DEFAULT_SECTIONS.length);
  assert.equal(fallback.layout.sections[0].id, 'giris');
});

test('Admin categories API creates custom category and toggles featured product', async () => {
  const secret = 'test-hmac-secret-nmg-2026';
  const token = await signSessionToken({ role: 'admin', sid: 'test-sid' }, secret);
  const fakeCatalog = {
    cats: [{ id: 'dth-bit', name: { tr: 'DTH bitler' }, cols: [], count: 1 }],
    products: [{ id: 'b1', cat: 'dth-bit', name: { tr: 'Bit 1' }, imgs: [] }]
  };
  const catStore = new Map();

  const fakeDb = {
    prepare(sql) {
      return {
        bind(...args) {
          return {
            run: async () => {
              if (sql.includes('INSERT INTO catalog_categories')) {
                catStore.set(args[0], {
                  id: args[0],
                  name_tr: args[1],
                  name_en: args[2],
                  name_ru: args[3],
                  intro_tr: args[4],
                  intro_en: args[5],
                  intro_ru: args[6],
                  img: args[7],
                  cols_json: args[8],
                  featured_ids_json: args[9],
                  sort_order: args[10],
                  is_hidden: args[11],
                  updated_at: args[12]
                });
              }
              return { success: true };
            }
          };
        },
        all: async () => {
          if (sql.includes('catalog_categories')) return { results: [...catStore.values()] };
          return { results: [] };
        }
      };
    }
  };

  const createRes = await categoriesPost({
    request: new Request('https://sondaj.11hopem.com/api/admin/categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: 'https://sondaj.11hopem.com', Cookie: `nmg_admin=${encodeURIComponent(token)}` },
      body: JSON.stringify({ nameTr: 'Özel Başlıklar', introTr: 'Yeni kategori', img: '' })
    }),
    env: {
      ADMIN_PASSWORD: 'correct-password-123',
      SESSION_SECRET: secret,
      DB: withAdminSession(fakeDb),
      ASSETS: { fetch: async () => new Response(JSON.stringify(fakeCatalog), { status: 200 }) }
    },
    waitUntil: () => {}
  });
  assert.equal(createRes.status, 200);
  const created = await createRes.json();
  assert.equal(created.id, 'ozel-basliklar');

  const toggleRes = await categoriesPost({
    request: new Request('https://sondaj.11hopem.com/api/admin/categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: 'https://sondaj.11hopem.com', Cookie: `nmg_admin=${encodeURIComponent(token)}` },
      body: JSON.stringify({ action: 'toggle_featured_product', cat: 'dth-bit', productId: 'b1' })
    }),
    env: {
      ADMIN_PASSWORD: 'correct-password-123',
      SESSION_SECRET: secret,
      DB: withAdminSession(fakeDb),
      ASSETS: { fetch: async () => new Response(JSON.stringify(fakeCatalog), { status: 200 }) }
    },
    waitUntil: () => {}
  });
  assert.equal(toggleRes.status, 200);
  const toggled = await toggleRes.json();
  assert.equal(toggled.featured, true);
  assert.deepEqual(toggled.featuredIds, ['b1']);
});


const FIX = (name) => new Uint8Array(fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), 'fixtures', name)));

test('imageInfo reads the real type and pixel size from PNG, JPEG and WebP bytes and rejects everything else', () => {
  assert.deepEqual(imageInfo(FIX('img-640x480.png')), { type: 'image/png', ext: 'png', width: 640, height: 480 });
  assert.deepEqual(imageInfo(FIX('img-640x480.jpg')), { type: 'image/jpeg', ext: 'jpg', width: 640, height: 480 });
  assert.deepEqual(imageInfo(FIX('img-640x480.webp')), { type: 'image/webp', ext: 'webp', width: 640, height: 480 });
  assert.deepEqual(imageInfo(FIX('img-640x480-lossless.webp')), { type: 'image/webp', ext: 'webp', width: 640, height: 480 });
  assert.deepEqual(imageInfo(FIX('img-300x200-alpha.webp')), { type: 'image/webp', ext: 'webp', width: 300, height: 200 });
  assert.equal(imageInfo(FIX('fake.svg')), null);
  assert.equal(imageInfo(new Uint8Array([0xff, 0xd8, 0xff])), null);
});

test('Media upload stores only real images within the size limits, with the thumbnail beside the photo', async () => {
  const secret = 'test-hmac-secret-nmg-2026';
  const token = await signSessionToken({ role: 'admin', sid: 'test-sid' }, secret);
  const put = [];
  const env = {
    ADMIN_PASSWORD: 'correct-password-123',
    SESSION_SECRET: secret,
    MEDIA_BUCKET: { put: async (key, body, opts) => put.push([key, opts.httpMetadata.contentType]) },
    DB: withAdminSession({ prepare: () => ({ bind: () => ({ run: async () => ({}) }) }) })
  };
  const upload = (files) => {
    const fd = new FormData();
    for (const [field, name, type, bytes] of files) fd.append(field, new File([bytes || FIX(name)], name, { type }));
    fd.append('productId', 'demo');
    return mediaPost({
      request: new Request('https://sondaj.11hopem.com/api/admin/media', { method: 'POST', headers: { Origin: 'https://sondaj.11hopem.com', Cookie: `nmg_admin=${encodeURIComponent(token)}` }, body: fd }),
      env,
      waitUntil: () => {}
    });
  };
  // an SVG declared as WebP is refused (the type comes from the bytes, not the browser)
  assert.equal((await upload([['file', 'fake.svg', 'image/webp']])).status, 400);
  // over the pixel limit
  const big = await upload([['file', 'big.png', 'image/png', (() => { const b = FIX('img-640x480.png').slice(); new DataView(b.buffer).setUint32(16, 4000); return b; })()]]);
  assert.equal(big.status, 422);
  assert.equal((await upload([['file', 'img-640x480.webp', 'image/webp'], ['thumb', 'img-640x480.png', 'image/png']])).status, 422);
  // a real JPEG declared as WebP is stored as JPEG, thumbnail next to it with "-t"
  const ok = await upload([['file', 'img-640x480.jpg', 'image/webp'], ['thumb', 'img-300x200-alpha.webp', 'image/webp']]);
  assert.equal(ok.status, 200);
  const body = await ok.json();
  assert.match(body.key, /^products\/demo\/\d+-[0-9a-f]{8}\.jpg$/);
  assert.deepEqual(put, [[body.key, 'image/jpeg'], [body.key.replace('.jpg', '-t.jpg'), 'image/webp']]);
  // without a session nothing is accepted
  const anon = await mediaPost({ request: new Request('https://sondaj.11hopem.com/api/admin/media', { method: 'POST', body: new FormData() }), env, waitUntil: () => {} });
  assert.equal(anon.status, 401);
});

test('Media proxy serves the photo itself when an older upload has no thumbnail, and only under products/', async () => {
  const bucket = { get: async (key) => (key === 'products/demo/a.webp' ? { body: new Uint8Array([1]), httpEtag: '"e"', writeHttpMetadata: (h) => h.set('Content-Type', 'image/webp') } : null) };
  assert.equal((await mediaGet({ params: { key: ['products', 'demo', 'a-t.webp'] }, env: { MEDIA_BUCKET: bucket } })).status, 200);
  assert.equal((await mediaGet({ params: { key: ['products', 'demo', 'b-t.webp'] }, env: { MEDIA_BUCKET: bucket } })).status, 404);
  assert.equal((await mediaGet({ params: { key: ['other', 'a.webp'] }, env: { MEDIA_BUCKET: bucket } })).status, 400);
});

test('videoInfo, video upload with poster, Range streaming, and homepage/product video config work end to end', async () => {
  const mp4Bytes = new Uint8Array([0x00, 0x00, 0x00, 0x18, 0x66, 0x74, 0x79, 0x70, 0x6d, 0x70, 0x34, 0x32, 0, 0, 0, 0]);
  const webmBytes = new Uint8Array([0x1a, 0x45, 0xdf, 0xa3, 0x9f, 0x42, 0x86, 0x81, 0x01, 0, 0, 0]);
  assert.deepEqual(videoInfo(mp4Bytes), { type: 'video/mp4', ext: 'mp4' });
  assert.deepEqual(videoInfo(webmBytes), { type: 'video/webm', ext: 'webm' });
  assert.equal(videoInfo(FIX('fake.svg')), null);

  const secret = 'test-hmac-secret-nmg-2026';
  const token = await signSessionToken({ role: 'admin', sid: 'test-sid' }, secret);
  const put = [];
  const env = {
    ADMIN_PASSWORD: 'correct-password-123',
    SESSION_SECRET: secret,
    MEDIA_BUCKET: { put: async (key, body, opts) => put.push([key, opts.httpMetadata.contentType]) },
    DB: withAdminSession({ prepare: () => ({ bind: () => ({ run: async () => ({}) }) }) })
  };

  const fd = new FormData();
  fd.append('file', new File([mp4Bytes], 'field-clip.mp4', { type: 'video/mp4' }));
  fd.append('poster', new File([FIX('img-300x200-alpha.webp')], 'poster.webp', { type: 'image/webp' }));
  fd.append('productId', 'dth-50');
  const upRes = await mediaPost({
    request: new Request('https://sondaj.11hopem.com/api/admin/media', {
      method: 'POST',
      headers: { Origin: 'https://sondaj.11hopem.com', Cookie: `nmg_admin=${encodeURIComponent(token)}` },
      body: fd
    }),
    env,
    waitUntil: () => {}
  });
  assert.equal(upRes.status, 200);
  const upBody = await upRes.json();
  assert.match(upBody.key, /^products\/dth-50\/\d+-[0-9a-f]{8}\.mp4$/);
  assert.match(upBody.posterUrl, /^\/api\/media\/products\/dth-50\/\d+-[0-9a-f]{8}-poster\.webp$/);
  assert.equal(put.length, 2);

  const rangeBucket = {
    get: async (key, opts) => {
      if (key !== 'products/demo/clip.mp4') return null;
      return {
        body: new Uint8Array([1, 2, 3, 4]),
        size: 100,
        range: opts?.range ? { offset: 0, length: 4 } : undefined,
        httpEtag: '"vid-1"',
        writeHttpMetadata: (h) => h.set('Content-Type', 'video/mp4')
      };
    }
  };
  const partialRes = await mediaGet({
    request: new Request('https://sondaj.11hopem.com/api/media/products/demo/clip.mp4', { headers: { Range: 'bytes=0-3' } }),
    params: { key: ['products', 'demo', 'clip.mp4'] },
    env: { MEDIA_BUCKET: rangeBucket }
  });
  assert.equal(partialRes.status, 206);
  assert.equal(partialRes.headers.get('Accept-Ranges'), 'bytes');
  assert.equal(partialRes.headers.get('Content-Range'), 'bytes 0-3/100');

  const store = new Map();
  const cmsDb = {
    prepare(sql) {
      return {
        bind(...args) {
          return {
            run: async () => {
              if (sql.includes('INSERT INTO site_settings')) store.set(args[0], args[1]);
              return { success: true };
            }
          };
        },
        all: async () => ({
          results: [...store.entries()].map(([key, value_json]) => ({ key, value_json }))
        })
      };
    }
  };
  const cfgRes = await siteConfigPost({
    request: new Request('https://sondaj.11hopem.com/api/admin/site-config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: 'https://sondaj.11hopem.com', Cookie: `nmg_admin=${encodeURIComponent(token)}` },
      body: JSON.stringify({
        videos: [
          { title: { tr: 'Saha Delgi Testi', en: 'Field Drilling Test' }, url: '/api/media/products/demo/clip.mp4', poster: '/api/media/products/demo/poster.webp', duration: '00:42' }
        ]
      })
    }),
    env: { ADMIN_PASSWORD: 'correct-password-123', SESSION_SECRET: secret, DB: withAdminSession(cmsDb) },
    waitUntil: () => {}
  });
  assert.equal(cfgRes.status, 200);
  const pubCfg = await (await publicSiteConfigGet({ env: { DB: cmsDb } })).json();
  assert.equal(pubCfg.videos.length, 1);
  assert.equal(pubCfg.videos[0].title.en, 'Field Drilling Test');
});

test('Admin background video and blur CMS config updates, clamps, serves publicly, and resets', async () => {
  const secret = 'test-hmac-secret-nmg-2026';
  const token = await signSessionToken({ role: 'admin', sid: 'test-sid' }, secret);
  const store = new Map();
  const cmsDb = {
    prepare(sql) {
      return {
        bind(...args) {
          return {
            run: async () => {
              if (sql.includes('INSERT INTO site_settings')) store.set(args[0], args[1]);
              if (sql.includes('DELETE FROM site_settings')) store.delete(args[0]);
              return { success: true };
            }
          };
        },
        all: async () => ({
          results: [...store.entries()].map(([key, value_json]) => ({ key, value_json }))
        })
      };
    }
  };

  const upd = await siteConfigPost({
    request: new Request('https://sondaj.11hopem.com/api/admin/site-config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: 'https://sondaj.11hopem.com', Cookie: `nmg_admin=${encodeURIComponent(token)}` },
      body: JSON.stringify({
        bgVideo: { enabled: true, url: '/api/media/products/bg/custom.mp4', blurPx: 14 }
      })
    }),
    env: { ADMIN_PASSWORD: 'correct-password-123', SESSION_SECRET: secret, DB: withAdminSession(cmsDb) },
    waitUntil: () => {}
  });
  assert.equal(upd.status, 200);
  const updBody = await upd.json();
  assert.deepEqual(updBody.bgVideo, {
    enabled: true,
    url: '/api/media/products/bg/custom.mp4',
    poster: '',
    blurPx: 14
  });

  const clamped = await siteConfigPost({
    request: new Request('https://sondaj.11hopem.com/api/admin/site-config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: 'https://sondaj.11hopem.com', Cookie: `nmg_admin=${encodeURIComponent(token)}` },
      body: JSON.stringify({
        bgVideo: { enabled: false, url: 'javascript:alert(1)', blurPx: 99 }
      })
    }),
    env: { ADMIN_PASSWORD: 'correct-password-123', SESSION_SECRET: secret, DB: withAdminSession(cmsDb) },
    waitUntil: () => {}
  });
  assert.equal(clamped.status, 200);
  const pub = await (await publicSiteConfigGet({ env: { DB: cmsDb } })).json();
  assert.equal(pub.bgVideo.enabled, false);
  assert.equal(pub.bgVideo.url, '/assets/media/bg-production-480.mp4');
  assert.equal(pub.bgVideo.blurPx, 30);

  const reset = await siteConfigPost({
    request: new Request('https://sondaj.11hopem.com/api/admin/site-config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: 'https://sondaj.11hopem.com', Cookie: `nmg_admin=${encodeURIComponent(token)}` },
      body: JSON.stringify({ action: 'reset_bg_video' })
    }),
    env: { ADMIN_PASSWORD: 'correct-password-123', SESSION_SECRET: secret, DB: withAdminSession(cmsDb) },
    waitUntil: () => {}
  });
  assert.equal(reset.status, 200);
  const pubReset = await (await publicSiteConfigGet({ env: { DB: cmsDb } })).json();
  assert.deepEqual(pubReset.bgVideo, {
    enabled: true,
    url: '/assets/media/bg-production-480.mp4',
    poster: '/assets/media/bg-production-poster-640.jpg',
    blurPx: 7
  });
});

test('Admin media DELETE calls R2 delete with individual string keys and removes D1 metadata', async () => {
  const secret = 'test-hmac-secret-nmg-2026';
  const token = await signSessionToken({ role: 'admin', sid: 'test-sid' }, secret);
  const deletedKeys = [];
  const dbStatements = [];

  const fakeBucket = {
    async delete(keyArg) {
      assert.equal(typeof keyArg, 'string', 'R2 delete must be called with single string keys');
      deletedKeys.push(keyArg);
    }
  };
  const fakeDb = {
    prepare(sql) {
      return {
        bind(...args) {
          dbStatements.push({ sql, args });
          return {
            run: async () => ({ success: true }),
            all: async () => ({ results: [] })
          };
        }
      };
    }
  };

  const res = await mediaDelete({
    request: new Request('https://sondaj.11hopem.com/api/admin/media?key=products%2Fvideolar%2Fclip.mp4', {
      method: 'DELETE',
      headers: { Origin: 'https://sondaj.11hopem.com', Cookie: `nmg_admin=${encodeURIComponent(token)}` }
    }),
    env: {
      ADMIN_PASSWORD: 'correct-password-123',
      SESSION_SECRET: secret,
      MEDIA_BUCKET: fakeBucket,
      DB: withAdminSession(fakeDb)
    },
    waitUntil: () => {}
  });

  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.ok, true);
  assert.equal(body.deleted, true);
  assert.deepEqual(deletedKeys, [
    'products/videolar/clip.mp4',
    'products/videolar/clip-t.mp4',
    'products/videolar/clip-m.mp4',
    'products/videolar/clip-poster.webp',
    'products/videolar/clip-poster.jpg',
    'products/videolar/clip-poster.png'
  ]);
  assert.ok(dbStatements.some((s) => s.sql.includes('DELETE FROM media_assets')));
});

test('Security hardening: Origin CSRF check, HTTPS enforcement, rate limit, and logout session revocation', async () => {
  const secret = 'test-hmac-secret-nmg-2026';
  const sessions = new Map();
  const rates = new Map();
  const audits = [];
  const fakeDb = {
    prepare(sql) {
      return {
        bind(...args) {
          return {
            first: async () => {
              if (sql.includes('FROM admin_sessions')) return sessions.get(args[0]) ? { sid: args[0] } : null;
              if (sql.includes('INSERT INTO login_rate_limits')) return applyLoginRateUpsert(rates, args);
              if (sql.includes('FROM login_rate_limits')) return rates.get(args[0]) || null;
              return null;
            },
            run: async () => {
              if (sql.includes('INSERT INTO admin_sessions')) sessions.set(args[0], { sid: args[0], expires_at: args[1] });
              if (sql.includes('DELETE FROM admin_sessions WHERE sid =')) sessions.delete(args[0]);
              if (sql.includes('INSERT INTO login_rate_limits')) rates.set(args[0], { ip_hash: args[0], attempts: args[1], first_attempt_at: args[2], locked_until: args[3] });
              if (sql.includes('DELETE FROM login_rate_limits')) rates.delete(args[0]);
              if (sql.includes('INSERT INTO admin_audit_logs')) audits.push({ action: args[0] });
              return { success: true };
            }
          };
        },
        all: async () => ({ results: [] })
      };
    }
  };
  const env = { ADMIN_PASSWORD: 'correct-password-123', SESSION_SECRET: secret, DB: fakeDb };

  // Plaintext remote HTTP login is rejected
  const httpRes = await loginPost({
    request: new Request('http://sondaj.11hopem.com/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: 'http://sondaj.11hopem.com' },
      body: JSON.stringify({ password: 'correct-password-123' })
    }),
    env
  });
  assert.equal(httpRes.status, 403);

  // Successful login creates revocable sid
  const okLogin = await loginPost({
    request: new Request('https://sondaj.11hopem.com/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: 'https://sondaj.11hopem.com', 'CF-Connecting-IP': '1.2.3.4' },
      body: JSON.stringify({ password: 'correct-password-123' })
    }),
    env
  });
  assert.equal(okLogin.status, 200);
  const cookieHeader = (okLogin.headers.get('Set-Cookie') || '').split(';')[0];
  assert.equal(sessions.size, 1);

  // Sibling-subdomain CSRF origin rejected with 403
  const csrfRes = await siteConfigPost({
    request: new Request('https://sondaj.11hopem.com/api/admin/site-config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: 'https://evil.11hopem.com', Cookie: cookieHeader },
      body: JSON.stringify({ texts: {} })
    }),
    env
  });
  assert.equal(csrfRes.status, 403);

  // Logout revokes session so replayed cookie fails with 401
  const outRes = await logoutPost({
    request: new Request('https://sondaj.11hopem.com/api/admin/logout', {
      method: 'POST',
      headers: { Origin: 'https://sondaj.11hopem.com', Cookie: cookieHeader }
    }),
    env
  });
  assert.equal(outRes.status, 200);
  assert.equal(sessions.size, 0);

  const replayRes = await siteConfigPost({
    request: new Request('https://sondaj.11hopem.com/api/admin/site-config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: 'https://sondaj.11hopem.com', Cookie: cookieHeader },
      body: JSON.stringify({ texts: {} })
    }),
    env
  });
  assert.equal(replayRes.status, 401);

  // Brute force triggers 429 lockout after 5 bad attempts
  for (let i = 0; i < 4; i += 1) {
    const r = await loginPost({
      request: new Request('https://sondaj.11hopem.com/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Origin: 'https://sondaj.11hopem.com', 'CF-Connecting-IP': '9.9.9.9' },
        body: JSON.stringify({ password: 'bad' })
      }),
      env
    });
    assert.equal(r.status, 401);
  }
  const locked = await loginPost({
    request: new Request('https://sondaj.11hopem.com/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: 'https://sondaj.11hopem.com', 'CF-Connecting-IP': '9.9.9.9' },
      body: JSON.stringify({ password: 'bad' })
    }),
    env
  });
  assert.equal(locked.status, 429);
  assert.ok(Number(locked.headers.get('Retry-After')) > 0);
  assert.ok(audits.length >= 1);
});

test('Correctness & XSS fixes: RFQ flow, product EN/related preservation, duplicate ID, category guard, media 409, sort order, URL/HTML sanitization', async () => {
  const secret = 'test-hmac-secret-nmg-2026';
  const token = await signSessionToken({ role: 'admin', sid: 'test-sid' }, secret);

  // 1. Malformed percent encoding in media proxy returns 400 instead of 500
  const badMedia = await mediaGet({
    params: { key: ['products', 'x', '100%.webp'] },
    env: { MEDIA_BUCKET: { get: async () => null } }
  });
  assert.equal(badMedia.status, 400);

  // 2. Custom section CTA and text override XSS sanitization
  const sec = sanitizeCustomSection({
    title: { tr: 'Test' },
    img: 'https://a.example/x.webp" onerror="alert(1)',
    ctaUrl: '//phishing.example'
  });
  assert.equal(sec.img, '');
  assert.equal(sec.ctaUrl, '');
  const secBackslash = sanitizeCustomSection({ title: { tr: 'T' }, ctaUrl: '/\\evil.example' });
  assert.equal(secBackslash.ctaUrl, '');

  const sanitizedTexts = normalizeTextOverrides({
    'kvkk.p3': {
      tr: '<img src=x onerror=alert(1)><b>Güvenli</b> <a href="javascript:alert(1)">bad</a> <a href="mailto:info@nmgsondaj.com.tr">mail</a> <script'
    }
  });
  assert.equal(sanitizedTexts['kvkk.p3'].tr.includes('<img'), false);
  assert.equal(sanitizedTexts['kvkk.p3'].tr.includes('<script'), false);
  assert.equal(sanitizedTexts['kvkk.p3'].tr.includes('javascript:'), false);
  assert.match(sanitizedTexts['kvkk.p3'].tr, /<b>Güvenli<\/b>/);
  assert.match(sanitizedTexts['kvkk.p3'].tr, /href="mailto:info@nmgsondaj\.com\.tr"/);

  // Oversized login payload rejected (413), SQL LIKE wildcard media key rejected (400)
  const bigLogin = await loginPost({
    request: new Request('https://sondaj.11hopem.com/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: 'https://sondaj.11hopem.com' },
      body: JSON.stringify({ password: 'x'.repeat(5000) })
    }),
    env: { ADMIN_PASSWORD: 'correct-password-123', SESSION_SECRET: secret, DB: rateLimitDb() }
  });
  assert.equal(bigLogin.status, 413);

  const wildcardMedia = await mediaDelete({
    request: new Request('https://sondaj.11hopem.com/api/admin/media?key=products%2F%25', {
      method: 'DELETE',
      headers: { Origin: 'https://sondaj.11hopem.com', Cookie: `nmg_admin=${encodeURIComponent(token)}` }
    }),
    env: { ADMIN_PASSWORD: 'correct-password-123', SESSION_SECRET: secret, DB: withAdminSession({ prepare: () => ({}) }), MEDIA_BUCKET: { delete: async () => {} } }
  });
  assert.equal(wildcardMedia.status, 400);

  // 3. Sort order preservation for multiple new products (-10 before 0)
  const mergedOrder = mergeCatalogWithOverrides(
    { cats: [{ id: 'tricone', name: { tr: 'T' }, count: 0 }], products: [] },
    [
      { id: 'p-zero', cat: 'tricone', name_tr: 'Zero', sort_order: 0, is_deleted: 0 },
      { id: 'p-neg', cat: 'tricone', name_tr: 'Neg', sort_order: -10, is_deleted: 0 }
    ]
  );
  assert.deepEqual(mergedOrder.products.map((p) => p.id), ['p-neg', 'p-zero']);

  // 4. Category delete guard (409 when products exist), media 409 guard, duplicate create 409, base hard-delete 400, related preservation, RFQ D1 persistence
  const rfqRows = [];
  const nonceSet = new Set();
  const rates = new Map();
  const baseCatalog = {
    cats: [{ id: 'tricone', name: { tr: 'Tricone' }, cols: [], count: 1 }],
    products: [{ id: 'base-1', cat: 'tricone', name: { tr: 'Base 1', en: 'Base 1 EN' }, imgs: [], related: ['other-1'] }]
  };
  let savedRelatedJson = '';
  const fakeDb = {
    prepare(sql) {
      return {
        bind(...args) {
          return {
            first: async () => {
              if (sql.includes('FROM catalog_products WHERE id = ?')) return { id: 'base-1', related_json: '["other-1"]' };
              if (sql.includes('INSERT INTO login_rate_limits')) return applyLoginRateUpsert(rates, args);
              return null;
            },
            all: async () => {
              if (sql.includes('FROM catalog_categories WHERE img = ?')) return { results: [{ id: 'tricone', name_tr: 'Tricone' }] };
              return { results: [] };
            },
            run: async () => {
              if (sql.includes('INSERT INTO catalog_products')) savedRelatedJson = args[11];
              if (sql.includes('UPDATE catalog_products SET is_deleted = 0')) return { meta: { changes: 0 } };
              if (sql.includes('INSERT OR IGNORE INTO login_rate_limits')) {
                const fresh = !nonceSet.has(args[0]);
                nonceSet.add(args[0]);
                return { meta: { changes: fresh ? 1 : 0 } };
              }
              if (sql.includes('INSERT INTO rfq_requests')) {
                rfqRows.push({ id: rfqRows.length + 1, rfq_code: args[0], full_name: args[1], email: args[3], status: 'PENDING_ENGINEERING_REVIEW' });
              }
              if (sql.includes('UPDATE rfq_requests SET status = ?')) {
                const hit = rfqRows.find((r) => r.id === args[1]);
                if (hit) hit.status = args[0];
                return { meta: { changes: hit ? 1 : 0 } };
              }
              if (sql.includes('DELETE FROM rfq_requests')) {
                const idx = rfqRows.findIndex((r) => r.id === args[0]);
                if (idx >= 0) rfqRows.splice(idx, 1);
              }
              return { success: true, meta: { changes: 1 } };
            }
          };
        },
        all: async () => {
          if (sql.includes('FROM catalog_categories')) {
            return { results: [{ id: 'custom-cat', name_tr: 'Custom Cat', cols_json: '[]', featured_ids_json: '[]', sort_order: 100, is_hidden: 0 }] };
          }
          if (sql.includes('FROM catalog_products')) {
            return { results: [{ id: 'cust-prod', cat: 'custom-cat', name_tr: 'Custom Prod', is_deleted: 0, sort_order: 0 }] };
          }
          if (sql.includes('FROM rfq_requests')) return { results: rfqRows };
          return { results: [] };
        }
      };
    }
  };
  const env = {
    ADMIN_PASSWORD: 'correct-password-123',
    SESSION_SECRET: secret,
    DB: withAdminSession(fakeDb),
    MEDIA_BUCKET: { delete: async () => { throw new Error('Should not delete'); } },
    ASSETS: { fetch: async () => new Response(JSON.stringify(baseCatalog), { status: 200 }) }
  };

  // Create duplicate ID rejected with 409
  const dupRes = await productsPost({
    request: new Request('https://sondaj.11hopem.com/api/admin/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: 'https://sondaj.11hopem.com', Cookie: `nmg_admin=${encodeURIComponent(token)}` },
      body: JSON.stringify({ isNew: true, id: 'base-1', cat: 'tricone', nameTr: 'Override' })
    }),
    env
  });
  assert.equal(dupRes.status, 409);

  // Saving existing base product without related preserves stored related_json
  const updRes = await productsPost({
    request: new Request('https://sondaj.11hopem.com/api/admin/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: 'https://sondaj.11hopem.com', Cookie: `nmg_admin=${encodeURIComponent(token)}` },
      body: JSON.stringify({ isNew: false, id: 'base-1', cat: 'tricone', nameTr: 'Base 1 Updated' })
    }),
    env
  });
  assert.equal(updRes.status, 200);
  assert.equal(savedRelatedJson, '["other-1"]');

  // Hard delete on base product returns 400
  const hardBase = await productsDelete({
    request: new Request('https://sondaj.11hopem.com/api/admin/products?id=base-1&hard=1', {
      method: 'DELETE',
      headers: { Origin: 'https://sondaj.11hopem.com', Cookie: `nmg_admin=${encodeURIComponent(token)}` }
    }),
    env
  });
  assert.equal(hardBase.status, 400);

  // Restore missing row returns 404
  const restoreMiss = await productsPost({
    request: new Request('https://sondaj.11hopem.com/api/admin/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: 'https://sondaj.11hopem.com', Cookie: `nmg_admin=${encodeURIComponent(token)}` },
      body: JSON.stringify({ action: 'restore', id: 'nonexistent-id' })
    }),
    env
  });
  assert.equal(restoreMiss.status, 404);

  // Hard deleting custom category with existing products returns 409
  const catDel = await categoriesDelete({
    request: new Request('https://sondaj.11hopem.com/api/admin/categories?id=custom-cat&hard=1', {
      method: 'DELETE',
      headers: { Origin: 'https://sondaj.11hopem.com', Cookie: `nmg_admin=${encodeURIComponent(token)}` }
    }),
    env
  });
  assert.equal(catDel.status, 409);

  // Media delete in use by category returns 409
  const mediaBusy = await mediaDelete({
    request: new Request('https://sondaj.11hopem.com/api/admin/media?key=products%2Fcat%2Fcover.webp', {
      method: 'DELETE',
      headers: { Origin: 'https://sondaj.11hopem.com', Cookie: `nmg_admin=${encodeURIComponent(token)}` }
    }),
    env
  });
  assert.equal(mediaBusy.status, 409);

  // End-to-end RFQ challenge -> submit -> admin list -> status update -> delete
  const chRes = await rfqGet({ env });
  const chData = await chRes.json();
  assert.equal(chData.ok, true);
  assert.equal(chData.challenge.expectedAnswer, undefined);
  const [aStr, , bStr] = chData.challenge.questionText.split(' ');
  const sum = String(Number(aStr) + Number(bStr));

  const badRfq = await rfqPost({
    request: new Request('https://sondaj.11hopem.com/api/rfq', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: 'https://sondaj.11hopem.com' },
      body: JSON.stringify({ full_name: 'Ayşe Yılmaz', email: 'ayse@example.com', phone: '05321112233', kvkk_consent: true, challengeToken: chData.challenge.token, captchaAnswer: '9999' })
    }),
    env
  });
  assert.equal(badRfq.status, 400);

  const okRfq = await rfqPost({
    request: new Request('https://sondaj.11hopem.com/api/rfq', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: 'https://sondaj.11hopem.com' },
      body: JSON.stringify({ full_name: 'Ayşe Yılmaz', company_name: 'Kaya Ltd', email: 'ayse@example.com', phone: '05321112233', kvkk_consent: true, challengeToken: chData.challenge.token, captchaAnswer: sum })
    }),
    env
  });
  assert.equal(okRfq.status, 201);
  const rfqCreated = await okRfq.json();
  assert.match(rfqCreated.rfq_code, /^NMG-RFQ-\d{4}-[0-9A-F]{6}$/);
  assert.equal(rfqRows.length, 1);

  const listRes = await adminRfqGet({
    request: new Request('https://sondaj.11hopem.com/api/admin/rfq', {
      headers: { Cookie: `nmg_admin=${encodeURIComponent(token)}` }
    }),
    env
  });
  assert.equal((await listRes.json()).rfqs.length, 1);

  const statRes = await adminRfqPost({
    request: new Request('https://sondaj.11hopem.com/api/admin/rfq', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: 'https://sondaj.11hopem.com', Cookie: `nmg_admin=${encodeURIComponent(token)}` },
      body: JSON.stringify({ id: 1, status: 'QUOTED' })
    }),
    env
  });
  assert.equal(statRes.status, 200);
  assert.equal(rfqRows[0].status, 'QUOTED');

  const delRfq = await adminRfqDelete({
    request: new Request('https://sondaj.11hopem.com/api/admin/rfq?id=1', {
      method: 'DELETE',
      headers: { Origin: 'https://sondaj.11hopem.com', Cookie: `nmg_admin=${encodeURIComponent(token)}` }
    }),
    env
  });
  assert.equal(delRfq.status, 200);
  assert.equal(rfqRows.length, 0);
});

test('Per-category custom product display order persists, serves via /api/catalog, and resets cleanly', async () => {
  const secret = 'test-hmac-secret-nmg-2026';
  const token = await signSessionToken({ role: 'admin', sid: 'test-sid' }, secret);
  const fakeCatalog = {
    cats: [{ id: 'dth-bit', name: { tr: 'DTH bitler' }, cols: [], count: 3 }],
    products: [
      { id: 'bit-large', cat: 'dth-bit', name: { tr: '203 mm bit' }, cols: { mm: '203' }, imgs: [] },
      { id: 'bit-small', cat: 'dth-bit', name: { tr: '76 mm bit' }, cols: { mm: '76' }, imgs: [] },
      { id: 'bit-mid', cat: 'dth-bit', name: { tr: '115 mm bit' }, cols: { mm: '115' }, imgs: [] }
    ]
  };
  const settings = new Map();
  const categories = new Map([
    ['dth-bit', { id: 'dth-bit', name_tr: 'DTH bitler', featured_ids_json: '["bit-large"]', cols_json: '[]', sort_order: 0, is_hidden: 0 }]
  ]);

  const fakeDb = {
    prepare(sql) {
      return {
        bind(...args) {
          return {
            first: async () => {
              if (sql.includes('FROM site_settings WHERE key = ?')) {
                return settings.get(args[0]) || null;
              }
              return null;
            },
            run: async () => {
              if (sql.includes('INSERT INTO site_settings')) {
                settings.set(args[0], { key: args[0], value_json: args[1], updated_at: args[2] });
              }
              return { success: true };
            }
          };
        },
        all: async () => {
          if (sql.includes('catalog_categories')) return { results: [...categories.values()] };
          if (sql.includes('site_settings')) return { results: [...settings.values()] };
          return { results: [] };
        }
      };
    }
  };
  const env = {
    ADMIN_PASSWORD: 'correct-password-123',
    SESSION_SECRET: secret,
    DB: withAdminSession(fakeDb),
    ASSETS: { fetch: async () => new Response(JSON.stringify(fakeCatalog), { status: 200 }) }
  };

  // Direct merge helper preserves customer order regardless of featured badge, while retaining _featuredRank
  const directMerged = mergeCatalogWithOverrides(fakeCatalog, [], [...categories.values()], {
    includeHidden: true,
    productOrderByCat: { 'dth-bit': ['bit-small', 'bit-mid'] }
  });
  assert.deepEqual(directMerged.products.map((p) => p.id), ['bit-small', 'bit-mid', 'bit-large']);
  assert.equal(directMerged.products.find((p) => p.id === 'bit-large')._featured, true);
  assert.equal(directMerged.cats[0].hasCustomOrder, true);

  // Admin API reorder_products ignores bogus/foreign IDs and appends missing category items
  const saveRes = await categoriesPost({
    request: new Request('https://sondaj.11hopem.com/api/admin/categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: 'https://sondaj.11hopem.com', Cookie: `nmg_admin=${encodeURIComponent(token)}` },
      body: JSON.stringify({ action: 'reorder_products', catId: 'dth-bit', order: ['bit-small', 'foreign-id', 'bit-mid'] })
    }),
    env,
    waitUntil: () => {}
  });
  assert.equal(saveRes.status, 200);
  const saved = await saveRes.json();
  assert.deepEqual(saved.order, ['bit-small', 'bit-mid', 'bit-large']);
  assert.equal(settings.has(PRODUCT_ORDER_KEY), true);

  // Public /api/catalog returns sorted order
  const pubRes = await publicCatalogGet({ request: new Request('https://sondaj.11hopem.com/api/catalog'), env });
  const pubData = await pubRes.json();
  assert.deepEqual(pubData.products.map((p) => p.id), ['bit-small', 'bit-mid', 'bit-large']);

  // Reset returns category to default featured-first order
  const resetRes = await categoriesPost({
    request: new Request('https://sondaj.11hopem.com/api/admin/categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: 'https://sondaj.11hopem.com', Cookie: `nmg_admin=${encodeURIComponent(token)}` },
      body: JSON.stringify({ action: 'reset_product_order', catId: 'dth-bit' })
    }),
    env,
    waitUntil: () => {}
  });
  assert.equal(resetRes.status, 200);
  const afterReset = await (await publicCatalogGet({ request: new Request('https://sondaj.11hopem.com/api/catalog'), env })).json();
  assert.deepEqual(afterReset.products.map((p) => p.id), ['bit-large', 'bit-small', 'bit-mid']);

  const adminHtml = fs.readFileSync(path.join(ROOT_DIR, 'public/yonetim/index.html'), 'utf8');
  for (const id of ['adm-prod-sort-btn', 'adm-order-editor', 'adm-ord-size-asc', 'adm-ord-size-desc', 'adm-ord-save']) {
    assert.equal(adminHtml.includes(`id="${id}"`), true, `missing ${id}`);
  }
});

test('requireAdmin rejects signed tokens that are not live admin sessions', async () => {
  const secret = 'test-hmac-secret-nmg-2026';
  const env = { ADMIN_PASSWORD: 'correct-password-123', SESSION_SECRET: secret, DB: withAdminSession({ prepare: () => ({}) }) };
  const call = async (payload) => {
    const token = await signSessionToken(payload, secret);
    const request = new Request('https://sondaj.11hopem.com/api/admin/products', { headers: { Cookie: `nmg_admin=${token}` } });
    const res = await requireAdmin({ request, env });
    return res.ok ? 200 : res.response.status;
  };
  assert.equal(await call({ purpose: 'rfq_captcha', nonce: 'n', ansHash: 'h' }), 401);
  assert.equal(await call({ role: 'admin' }), 401);
  assert.equal(await call({ role: 'admin', sid: 'revoked-sid' }), 401);
  assert.equal(await call({ role: 'admin', sid: 'test-sid' }), 200);
  const noDb = { ...env, DB: undefined };
  const token = await signSessionToken({ role: 'admin', sid: 'test-sid' }, secret);
  const res = await requireAdmin({ request: new Request('https://sondaj.11hopem.com/x', { headers: { Cookie: `nmg_admin=${token}` } }), env: noDb });
  assert.equal(res.response.status, 503);
});

test('RFQ security fails closed without a secret and RFQ challenge tokens never work as admin cookies', async () => {
  const secret = 'test-hmac-secret-nmg-2026';
  const origin = 'https://sondaj.11hopem.com';
  assert.equal((await rfqGet({ env: {} })).status, 503);
  const noSecretPost = await rfqPost({
    request: new Request(`${origin}/api/rfq`, { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: origin }, body: '{}' }),
    env: { DB: withAdminSession(rateLimitDb()) }
  });
  assert.equal(noSecretPost.status, 503);

  const chData = await (await rfqGet({ env: { SESSION_SECRET: secret } })).json();
  const rfqToken = chData.challenge.token;
  assert.notEqual(await verifySessionToken(rfqToken, `${secret}:rfq-challenge`), null);
  assert.equal(await verifySessionToken(rfqToken, secret), null);
  const adminRes = await adminRfqGet({
    request: new Request(`${origin}/api/admin/rfq`, { headers: { Cookie: `nmg_admin=${encodeURIComponent(rfqToken)}` } }),
    env: { ADMIN_PASSWORD: 'correct-password-123', SESSION_SECRET: secret, DB: withAdminSession(rateLimitDb()) }
  });
  assert.equal(adminRes.status, 401);
});

test('RFQ challenge nonce is single-use: a replayed submission is rejected', async () => {
  const secret = 'test-hmac-secret-nmg-2026';
  const rfqRows = [];
  const rates = new Map();
  const nonces = new Set();
  const db = {
    prepare: (sql) => ({
      bind: (...args) => ({
        first: async () => (sql.includes('INSERT INTO login_rate_limits') ? applyLoginRateUpsert(rates, args) : null),
        run: async () => {
          if (sql.includes('INSERT OR IGNORE INTO login_rate_limits')) {
            const fresh = !nonces.has(args[0]);
            nonces.add(args[0]);
            return { meta: { changes: fresh ? 1 : 0 } };
          }
          if (sql.includes('INSERT INTO rfq_requests')) rfqRows.push({ rfq_code: args[0] });
          return { success: true, meta: { changes: 1 } };
        }
      }),
      all: async () => ({ results: [] }),
      run: async () => ({ success: true, meta: { changes: 1 } })
    })
  };
  const env = { SESSION_SECRET: secret, DB: db };
  const ch = await (await rfqGet({ env })).json();
  const [a, , b] = ch.challenge.questionText.split(' ');
  const body = JSON.stringify({
    full_name: 'Ayşe Yılmaz',
    email: 'ayse@example.com',
    phone: '05321112233',
    kvkk_consent: true,
    challengeToken: ch.challenge.token,
    captchaAnswer: String(Number(a) + Number(b))
  });
  const post = () => rfqPost({
    request: new Request('https://sondaj.11hopem.com/api/rfq', { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'https://sondaj.11hopem.com' }, body }),
    env
  });
  assert.equal((await post()).status, 201);
  assert.equal((await post()).status, 400);
  assert.equal(rfqRows.length, 1);
});

test('RFQ rejects bodies over the cap with 413 and readBodyCapped enforces the streamed limit', async () => {
  const url = 'https://sondaj.11hopem.com/api/rfq';
  const res = await rfqPost({
    request: new Request(url, { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'https://sondaj.11hopem.com' }, body: JSON.stringify({ project_notes: 'x'.repeat(20 * 1024) }) }),
    env: { SESSION_SECRET: 'test-hmac-secret-nmg-2026', DB: withAdminSession(rateLimitDb()) }
  });
  assert.equal(res.status, 413);
  assert.equal(await readBodyCapped(new Request(url, { method: 'POST', body: 'x'.repeat(2048) }), 1024), null);
  assert.equal(await readBodyCapped(new Request(url, { method: 'POST', body: '{"a":1}' }), 1024), '{"a":1}');
});

test('Product image captions stay aligned with their photos after filtering and de-duplication', async () => {
  const secret = 'test-hmac-secret-nmg-2026';
  const token = await signSessionToken({ role: 'admin', sid: 'test-sid' }, secret);
  const baseCatalog = { cats: [{ id: 'tricone', name: { tr: 'Tricone' }, cols: [], count: 0 }], products: [] };
  let saved = null;
  const db = {
    prepare: () => ({
      bind: (...args) => ({
        first: async () => null,
        run: async () => {
          if (args.length > 10) saved = args;
          return { success: true, meta: { changes: 1 } };
        }
      }),
      all: async () => ({ results: [] })
    })
  };
  const res = await productsPost({
    request: new Request('https://sondaj.11hopem.com/api/admin/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: 'https://sondaj.11hopem.com', Cookie: `nmg_admin=${encodeURIComponent(token)}` },
      body: JSON.stringify({
        cat: 'tricone',
        nameTr: 'Captioned',
        imgs: ['/assets/a.webp', 'javascript:alert(1)', '/assets/a.webp', '/assets/b.webp'],
        caps: ['A', 'SKIPPED', 'A-dup', { tr: 'B', en: 'B EN' }]
      })
    }),
    env: {
      ADMIN_PASSWORD: 'correct-password-123',
      SESSION_SECRET: secret,
      DB: withAdminSession(db),
      ASSETS: { fetch: async () => new Response(JSON.stringify(baseCatalog), { status: 200 }) }
    }
  });
  assert.equal(res.status, 200);
  assert.deepEqual(JSON.parse(saved[9]), ['/assets/a.webp', '/assets/b.webp']);
  assert.deepEqual(JSON.parse(saved[10]), [{ tr: 'A', en: 'A' }, { tr: 'B', en: 'B EN' }]);
});

test('Hard delete of a missing custom product returns 404 and login fails closed without a DB binding', async () => {
  const secret = 'test-hmac-secret-nmg-2026';
  const token = await signSessionToken({ role: 'admin', sid: 'test-sid' }, secret);
  const db = {
    prepare: () => ({
      bind: () => ({
        first: async () => null,
        run: async () => ({ success: true, meta: { changes: 0 } })
      }),
      all: async () => ({ results: [] })
    })
  };
  const delRes = await productsDelete({
    request: new Request('https://sondaj.11hopem.com/api/admin/products?id=ghost&hard=1', {
      method: 'DELETE',
      headers: { Origin: 'https://sondaj.11hopem.com', Cookie: `nmg_admin=${encodeURIComponent(token)}` }
    }),
    env: {
      ADMIN_PASSWORD: 'correct-password-123',
      SESSION_SECRET: secret,
      DB: withAdminSession(db),
      ASSETS: { fetch: async () => new Response(JSON.stringify({ cats: [], products: [] }), { status: 200 }) }
    }
  });
  assert.equal(delRes.status, 404);

  const noDbLogin = await loginPost({
    request: new Request('https://sondaj.11hopem.com/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: 'https://sondaj.11hopem.com' },
      body: JSON.stringify({ password: 'correct-password-123' })
    }),
    env: { ADMIN_PASSWORD: 'correct-password-123', SESSION_SECRET: secret }
  });
  assert.equal(noDbLogin.status, 503);
});

test('Public site-config is cacheable for every success response while admin responses stay no-store', async () => {
  const cacheFor = async (env) => (await publicSiteConfigGet({ env })).headers.get('Cache-Control');
  assert.equal(await cacheFor({}), 'public, max-age=60');
  const dbOk = { prepare: () => ({ all: async () => ({ results: [] }) }) };
  assert.equal(await cacheFor({ DB: dbOk }), 'public, max-age=60');
  const dbDown = { prepare: () => { throw new Error('d1 down'); } };
  assert.equal(await cacheFor({ DB: dbDown }), 'no-store');
});

test('Login counts only failed passwords: a correct password passes before the fifth failure, and the fifth failure locks', async () => {
  const secret = 'test-hmac-secret-nmg-2026';
  const env = { ADMIN_PASSWORD: 'correct-password-123', SESSION_SECRET: secret, DB: rateLimitDb() };
  const attempt = (password) => loginPost({
    request: new Request('https://sondaj.11hopem.com/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: 'https://sondaj.11hopem.com' },
      body: JSON.stringify({ password })
    }),
    env
  });
  for (let i = 0; i < 4; i += 1) assert.equal((await attempt('wrong')).status, 401);
  assert.equal((await attempt('correct-password-123')).status, 200);
  for (let i = 0; i < 4; i += 1) assert.equal((await attempt('wrong')).status, 401);
  assert.equal((await attempt('wrong')).status, 429);
  assert.equal((await attempt('correct-password-123')).status, 429);
});
