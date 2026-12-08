/**
 * Created by 11Hopem
 * Copyright (c) 2026 11Hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

import { getLanguage } from './i18n.js?v=20261204c';
import { createGuide } from './guide.js?v=20261204h';
import { getEffectiveString } from './site.i18n.js?v=20261204c';
import { loadSiteConfig } from './site-cms.js?v=20261204g';

/* Homepage catalog section: product group tiles linking to the catalog page, featured products, friction welding line, stock photos and the PDF download. */

const PDF = '/katalog/nmg-el-kitabi-2014.pdf';
const IMG = '/assets/handbook/';
const lang = getLanguage();
const pick = (tr, en) => ({ tr, en })[lang] || tr;
const t = (v) => (v && typeof v === 'object' ? v[lang] || v.tr : v ?? '');

function getCopy() {
  return {
    title: getEffectiveString('hb.title', lang),
    lede: getEffectiveString('hb.lede', lang),
    guide: pick('Birim ve kod rehberi', 'Units and codes guide'),
    guideSub: pick('Birim çevirici, tablolar, kodlar', 'Converter, tables, codes'),
    gallery: pick('Görseller', 'Images'),
    gallerySub: pick('El kitabındaki tüm fotoğraf ve çizimler', 'Every photo and drawing in the handbook'),
    all: getEffectiveString('hb.all', lang),
    items: pick('ürün', 'products'),
    featuredTitle: pick('Öne çıkan ana ürünler', 'Featured primary products'),
    dlTitle: getEffectiveString('hb.dlTitle', lang),
    dlMeta: getEffectiveString('hb.dlMeta', lang),
    dlBtn: getEffectiveString('hb.dlBtn', lang),
    stockTitle: getEffectiveString('hb.stockTitle', lang),
    weldTitle: getEffectiveString('hb.weldTitle', lang),
    weldText: getEffectiveString('hb.weldText', lang)
  };
}

let COPY = getCopy();

const STOCK = [
  ['stock-01', 67, 'Depo genel görünüm', 'Warehouse overview'],
  ['stock-03', 68, 'Tij rafları', 'Drill pipe racks'],
  ['stock-04', 68, 'PDC bit stoku', 'PDC bit stock'],
  ['stock-02', 67, 'Tricone bitler ve ekipman', 'Tricone bits and equipment'],
  ['stock-10', 70, 'PDC bit stoku', 'PDC bit stock'],
  ['stock-11', 71, 'Depo rafları', 'Warehouse shelving'],
  ['stock-08', 69, 'Tij rafları', 'Drill pipe racks'],
  ['stock-14', 73, 'Depo rafları', 'Warehouse shelving'],
  ['stock-05', 69, 'Depo rafları ve ambalajlı ürünler', 'Shelving and packed products'],
  ['stock-06', 69, 'Çekiç sandıkları ve stok', 'Hammer crates and stock'],
  ['stock-07', 70, 'Augerler (1,5–3 m)', 'Augers (1.5–3 m)'],
  ['stock-09', 70, 'Depo rafları', 'Warehouse shelving'],
  ['stock-12', 72, 'PDC karot bitleri', 'PDC core bits'],
  ['stock-13', 73, 'TD ve ACE 40 DTH çekiçler', 'TD and ACE 40 DTH hammers'],
  ['stock-15', 74, 'Yedek parçalar ve bitler', 'Spare parts and bits'],
  ['stock-16', 74, 'Pompalar, tong anahtarları ve tricone bitler', 'Pumps, tong keys and tricone bits'],
  ['market-a', 5, 'NMG Sondaj Market', 'NMG Drilling Market'],
  ['market-b', 4, 'NMG Sondaj Market', 'NMG Drilling Market']
];

