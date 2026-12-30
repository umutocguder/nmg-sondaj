/**
 * Created by 11Hopem
 * Copyright (c) 2026 11Hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

import { FACTORS, convert, parseIadc, createGuide } from '../public/guide.js';
import { TRICONE_PARTS } from '../public/tricone3d.data.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PUB = path.join(ROOT, 'public');
const read = (rel) => fs.readFileSync(path.join(PUB, rel), 'utf8');
const catalog = JSON.parse(read('data/catalog.json'));
const LANGS = ['tr', 'en'];
const isTri = (v) => v && typeof v === 'object' && LANGS.every((l) => typeof v[l] === 'string' && v[l].trim() !== '');
const fileFor = (url) => path.join(PUB, /\.(webp|png|svg)$/.test(url) ? url : `${url}.webp`);
const pngSize = (rel) => {
  const b = fs.readFileSync(path.join(PUB, rel));
  return [b.readUInt32BE(16), b.readUInt32BE(20)];
};

/* Catalog data */

test('catalog: product ids are unique and every product belongs to a known group', () => {
  const ids = catalog.products.map((p) => p.id);
  assert.equal(new Set(ids).size, ids.length);
  const cats = new Set(catalog.cats.map((c) => c.id));
  for (const p of catalog.products) assert.ok(cats.has(p.cat), `${p.id} has unknown group ${p.cat}`);
});

test('catalog: group counts match their products and every group has products', () => {
  for (const c of catalog.cats) {
    const n = catalog.products.filter((p) => p.cat === c.id).length;
    assert.equal(c.count, n, c.id);
    assert.ok(n > 0, c.id);
  }
  assert.ok(catalog.products.length >= 181, `only ${catalog.products.length} products`);
});

test('catalog: names, group texts and spec labels exist in Turkish and English', () => {
  for (const c of catalog.cats) {
    assert.ok(isTri(c.name), `group name ${c.id}`);
    assert.ok(isTri(c.intro), `group intro ${c.id}`);
    for (const col of c.cols) assert.ok(isTri(col.label), `column ${c.id}.${col.key}`);
  }
  for (const p of catalog.products) {
    assert.ok(isTri(p.name), `name ${p.id}`);
    for (const [label, value] of p.specs) {
      assert.ok(isTri(label), `spec label in ${p.id}`);
      assert.ok(typeof value === 'string' ? value.trim() : isTri(value), `spec value in ${p.id}`);
    }
    for (const t of p.text) assert.ok(isTri(t), `text in ${p.id}`);
  }
});

test('catalog: English texts carry no untranslated Turkish', () => {
  const trChars = /[çğıöşüÇĞİÖŞÜ]/;
  const allowed = /Ltd|Şti|Malzemeleri|İvedik|Pınarbaşı|Çanakkale/;
  const bad = [];
  const walk = (v, where) => {
    if (Array.isArray(v)) { v.forEach((x) => walk(x, where)); return; }
    if (!v || typeof v !== 'object') return;
    if (isTri(v)) {
      if (trChars.test(v.en) && !allowed.test(v.en)) bad.push(`${where} en: ${v.en.slice(0, 50)}`);
      return;
    }
    Object.values(v).forEach((x) => walk(x, where));
  };
  for (const p of catalog.products) walk(p, p.id);
  assert.deepEqual(bad, []);
});

test('catalog: every product shows the columns of its group', () => {
  for (const p of catalog.products) {
    const c = catalog.cats.find((x) => x.id === p.cat);
    for (const col of c.cols) assert.ok(col.key in p.cols, `${p.id} lacks column ${col.key}`);
  }
});

test('catalog: related products, shared lists and table rows are consistent', () => {
  const ids = new Set(catalog.products.map((p) => p.id));
  for (const p of catalog.products) {
    for (const r of p.related) assert.ok(ids.has(r), `${p.id} -> ${r}`);
    for (const l of p.lists) if (l.ref) assert.ok(catalog.shared[l.ref], `${p.id} list ${l.ref}`);
    for (const tb of p.tables) for (const row of tb.rows) assert.equal(row.length, tb.cols.length, `${p.id} table row width`);
    if (p.caps.length) assert.equal(p.caps.length, p.imgs.length, `${p.id} captions`);
  }
});

