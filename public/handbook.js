/**
 * Created by 11Hopem
 * Copyright (c) 2026 11Hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

import { getLanguage } from './i18n.js?v=20261204c';
import { createGuide } from './guide.js?v=20261204h';
import { getEffectiveString } from './site.i18n.js?v=20261209a';
import { loadSiteConfig } from './site-cms.js?v=20261204g';

/* Homepage catalog section: product group tiles linking to the catalog page, featured products, and the friction welding line. */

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
    weldTitle: getEffectiveString('hb.weldTitle', lang),
    weldText: getEffectiveString('hb.weldText', lang)
  };
}

let COPY = getCopy();

const PRODUCT_ASSET_V = '20261207';
const HOME_VARIANTS = new Set(['friction-weld']);
const SIZES = { 'friction-weld': [800, 480] };

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const img = (key, alt) => {
  const [w, h] = SIZES[key];
  const file = HOME_VARIANTS.has(key) ? `${key}-m.webp` : `${key}.webp`;
  return `<img src="${IMG}${file}" width="${w}" height="${h}" alt="${esc(alt)}" loading="lazy" decoding="async" />`;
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
  if (title) title.textContent = COPY.title;
  if (lede) lede.textContent = COPY.lede;
  if (allBtn) allBtn.textContent = COPY.all;
  if (weldTitle) weldTitle.textContent = COPY.weldTitle;
  if (weldText) weldText.textContent = COPY.weldText;
}

function render() {
  const host = document.getElementById('hb-root');
  if (!host) return;
  COPY = getCopy();
  host.innerHTML = `
    <p><a class="btn" href="${link({})}"><span id="hb-all-text">${esc(COPY.all)}</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg></a></p>
    <div class="ct-tiles" id="hb-tiles"></div>
    <div class="hb-featured" id="hb-featured" hidden></div>
    <div class="hb-weld">${img('friction-weld', COPY.weldTitle)}<div><h3 id="hb-weld-title">${esc(COPY.weldTitle)}</h3><p id="hb-weld-text">${esc(COPY.weldText)}</p></div></div>`;
  applyHandbookTexts();
  hydrateCatalogData();
  loadSiteConfig().then(applyHandbookTexts);
}

render();