const PRODUCT_ASSET_V = '20261207';
const HOME_VARIANTS = new Set([
  'stock-01', 'stock-02', 'stock-03', 'stock-04', 'stock-05', 'stock-06', 'stock-07', 'stock-08',
  'stock-09', 'stock-10', 'stock-11', 'stock-12', 'stock-13', 'stock-14', 'stock-15', 'stock-16',
  'market-a', 'market-b', 'friction-weld'
]);
const SIZES = {"stock-05":[800,414],"stock-06":[800,449],"stock-07":[800,464],"stock-09":[800,473],"stock-12":[800,468],"stock-13":[800,452],"stock-15":[800,464],"stock-16":[800,510],"market-a":[800,986],"market-b":[800,1021],"dth-bit-side":[413,742],"button-bit":[371,316],"core-tc":[810,506],"drag-reamer":[508,678],"dth-bit-face":[523,506],"ext-rod":[396,304],"stock-04":[800,452],"auger-yellow":[718,1114],"stock-08":[800,469],"core-impreg":[900,424],"stock-03":[800,488],"swivel":[814,578],"core-tsp":[460,587],"pdc-face-b":[413,428],"drag-claw":[848,669],"stock-14":[800,449],"stock-02":[800,449],"drag-jet":[651,492],"stock-01":[800,452],"tray":[900,438],"dth-bit-faces":[865,426],"pdc-side-a":[591,914],"tong":[889,1066],"claw-heads":[900,325],"pdc-gold":[485,586],"casing-driver":[437,812],"pdc-blue":[420,509],"core-adapters":[700,438],"friction-weld":[800,480],"stock-11":[800,467],"chem-drums":[900,506],"taphole-bit":[482,376],"bucket-rock":[900,567],"stock-10":[800,425],"rockbit-single":[464,712],"core-shells":[900,434],"clamp":[706,456],"bucket-clay":[518,535]};

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const img = (key, alt) => {
  const [w, h] = SIZES[key];
  const file = HOME_VARIANTS.has(key) ? `${key}-m.webp` : `${key}.webp`;
  return `<img src="${IMG}${file}" width="${w}" height="${h}" alt="${esc(alt)}" loading="lazy" decoding="async" />`;
};
const photo = ([key, , tr, en]) => {
  const name = pick(tr, en);
  return `<figure class="hb-photo${key.startsWith('market') ? ' hb-tall' : ''}">${img(key, name)}<figcaption>${esc(name)}</figcaption></figure>`;
};
const link = (params) => {
  const cur = new URLSearchParams(window.location.search);
  const out = new URLSearchParams();
  for (const k of ['lang', 'mod']) if (cur.get(k)) out.set(k, cur.get(k));
  for (const [k, v] of Object.entries(params)) out.set(k, v);
  const q = out.toString();
  return `/urunler/${q ? `?${q}` : ''}`;
};
const safeMediaSrc = (src) => {
  const s = String(src || '').replace(/[\t\r\n]/g, '').trim();
  if (!s || /["'<>\s\\]/.test(s) || s.startsWith('//')) return '';
  if (s.startsWith('/')) return s;
  if (s.startsWith('https://')) {
    try {
      return new URL(s).protocol === 'https:' ? s : '';
    } catch {
      return '';
    }
  }
  return '';
};
const thumb = (src) => {
  const s = safeMediaSrc(src);
  if (!s) return '';
  if (s.startsWith('/api/media/')) return s.replace(/(\.[a-z0-9]+)$/i, '-t$1'); // uploaded photo -> its 480 px thumbnail
  if (s.startsWith('https://')) return s;
  if (s.startsWith('/assets/catalog/')) return `${s}-t.webp`;
  if (s.startsWith('/assets/products/')) {
    const base = /\.(webp|png|jpe?g)$/i.test(s) ? s.replace(/(\.[a-z0-9]+)$/i, '-t$1') : `${s}-t.webp`;
    return `${base}?v=${PRODUCT_ASSET_V}`;
  }
  return /\.(webp|png|jpe?g)$/i.test(s) ? s : `${s}.webp`;
};

async function fetchLiveCatalog() {
  for (const [endpoint, timeoutMs] of [['/api/catalog?view=home', 4500], ['/data/catalog.json', 6000]]) {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(endpoint, { signal: controller.signal });
      if (!res.ok) continue;
      const data = await res.json();
      if (data && Array.isArray(data.cats)) return data;
    } catch {
      // Fallback to static catalog
    } finally {
      window.clearTimeout(timer);
    }
  }
  throw new Error('Catalog unavailable');
}

async function hydrateCatalogData() {
  const tilesHost = document.getElementById('hb-tiles');
  const featuredHost = document.getElementById('hb-featured');
  const guideHost = document.getElementById('guide-root');
  if (!tilesHost && !guideHost && !featuredHost) return;
  try {
    const data = await fetchLiveCatalog();
    if (tilesHost) {
      tilesHost.innerHTML = data.cats.map((c) => {
        const media = c.img
          ? `<img src="${esc(thumb(c.img))}" alt="" loading="lazy" decoding="async" />`
          : `<span class="ct-tile-catmark" aria-hidden="true">${esc(t(c.name))}</span>`;
        return `<a class="ct-tile" href="${link({ k: c.id })}">${media}<span><b>${esc(t(c.name))}</b><small>${c.count} ${esc(COPY.items)}</small></span></a>`;
      }).join('')
        + `<a class="ct-tile ct-tile-guide" href="#rehber"><span class="ct-tile-mark" aria-hidden="true">psi · bar<br />mm · ″<br />IADC</span><span><b>${esc(COPY.guide)}</b><small>${esc(COPY.guideSub)}</small></span></a>`
        + (data.figures?.length ? `<a class="ct-tile" href="${link({ galeri: '1' })}"><img src="${esc(thumb(data.figures[Math.min(8, data.figures.length - 1)].img))}" alt="" loading="lazy" decoding="async" /><span><b>${esc(COPY.gallery)}</b><small>${data.figures.length} · ${esc(COPY.gallerySub)}</small></span></a>` : '');
    }
    if (featuredHost) {
      const featured = (data.products || []).filter((p) => p._featured).slice(0, 8);
      if (featured.length) {
        featuredHost.hidden = false;
        featuredHost.innerHTML = `<h3 class="sub">${esc(COPY.featuredTitle)}</h3>
          <div class="hb-featured-grid">${featured.map((p) => {
            const im = (p.imgs || [])[0];
            return `<a class="ct-card" href="${link({ u: p.id })}">${im ? `<img src="${esc(thumb(im))}" alt="" loading="lazy" decoding="async" />` : '<span class="ct-card-noimg" aria-hidden="true">—</span>'}<span>${esc(t(p.name))}</span></a>`;
          }).join('')}</div>`;
      } else {
        featuredHost.hidden = true;
        featuredHost.innerHTML = '';
      }
    }
    if (guideHost) {
      const guide = createGuide({ lang, t, esc, href: link });
      guideHost.innerHTML = guide.view({ inline: true });
      guide.wire(guideHost, data);
    }
  } catch {
    if (tilesHost) tilesHost.innerHTML = '';
  }
}

function applyHandbookTexts() {
  COPY = getCopy();
  const title = document.getElementById('hb-title');
  const lede = document.getElementById('hb-lede');
  const allBtn = document.getElementById('hb-all-text');
  const weldTitle = document.getElementById('hb-weld-title');
  const weldText = document.getElementById('hb-weld-text');
  const stockTitle = document.getElementById('hb-stock-title');
  const dlTitle = document.getElementById('hb-dl-title');
  const dlMeta = document.getElementById('hb-dl-meta');
  const dlBtn = document.getElementById('hb-dl-text');
  if (title) title.textContent = COPY.title;
  if (lede) lede.textContent = COPY.lede;
  if (allBtn) allBtn.textContent = COPY.all;
  if (weldTitle) weldTitle.textContent = COPY.weldTitle;
  if (weldText) weldText.textContent = COPY.weldText;
  if (stockTitle) stockTitle.textContent = COPY.stockTitle;
  if (dlTitle) dlTitle.textContent = COPY.dlTitle;
  if (dlMeta) dlMeta.textContent = COPY.dlMeta;
  if (dlBtn) dlBtn.textContent = COPY.dlBtn;
}

function render() {
  const host = document.getElementById('hb-root');
  if (!host) return;
  COPY = getCopy();
  host.innerHTML = `
    <p><a class="btn" href="${link({})}"><span id="hb-all-text">${esc(COPY.all)}</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg></a></p>
    <div class="ct-tiles" id="hb-tiles"></div>
    <div class="hb-featured" id="hb-featured" hidden></div>
    <div class="hb-weld">${img('friction-weld', COPY.weldTitle)}<div><h3 id="hb-weld-title">${esc(COPY.weldTitle)}</h3><p id="hb-weld-text">${esc(COPY.weldText)}</p></div></div>
    <h3 class="sub" id="hb-stock-title">${esc(COPY.stockTitle)}</h3>
    <div class="hb-photos">${STOCK.map(photo).join('')}</div>
    <div class="hb-dl">
      <div><h3 id="hb-dl-title">${esc(COPY.dlTitle)}</h3><p id="hb-dl-meta">${esc(COPY.dlMeta)}</p></div>
      <a class="btn btn-line" href="${PDF}" download="nmg-sondaj-katalog.pdf"><span id="hb-dl-text">${esc(COPY.dlBtn)}</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="M12 4v11M7 11l5 5 5-5M5 20h14" /></svg></a>
    </div>`;
  applyHandbookTexts();
  hydrateCatalogData();
  loadSiteConfig().then(applyHandbookTexts);
}

render();