test('catalog: every product and group image exists, with a thumbnail for catalog photos', () => {
  const missing = [];
  const check = (src) => {
    if (!fs.existsSync(fileFor(src))) missing.push(src);
    if (src.startsWith('/assets/catalog/') && !fs.existsSync(path.join(PUB, `${src}-t.webp`))) missing.push(`${src}-t`);
  };
  for (const p of catalog.products) p.imgs.forEach(check);
  for (const c of catalog.cats) check(c.img);
  assert.deepEqual(missing, []);
});

test('catalog: the build script reproduces the published catalog exactly', () => {
  const out = path.join(os.tmpdir(), `nmg-catalog-${process.pid}.json`);
  const r = spawnSync('python3', [path.join(ROOT, 'scripts/catalog/build_catalog.py')], { env: { ...process.env, CATALOG_OUT: out }, encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  assert.equal(fs.readFileSync(out, 'utf8'), read('data/catalog.json'));
  fs.unlinkSync(out);
});

test('catalog: key handbook facts are present', () => {
  const p = (id) => catalog.products.find((x) => x.id === id);
  const spec = (id, label) => p(id).specs.find(([k]) => k.tr === label)?.[1];
  assert.equal(spec('dth-cekic-cs60', 'Dış çap'), '138 mm');
  assert.equal(spec('dth-cekic-cs60', 'Net ağırlık (bitsiz)'), undefined);
  assert.equal(spec('dth-bit-152-ace60', 'Çap'), '6″ (152 mm)');
  assert.equal(spec('dth-bit-152-ace60', 'Ağırlık'), undefined);
  assert.equal(spec('standart-cekic-ace40', 'Dış çap'), '98 mm');
  const dth50Parts = p('nmg-dth-50').tables.find((t) => t.title.tr === 'Parça listesi');
  assert.ok(dth50Parts && dth50Parts.cols.some((c) => c.tr === 'Ağırlık'));
  assert.ok(dth50Parts.rows.some((r) => String(r.at(-1)).includes('kg')));
  assert.equal(p('tsp-karot-biti').cols.size, 'WLP');
  assert.match(p('yuzeyi-elmas-dizili-karot-biti').cols.size, /HQ 40\/50 SPC/);
  const pipe = p('api-tij-5').tables[0];
  assert.equal(pipe.rows.at(-1).at(-1), 'EU');
  assert.equal(pipe.rows[0].at(-1), 'IEU');
});

test('catalog: all 55 shank-grouped DTH bits are present with expected studio photos', () => {
  const expected = {
    dhd340: [105, 110, 115, 127, 140, 145],
    dhd350: [127, 133, 140, 145, 152, 160, 165, 171, 178],
    dhd360: [152, 160, 165, 171, 178, 190, 203, 216, 220, 225],
    dhd380: [203, 216, 220, 225, 228, 240, 245, 254, 270, 280, 295, 305],
    sd10: [254, 270, 280, 295, 305, 311, 330, 340, 350, 375, 381, 393],
    sd12: [302, 311, 350, 375, 381, 445]
  };
  const studioPhotoCounts = {
    'dth-bit-220-dhd380': 18,
    'dth-bit-228-dhd380': 19,
    'dth-bit-254-dhd380': 19,
    'dth-bit-270-dhd380': 8,
    'dth-bit-280-dhd380': 11,
    'dth-bit-305-dhd380': 10,
    'dth-bit-280-sd10': 10,
    'dth-bit-330-sd10': 9,
    'dth-bit-340-sd10': 10,
    'dth-bit-393-sd10': 9
  };
  for (const [shank, sizes] of Object.entries(expected)) {
    for (const mm of sizes) {
      const id = `dth-bit-${mm}-${shank}`;
      const item = catalog.products.find((x) => x.id === id);
      assert.ok(item, `missing ${id}`);
      assert.equal(item.cat, 'dth-bit');
      assert.equal(item.cols.mm, String(mm));
      const want = studioPhotoCounts[id] || 0;
      assert.equal(item.imgs.length, want, `${id} expected ${want} photos`);
    }
  }
});

test('catalog: Dec 2026 Drive studio products exist with all 3 optimized WebP sizes', () => {
  const added = [
    'dth-hammer-gt-series',
    'dth-bit-3-5-hammer', 'dth-bit-4-dhd340-series', 'dth-bit-5-dhd350-series', 'dth-bit-6-dhd360-series',
    'tricone-3-743', 'tricone-3-743-atlas-copco', 'tricone-3-12-623', 'tricone-3-23-623', 'tricone-3-621-glinik', 'tricone-46-mm',
    'pdc-3-12-3-kanatli', 'pdc-3-34-3-kanatli', 'pdc-3-78-3-kanatli', 'pdc-4-34-3-kanatli', 'pdc-5-58-3-kanatli',
    'pdc-5-78-3-kanatli', 'pdc-6-12-3-kanatli', 'pdc-8-12-5-kanatli', 'pdc-9-78-6-kanatli', 'pdc-12-14-6-kanatli'
  ];
  for (const id of added) {
    const item = catalog.products.find((x) => x.id === id);
    assert.ok(item, `missing ${id}`);
    assert.ok(item.imgs.length >= 6, `${id} has only ${item.imgs.length} photos`);
    for (const src of item.imgs) {
      assert.ok(fs.existsSync(path.join(PUB, src)), `missing main ${src}`);
      assert.ok(fs.existsSync(path.join(PUB, src.replace(/\.webp$/, '-m.webp'))), `missing -m ${src}`);
      assert.ok(fs.existsSync(path.join(PUB, src.replace(/\.webp$/, '-t.webp'))), `missing -t ${src}`);
    }
  }
});

test('gallery: every handbook figure is listed once with an existing image, trilingual caption and valid product links', () => {
  const figs = catalog.figures;
  assert.ok(Array.isArray(figs) && figs.length >= 150, `only ${figs?.length} figures`);
  const imgs = figs.map((f) => f.img);
  assert.equal(new Set(imgs).size, imgs.length, 'duplicate gallery image');
  const ids = new Set(catalog.products.map((p) => p.id));
  const topics = new Set([...catalog.cats.map((c) => c.id), 'tech', 'company', 'stock']);
  const missing = [];
  for (const f of figs) {
    if (!fs.existsSync(fileFor(f.img))) missing.push(f.img);
    if (f.img.startsWith('/assets/catalog/') && !fs.existsSync(path.join(PUB, `${f.img}-t.webp`))) missing.push(`${f.img}-t`);
    assert.ok(isTri(f.cap), `caption ${f.img}`);
    assert.ok(topics.has(f.topic), `topic ${f.img}`);
    for (const r of f.products) assert.ok(ids.has(r), `${f.img} -> ${r}`);
  }
  assert.deepEqual(missing, []);
  // every product image on a product page is also in the gallery, so the gallery is the complete visual inventory
  const inGallery = new Set(imgs);
  const notListed = catalog.products.flatMap((p) => p.imgs).filter((s) => !inGallery.has(s) && !s.startsWith('/assets/products/'));
  assert.deepEqual([...new Set(notListed)], []);
});

test('catalog: spec values shown in every language carry no Turkish text', () => {
  const trChars = /[çğıöşüÇĞİÖŞÜ]/;
  const bad = catalog.products.flatMap((p) => p.specs.filter(([, v]) => typeof v === 'string' && trChars.test(v)).map(([, v]) => `${p.id}: ${v}`));
  assert.deepEqual(bad, []);
});

test('gallery: captions in English carry no untranslated Turkish', () => {
  const trChars = /[çğıöşüÇĞİÖŞÜ]/;
  const bad = catalog.figures.filter((f) => trChars.test(f.cap.en)).map((f) => `${f.img} en: ${f.cap.en}`);
  assert.deepEqual(bad, []);
});

/* Units and codes guide */

test('guide: converter factors agree with the handbook conversion tables', () => {
  const book = [
    ['pressure', 'psi', 'bar', 0.0689], ['pressure', 'psi', 'kgcm2', 0.0703], ['pressure', 'psi', 'atm', 0.068], ['pressure', 'bar', 'psi', 14.504],
    ['pressure', 'bar', 'kgcm2', 1.0197], ['pressure', 'bar', 'atm', 0.9869], ['pressure', 'atm', 'psi', 14.696], ['pressure', 'atm', 'bar', 1.0132], ['pressure', 'atm', 'kgcm2', 1.0332],
    ['flow', 'cfm', 'm3min', 0.0283], ['flow', 'cfm', 'ls', 0.4719], ['flow', 'm3min', 'cfm', 35.315], ['flow', 'm3min', 'ls', 16.667], ['flow', 'ls', 'cfm', 2.1189], ['flow', 'ls', 'm3min', 0.06],
    ['volume', 'cc', 'l', 0.001], ['volume', 'l', 'm3', 0.001],
    ['speed', 'mmin', 'ftmin', 3.2808], ['speed', 'mmin', 'ms', 0.0167], ['speed', 'ftmin', 'mmin', 0.3048], ['speed', 'ftmin', 'ms', 0.0051], ['speed', 'ms', 'mmin', 60], ['speed', 'ms', 'ftmin', 196.85],
    ['torque', 'lbft', 'kgm', 0.1383], ['torque', 'lbft', 'nm', 1.3558], ['torque', 'lbft', 'lbin', 12], ['torque', 'kgm', 'lbft', 7.233], ['torque', 'kgm', 'nm', 9.8067],
    ['torque', 'kgm', 'lbin', 86.796], ['torque', 'lbin', 'lbft', 0.0833], ['torque', 'lbin', 'kgm', 0.0115], ['torque', 'lbin', 'nm', 0.113],
    ['length', 'in', 'mm', 25.4]
  ];
  for (const [g, a, b, v] of book) {
    const got = convert(g, 1, a, b);
    assert.ok(Math.abs(got - v) / v < 0.006, `${g} 1 ${a} = ${got} ${b}, handbook ${v}`);
  }
  assert.equal(Object.keys(FACTORS).length, 6);
});

test('guide: the field calculators and the inch-to-mm input are rendered in every language', () => {
  for (const lang of LANGS) {
    const g = createGuide({ lang, t: (v) => (v && typeof v === 'object' ? v[lang] : v), esc: (x) => String(x), href: () => '#' });
    const html = g.view();
    for (const id of ['gd-calc', 'gd-air-cap', 'gd-pipe', 'gd-pump-d', 'gd-foam-w', 'gd-w-body', 'gd-in']) assert.match(html, new RegExp(`id="${id}"`), `${lang} ${id}`);
  }
});

test('guide: IADC codes decode digit by digit with the handbook letter suffixes', () => {
  assert.deepEqual(parseIadc('517X'), { series: 5, formation: 1, bearing: 7, letters: [{ key: 'X', known: true }] });
  assert.deepEqual(parseIadc('325'), { series: 3, formation: 2, bearing: 5, letters: [] });
  assert.deepEqual(parseIadc('637ggpd').letters, [{ key: 'GG', known: true }, { key: 'PD', known: true }]);
  assert.deepEqual(parseIadc('417Q').letters, [{ key: 'Q', known: false }]);
  for (const bad of ['', '9xx', '951', '058', '518', 'abc']) assert.equal(parseIadc(bad), null, bad);
});

/* Technical reference data */

test('tech: every handbook page 1-66 and the back cover is in the page index and its group file', () => {
  const idx = JSON.parse(read('data/tech/index.json'));
  const pages = [...Array.from({ length: 66 }, (_, i) => i + 1), 76];
  for (const n of pages) {
    const g = idx[String(n)];
    assert.ok(g, `page ${n} not indexed`);
    const group = JSON.parse(read(`data/tech/${g}.json`));
    assert.ok(group.pages.some((p) => p.page === n), `page ${n} missing in ${g}`);
  }
});

test('tech: no PDF page references or page-number links remain on the site', () => {
  for (const f of ['index.html', 'urunler/index.html', 'tech.js', 'handbook.js', 'catalog.js']) {
    const s = read(f);
    assert.doesNotMatch(s, /#page=/, f);
    assert.doesNotMatch(s, /PDF s\.|PDF p\./, f);
  }
});

/* Pages, links, translations */

const PAGES = ['index.html', 'urunler/index.html', 'marka-sunumu/index.html'];

test('pages: every local link, script, style and image resolves to a file', () => {
  const missing = [];
  for (const page of PAGES) {
    for (const [, url] of read(page).matchAll(/(?:src|href)="(\/[^"#?]*)/g)) {
      let rel = url.replace(/^\//, '');
      if (rel === '' || rel.endsWith('/')) rel += 'index.html';
      if (!fs.existsSync(path.join(PUB, rel))) missing.push(`${page}: ${url}`);
    }
  }
  assert.deepEqual(missing, []);
});

test('pages: every translated element has English text and no Russian language remains', () => {
  const dict = read('site.i18n.js');
  const missing = [];
  for (const page of ['index.html', 'urunler/index.html']) {
    const html = read(page);
    assert.equal(html.includes('lang=ru'), false, `${page} must not expose Russian switcher`);
    for (const [, key] of html.matchAll(/data-t(?:-html)?="([^"]+)"/g)) {
      if (dict.split(`'${key}':`).length - 1 < 2) missing.push(`${page}: ${key}`);
    }
  }
  assert.deepEqual(missing, []);
});

test('pages: both headers link the image gallery', () => {
  for (const page of ['index.html', 'urunler/index.html']) assert.match(read(page), /href="\/urunler\/\?galeri=1" data-t="nav.gallery"/, page);
});

test('pages: header holds the catalog button and the quote button on both pages', () => {
  for (const page of ['index.html', 'urunler/index.html']) {
    const html = read(page);
    assert.match(html, /class="top-prod"><a href="\/urunler\/"/, page);
    assert.match(html, /class="top-cta"/, page);
  }
  assert.doesNotMatch(read('index.html'), /id="urun-fotograflari"/);
});

/* Brand */

test('brand: the header logo is the original NMG mark (three navy tiles, serif letters)', () => {
  const svg = read('logo.svg');
  const view = svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/);
  assert.ok(view, 'viewBox');
  assert.equal((svg.match(/<rect /g) || []).length, 3);
  assert.equal((svg.match(/fill="#020D6F"/g) || []).length, 3);
  assert.match(svg, /<path fill="#fff" fill-rule="evenodd" d="M/);
  assert.doesNotMatch(svg, /stroke-width="4"/, 'the redrawn monoline letters must not come back');
  const ratio = Number(view[1]) / Number(view[2]);
  for (const page of ['index.html', 'urunler/index.html']) {
    const m = read(page).match(/<img src="\/logo\.svg" alt="NMG Sondaj" width="(\d+)" height="(\d+)"/);
    assert.ok(m, page);
    assert.ok(Math.abs(Number(m[1]) / Number(m[2]) - ratio) < 0.1, `${page} logo aspect`);
  }
});

test('brand: icons, social image and full logo exist with the expected sizes', () => {
  assert.deepEqual(pngSize('og-image.png'), [1200, 630]);
  assert.deepEqual(pngSize('apple-touch-icon.png'), [180, 180]);
  assert.ok(fs.statSync(path.join(PUB, 'favicon.ico')).size > 500);
  assert.match(read('favicon.svg'), /fill="#020D6F"/);
  assert.match(read('logo-full.svg'), /Sondaj Malzemeleri Sanayi İç ve Dış Ticaret Ltd\. Şti\./);
  assert.match(read('index.html'), /og:image" content="https:\/\/sondaj\.11hopem\.com\/og-image\.png"/);
});

test('brand: one company name and one navy everywhere', () => {
  for (const f of ['index.html', 'urunler/index.html', 'marka-sunumu/index.html', 'site.i18n.js', 'i18n.js']) {
    const s = read(f);
    assert.doesNotMatch(s, /San\. ve Tic\./, f);
    assert.doesNotMatch(s, /#1b2c6b/i, f);
  }
  assert.match(read('base.css'), /--accent: #020d6f;/);
  assert.match(read('index.html'), /NMG Sondaj Malzemeleri Sanayi İç ve Dış Ticaret Ltd\. Şti\./);
});

/* 3D viewers */

test('3d: tricone and DTH viewers are stacked vertically with default simulation and DTH X-Ray active', () => {
  const html = read('index.html');
  const triIdx = html.indexOf('id="tricone-3d"');
  const dthIdx = html.indexOf('id="dth-3d"');
  assert.ok(triIdx > 0 && dthIdx > triIdx, 'tricone-3d should appear above dth-3d');
  assert.match(html, /id="tricone3d-rotary"[^>]*aria-pressed="true"/);
  assert.match(html, /id="dth3d-xray"[^>]*aria-pressed="true"/);
  assert.match(html, /id="dth3d-impact"[^>]*aria-pressed="true"/);

  const dthJs = read('dth3d.js');
  assert.match(dthJs, /this\.xrayEnabled\s*=\s*true/);
  assert.match(dthJs, /this\.pistonRunning\s*=\s*true/);

  const triJs = read('tricone3d.js');
  assert.match(triJs, /this\.rotaryRunning\s*=\s*true/);

  // the viewers load only near their section, and the models are meshopt-compressed
  assert.match(html, /src="\/lazy3d\.js/);
  assert.doesNotMatch(html, /<script[^>]+(dth3d|tricone3d)\.js/);
  for (const js of [dthJs, triJs]) assert.match(js, /setMeshoptDecoder\(MeshoptDecoder\)/);
  for (const m of ['dth-hammer.glb', 'tricone-bit.glb']) assert.ok(fs.statSync(path.join(PUB, 'models', m)).size < 700 * 1024, `${m} too large`);
  assert.equal(TRICONE_PARTS.length, 4);
  assert.ok(fs.existsSync(path.join(PUB, 'models/tricone-bit.glb')));
  for (const part of TRICONE_PARTS) {
    assert.ok(isTri(part.name), `tricone part name ${part.id}`);
    assert.ok(isTri(part.material), `tricone part material ${part.id}`);
    assert.ok(isTri(part.role), `tricone part role ${part.id}`);
  }
});

/* Local server */

test('server: /urunler/ serves the catalog page and data files have the right type', async () => {
  const port = 3900 + (process.pid % 90);
  const child = spawn('node', [path.join(ROOT, 'scripts/serve.js')], { env: { ...process.env, PORT: String(port) }, stdio: ['ignore', 'pipe', 'pipe'] });
  try {
    await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('server did not start')), 8000);
      child.stdout.on('data', (d) => { if (String(d).includes('running')) { clearTimeout(timer); resolve(); } });
    });
    const page = await fetch(`http://localhost:${port}/urunler/?rehber=1`);
    assert.equal(page.status, 200);
    assert.match(await page.text(), /id="ct-root"/);
    const data = await fetch(`http://localhost:${port}/data/catalog.json`);
    assert.match(data.headers.get('content-type'), /application\/json/);
    const img = await fetch(`http://localhost:${port}/assets/catalog/td-hammers.webp`);
    assert.equal(img.headers.get('content-type'), 'image/webp');
    const missing = await fetch(`http://localhost:${port}/assets/does-not-exist.js`);
    assert.equal(missing.status, 404);
    const traversal = await fetch(`http://localhost:${port}/../scripts/serve.js`);
    assert.notEqual(traversal.status, 500);
    const travText = await traversal.text();
    assert.equal(travText.includes('MIME_TYPES'), false, 'dev server must never leak files outside public/');
  } finally {
    child.kill();
  }
});

test('js: every client module parses with valid ES syntax', () => {
  const files = ['site.i18n.js', 'site.js', 'i18n.js', 'catalog.js', 'handbook.js', 'guide.js', 'tech.js', 'recommend.js', 'dth3d.js', 'dth3d.data.js', 'tricone3d.js', 'tricone3d.data.js', 'site-cms.js', 'lazy3d.js', 'yonetim/admin.js', 'yonetim/cms-admin.js', 'yonetim/cms-fields.js'];
  for (const f of files) {
    const r = spawnSync('node', ['--check', path.join(PUB, f)], { encoding: 'utf8' });
    assert.equal(r.status, 0, `${f}: ${r.stderr}`);
  }
});

test('videos: homepage section and admin panel controls are present', () => {
  const home = read('index.html');
  assert.match(home, /id="videolar"/);
  assert.match(home, /id="vid-root"/);
  assert.match(home, /data-t="nav\.videos"/);
  const admin = read('yonetim/index.html');
  assert.match(admin, /id="adm-videos-panel"/);
  assert.match(admin, /id="adm-video-editor"/);
  assert.match(admin, /id="ed-vid-file"/);
});

test('videos: static video entries reference existing optimized assets under CF 25 MiB limit', () => {
  const list = JSON.parse(read('data/videos.json'));
  assert.ok(Array.isArray(list) && list.length > 0, 'videos.json must contain at least one video');
  const maxBytes = 25 * 1024 * 1024;
  const trChars = /[çğıöşüÇĞİÖŞÜ]/;
  for (const item of list) {
    assert.ok(item.id && item.url, `video ${item.id} requires id and url`);
    assert.ok(item.title?.tr && item.title?.en, `video ${item.id} requires bilingual title`);
    assert.ok(!trChars.test(item.title.en), `video ${item.id} English title contains Turkish characters`);
    assert.ok(!trChars.test(item.desc?.en || ''), `video ${item.id} English desc contains Turkish characters`);
    assert.ok(!trChars.test(item.tag?.en || ''), `video ${item.id} English tag contains Turkish characters`);
    if (String(item.url).startsWith('/')) {
      const videoPath = path.join(PUB, item.url.slice(1));
      assert.ok(fs.existsSync(videoPath), `missing video file ${item.url}`);
      const size = fs.statSync(videoPath).size;
      assert.ok(size > 0 && size < maxBytes, `video ${item.url} exceeds 25 MiB (${size} bytes)`);
    }
    if (String(item.poster || '').startsWith('/')) {
      const posterPath = path.join(PUB, item.poster.slice(1));
      assert.ok(fs.existsSync(posterPath), `missing poster file ${item.poster}`);
    }
  }
});

test('security & SEO & UX: zero third-party telemetry in public/, complete i18n errors, manifest/404, vendored three.js, hardened headers', () => {
  const walk = (dir) => {
    const out = [];
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) out.push(...walk(p));
      else if (/\.(html|js|css|json)$/i.test(e.name)) out.push(p);
    }
    return out;
  };
  for (const file of walk(PUB)) {
    const txt = fs.readFileSync(file, 'utf8');
    assert.equal(txt.includes('firestore.googleapis.com'), false, `${file} must not contain Firestore URL`);
  }

  // Every err.* key in TR exists in EN
  const i18nSrc = read('i18n.js');
  const trErrs = [...i18nSrc.matchAll(/'(err\.[^']+)':/g)].map((m) => m[1]);
  const enBlock = i18nSrc.slice(i18nSrc.indexOf('  en: {'));
  for (const k of new Set(trErrs)) {
    assert.equal(enBlock.includes(`'${k}':`), true, `Missing EN error translation for ${k}`);
  }

  // Manifest, 404, vendored Three.js, hardened CSP & security headers
  assert.ok(fs.existsSync(path.join(PUB, 'site.webmanifest')));
  assert.ok(fs.existsSync(path.join(PUB, '404.html')));
  assert.ok(fs.existsSync(path.join(PUB, 'vendor/three/build/three.module.min.js')));
  assert.ok(fs.existsSync(path.join(PUB, 'vendor/three/build/three.core.min.js')));
  assert.ok(fs.existsSync(path.join(PUB, 'vendor/three/LICENSE')));

  const indexHtml = read('index.html');
  assert.equal(indexHtml.includes('cdn.jsdelivr.net'), false);
  assert.match(indexHtml, /rel="manifest" href="\/site\.webmanifest"/);
  assert.match(indexHtml, /id="tricone3d-loading"[^>]*role="status"/);
  assert.match(indexHtml, /id="tricone3d-canvas"[^>]*role="img"/);
  assert.match(indexHtml, /id="tricone3d-view"[^>]*data-t="tricone3d\.faceView"/);
  assert.match(indexHtml, /id="rfqCaptchaAnswer"[^>]*aria-describedby="captchaQuestion"/);

  const headers = read('_headers');
  assert.match(headers, /Strict-Transport-Security:/);
  assert.match(headers, /Permissions-Policy:/);
  assert.match(headers, /Cross-Origin-Opener-Policy:/);
  assert.match(headers, /Cross-Origin-Resource-Policy:/);
  assert.equal(headers.includes("'unsafe-eval'"), false);
  assert.match(headers, /script-src[^;]*'wasm-unsafe-eval'/);
  assert.equal(/script-src[^;]*'unsafe-inline'/.test(headers), false);

  const guideSrc = read('guide.js');
  assert.equal(/[\u0400-\u04FF]/.test(guideSrc), false, 'guide.js must not contain leftover Cyrillic copy');

  const handbookSrc = read('handbook.js');
  assert.match(handbookSrc, /\/assets\/products\//);
  assert.match(handbookSrc, /loading="lazy"/);
});

const ALL_PAGES = ['index.html', 'urunler/index.html', '404.html', 'yonetim/index.html', 'marka-sunumu/index.html'];

test('every inline script is allowed by the CSP hash list', () => {
  const csp = read('_headers').match(/script-src[^;]*/)[0];
  for (const page of ALL_PAGES) {
    for (const [, attrs, body] of read(page).matchAll(/<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/g)) {
      if (attrs.includes('ld+json')) continue;
      const hash = `sha256-${createHash('sha256').update(body).digest('base64')}`;
      assert.ok(csp.includes(hash), `${page}: inline script ${hash} missing from CSP`);
    }
  }
});

test('every page is dark-only', () => {
  for (const page of ALL_PAGES) {
    const html = read(page);
    assert.match(html, /<html[^>]*data-mode="dark"/, page);
    assert.match(html, /<meta name="color-scheme" content="dark"/, page);
    assert.equal(html.includes("'acik'"), false, page);
  }
  assert.equal(read('theme.js').includes('acik'), false);
});

test('background video loads only through the desktop gate and header menu is wired', () => {
  for (const page of ['index.html', 'urunler/index.html']) {
    const tag = read(page).match(/<video id="siteBgVideo"[^>]*>/)[0];
    assert.match(tag, /preload="none"/, page);
    assert.equal(/\bautoplay\b/.test(tag), false, page);
    assert.equal(/\ssrc="/.test(tag), false, page);
    assert.match(read(page), /id="navToggle"[^>]*aria-controls="sections"/, page);
  }
  assert.match(read('theme.js'), /bgVideoAllowed\(\)/);
  assert.match(read('site-cms.js'), /bgVideoAllowed\(\)/);
  assert.match(read('theme.js'), /initNavToggle\(\)/);
});

test('Meta Pixel base code is installed inside <head> on public pages and permitted by CSP', () => {
  const pixelId = '1193174246977159';
  for (const page of ['index.html', 'urunler/index.html', 'marka-sunumu/index.html', '404.html']) {
    const html = read(page);
    const head = html.slice(0, html.indexOf('</head>'));
    assert.ok(head.includes(`fbq('init', '${pixelId}')`), `${page} missing Meta Pixel init in <head>`);
    assert.ok(head.includes("fbq('track', 'PageView')"), `${page} missing Meta Pixel PageView in <head>`);
    assert.ok(head.includes(`facebook.com/tr?id=${pixelId}&ev=PageView&noscript=1`), `${page} missing Meta Pixel noscript`);
  }
  assert.equal(read('yonetim/index.html').includes(pixelId), false, 'admin panel should not load Meta Pixel');
  const headers = read('_headers');
  assert.match(headers, /script-src[^;]*https:\/\/connect\.facebook\.net/);
  assert.match(headers, /connect-src[^;]*https:\/\/www\.facebook\.com/);
});
