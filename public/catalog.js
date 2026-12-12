/**
 * Created by 11Hopem
 * Copyright (c) 2026 11Hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

import { getLanguage } from './i18n.js?v=20261212a';
import { applyPageTranslations, getEffectiveString } from './site.i18n.js?v=20261212a';
import { loadSiteConfig } from './site-cms.js?v=20261212a';
import { createGuide } from './guide.js?v=20261204h';

/* Product catalog page: category list, full product tables, search, one detail view per product and the image gallery (?k=category, ?u=product, ?q=search, ?galeri=1). */

applyPageTranslations();

const lang = getLanguage();
const pick = (tr, en) => ({ tr, en })[lang] || tr;
const t = (v) => (v && typeof v === 'object' ? v[lang] || v.tr || '' : v ?? '');
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

const COPY = {
  title: pick('Ürün kataloğu', 'Product catalog'),
  lede: pick(
    'Ürün gruplarımız ve her ürünün ölçüleri, bağlantıları ve teknik özellikleri. Bir ürüne tıklayın, ayrıntıları ayrı sayfada açılır.',
    'Our product groups with the sizes, connections and technical specifications of every product. Click a product to open its own page.'
  ),
  all: pick('Tüm ürünler', 'All products'),
  groups: pick('Ürün grupları', 'Product groups'),
  search: pick('Ürün, model veya ölçü ara', 'Search product, model or size'),
  results: pick('Arama sonuçları', 'Search results'),
  none: pick('Eşleşen ürün yok.', 'No matching product.'),
  product: pick('Ürün', 'Product'),
  category: pick('Grup', 'Group'),
  items: pick('ürün', 'products'),
  specs: pick('Teknik özellikler', 'Technical specifications'),
  feats: pick('Özellikler', 'Features'),
  videos: pick('Ürün videoları', 'Product videos'),
  playVideo: pick('Videoyu oynat', 'Play video'),
  related: pick('İlgili ürünler', 'Related products'),
  same: pick('Bu gruptaki diğer ürünler', 'Other products in this group'),
  featured: pick('Öne çıkan ana ürünler', 'Featured primary products'),
  quote: pick('Bu ürün için teklif iste', 'Request a quote for this product'),
  call: pick('Ara: 0312 354 58 24', 'Call: +90 312 354 58 24'),
  back: pick('Tüm ürünler', 'All products'),
  open: pick('Büyüt', 'Enlarge'),
  close: pick('Kapat', 'Close'),
  prev: pick('Önceki', 'Previous'),
  next: pick('Sonraki', 'Next'),
  photo: pick('Fotoğraf', 'Photo'),
  failed: pick('Katalog yüklenemedi. Sayfayı yenileyin veya 0312 354 58 24’ü arayın.', 'The catalog could not be loaded. Reload the page or call +90 312 354 58 24.'),
  guideSub: pick('Birim çevirici, tablolar, kodlar', 'Converter, tables, codes'),
  gallery: pick('Görseller', 'Images'),
  gallerySub: pick('El kitabındaki tüm fotoğraf ve çizimler', 'Every photo and drawing in the handbook'),
  galleryLede: pick(
    'El kitabımızdaki bütün fotoğraf, çizim ve şemalar konularına göre. Bir görsele tıklayın, büyük açılır; ürün görsellerinden ürün sayfasına geçebilirsiniz.',
    'Every photo, drawing and diagram from our handbook, by topic. Click an image to enlarge it; product images link to their product page.'
  ),
  openProduct: pick('Ürün sayfasını aç', 'Open product page'),
  topicTech: pick('Teknik çizimler ve arıza şemaları', 'Technical drawings and troubleshooting diagrams'),
  topicCompany: pick('Firma ve market', 'Company and store'),
  topicStock: pick('Stok fotoğrafları', 'Stock photos'),
  notFound: pick('Bu ürün bulunamadı.', 'This product was not found.'),
  disclaimer: pick(
    'Ölçü ve değerler katalog verisidir; güncel stok, ölçü ve fiyat için bizi arayın.',
    'Sizes and values are catalog data; call us for current stock, sizes and prices.'
  )
};

const root = document.getElementById('ct-root');
const guide = createGuide({ lang, t, esc, href: (p) => href(p) });
let DATA = null;
let byId = new Map();

/* Keep the language on every internal link. */
function href(params, path = '/urunler/') {
  const cur = new URLSearchParams(window.location.search);
  const out = new URLSearchParams();
  for (const k of ['lang']) if (cur.get(k)) out.set(k, cur.get(k));
  for (const [k, v] of Object.entries(params)) if (v) out.set(k, v);
  const q = out.toString();
  return `${path}${q ? `?${q}` : ''}`;
}
function carryParams() {
  document.querySelectorAll('header.top a[href^="/"], footer a[href^="/"]').forEach((a) => {
    const [path, hash] = a.getAttribute('href').split('#');
    if (path.startsWith('/katalog/') || path.startsWith('/assets/')) return;
    a.setAttribute('href', href({}, path) + (hash ? `#${hash}` : ''));
  });
}

const PRODUCT_ASSET_V = '20261212';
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
  if (s.startsWith('/api/media/')) return s.replace(/(\.[a-z0-9]+)$/i, '-t$1'); // uploaded photo -> its 320 px thumbnail
  if (s.startsWith('https://')) return s;
  if (s.startsWith('/assets/catalog/')) return `${s}-t.webp`;
  if (s.startsWith('/assets/products/')) {
    const base = /\.(webp|png|jpe?g)$/i.test(s) ? s.replace(/(\.[a-z0-9]+)$/i, '-t$1') : `${s}-t.webp`;
    return `${base}?v=${PRODUCT_ASSET_V}`;
  }
  return /\.(webp|png|jpe?g)$/i.test(s) ? s : `${s}.webp`;
};
const full = (src) => {
  const s = safeMediaSrc(src);
  if (!s) return '';
  if (s.startsWith('/api/media/') || s.startsWith('https://')) return s;
  const resolved = /\.(webp|png|jpe?g)$/i.test(s) ? s : `${s}.webp`;
  return s.startsWith('/assets/products/') ? `${resolved}?v=${PRODUCT_ASSET_V}` : resolved;
};
const mid = (src) => {
  const s = safeMediaSrc(src);
  if (!s) return '';
  if (s.startsWith('/api/media/')) return s.replace(/(\.[a-z0-9]+)$/i, '-m$1');
  if (s.startsWith('/assets/products/')) return `${s.replace(/(\.[a-z0-9]+)?$/i, '-m.webp')}?v=${PRODUCT_ASSET_V}`;
  return full(s);
};
const catOf = (id) => DATA.cats.find((c) => c.id === id);

function sidebar(active) {
  const items = DATA.cats.map((c) => `<li><a href="${href({ k: c.id })}"${c.id === active ? ' aria-current="page"' : ''}><span>${esc(t(c.name))}</span><b>${c.count}</b></a></li>`).join('');
  return `<nav class="ct-side" aria-label="${esc(COPY.groups)}">
    <a class="ct-all" href="${href({})}"${!active ? ' aria-current="page"' : ''}><span>${esc(COPY.all)}</span><b>${DATA.products.length}</b></a>
    <ul>${items}</ul>
    <a class="ct-guide" href="/#rehber"><span>${esc(guide.title)}</span><b>→</b></a>
    <a class="ct-guide" href="${href({ galeri: '1' })}"${active === 'gallery' ? ' aria-current="page"' : ''}><span>${esc(COPY.gallery)}</span><b>${(DATA.figures || []).length}</b></a></nav>`;
}

function searchBox(q = '') {
  return `<form class="ct-search" role="search" action="/urunler/"><label><span class="sr-only">${esc(COPY.search)}</span>
    <input type="search" name="q" value="${esc(q)}" placeholder="${esc(COPY.search)}" autocomplete="off" /></label></form>`;
}

function productTable(cat, products, withCat = false) {
  if (!products.length) return `<p class="ct-none">${esc(COPY.none)}</p>`;
  const cols = Array.isArray(cat?.cols) ? cat.cols : [];
  const head = `<tr><th scope="col">${esc(COPY.product)}</th>${withCat ? `<th scope="col">${esc(COPY.category)}</th>` : ''}${cols.map((c) => `<th scope="col">${esc(t(c.label))}</th>`).join('')}</tr>`;
  const rows = products.map((p) => {
    const im = (p.imgs || [])[0];
    const star = p._featured ? '<em class="ct-feat-star" aria-label="Featured">★</em>' : '';
    const catName = catOf(p.cat)?.name || p.cat;
    return `<tr><th scope="row" data-l="${esc(COPY.product)}"><a class="ct-pl" href="${href({ u: p.id })}">${im ? `<img src="${esc(thumb(im))}" alt="" loading="lazy" decoding="async" />` : '<span class="ct-noimg" aria-hidden="true">—</span>'}<span>${esc(t(p.name))}${star}</span></a></th>${withCat ? `<td data-l="${esc(COPY.category)}">${esc(t(catName))}</td>` : ''}${cols.map((c) => `<td data-l="${esc(t(c.label))}">${esc(t((p.cols || {})[c.key]) || '—')}</td>`).join('')}</tr>`;
  }).join('');
  return `<div class="table-wrap ct-table" tabindex="0" role="region" aria-label="${esc(t(cat?.name) || COPY.product)}"><table><thead>${head}</thead><tbody>${rows}</tbody></table></div>`;
}

function viewIndex() {
  document.title = `${COPY.title} — NMG Sondaj`;
  const tiles = DATA.cats.map((c) => {
    const media = c.img
      ? `<img src="${esc(thumb(c.img))}" alt="" loading="lazy" decoding="async" />`
      : `<span class="ct-tile-catmark" aria-hidden="true">${esc(t(c.name))}</span>`;
    return `<a class="ct-tile" href="${href({ k: c.id })}">${media}<span><b>${esc(t(c.name))}</b><small>${c.count} ${esc(COPY.items)}</small></span></a>`;
  }).join('');
  const sections = DATA.cats.map((c) => `<section class="ct-group" id="g-${c.id}" aria-labelledby="h-${c.id}">
      <h2 class="sub" id="h-${c.id}"><a href="${href({ k: c.id })}">${esc(t(c.name))}</a> <small>${c.count}</small></h2>
      ${productTable(c, DATA.products.filter((p) => p.cat === c.id))}</section>`).join('');
  return `<h1 id="ct-title">${esc(COPY.title)}</h1><p class="lede">${esc(COPY.lede)}</p>
    ${searchBox()}
    <div class="ct-tiles">${tiles}<a class="ct-tile ct-tile-guide" href="/#rehber"><span class="ct-tile-mark" aria-hidden="true">psi · bar<br />mm · ″<br />IADC</span><span><b>${esc(guide.title)}</b><small>${esc(COPY.guideSub)}</small></span></a>${galleryTile()}</div>
    <div class="ct-layout">${sidebar('')}<div class="ct-content">${sections}<p class="ct-note">${esc(COPY.disclaimer)}</p></div></div>`;
}

function galleryTile() {
  const f = DATA.figures || [];
  if (!f.length) return '';
  return `<a class="ct-tile" href="${href({ galeri: '1' })}"><img src="${esc(thumb(f[Math.min(8, f.length - 1)].img))}" alt="" loading="lazy" decoding="async" /><span><b>${esc(COPY.gallery)}</b><small>${f.length} · ${esc(COPY.gallerySub)}</small></span></a>`;
}

const TOPICS = () => [...DATA.cats.map((c) => [c.id, t(c.name)]), ['tech', COPY.topicTech], ['company', COPY.topicCompany], ['stock', COPY.topicStock]];
function viewGallery() {
  document.title = `${COPY.gallery} — NMG Sondaj`;
  const figs = DATA.figures || [];
  const sections = TOPICS().map(([id, label]) => {
    const items = figs.map((f, i) => [f, i]).filter(([f]) => f.topic === id);
    if (!items.length) return '';
    return `<section class="gl-group" id="gl-${id}" aria-labelledby="glh-${id}"><h2 class="sub" id="glh-${id}">${esc(label)} <small>${items.length}</small></h2>
      <ul class="gl-grid">${items.map(([f, i]) => `<li><figure><button type="button" data-f="${i}" aria-label="${esc(COPY.open)}: ${esc(t(f.cap))}"><img src="${esc(thumb(f.img))}" alt="${esc(t(f.cap))}" loading="lazy" decoding="async" /></button><figcaption>${esc(t(f.cap))}</figcaption></figure></li>`).join('')}</ul></section>`;
  }).join('');
  return `<nav class="ct-crumbs" aria-label="breadcrumb"><a href="${href({})}">${esc(COPY.title)}</a> <span aria-hidden="true">›</span> <span>${esc(COPY.gallery)}</span></nav>
    <div class="ct-layout">${sidebar('gallery')}<div class="ct-content">
      <h1 id="ct-title">${esc(COPY.gallery)}</h1><p class="lede">${esc(COPY.galleryLede)}</p>
      <nav class="gl-jump" aria-label="${esc(COPY.gallery)}">${TOPICS().filter(([id]) => figs.some((f) => f.topic === id)).map(([id, label]) => `<a href="#gl-${id}">${esc(label)}</a>`).join('')}</nav>
      ${sections}</div></div>
    <dialog class="ct-box" id="ct-box" aria-label="${esc(COPY.gallery)}"><figure><img alt="" /><figcaption></figcaption></figure>
      <div class="ct-ctl"><a class="gl-go" hidden></a><button type="button" data-step="-1">${esc(COPY.prev)}</button><button type="button" data-step="1">${esc(COPY.next)}</button><button type="button" data-close>${esc(COPY.close)}</button></div></dialog>`;
}

function wireFigures() {
  const figs = DATA.figures || [];
  const box = document.getElementById('ct-box');
  if (!box) return;
  const img = box.querySelector('img');
  const cap = box.querySelector('figcaption');
  const go = box.querySelector('.gl-go');
  let cur = 0;
  const show = (k) => {
    cur = (k + figs.length) % figs.length;
    const f = figs[cur];
    img.src = full(f.img);
    img.alt = t(f.cap);
    cap.textContent = `${t(f.cap)} · ${cur + 1} / ${figs.length}`;
    const p = byId.get(f.products?.[0]);
    go.hidden = !p;
    if (p) { go.href = href({ u: p.id }); go.textContent = `${COPY.openProduct}: ${t(p.name)}`; }
  };
  root.querySelectorAll('.gl-grid button').forEach((b) => b.addEventListener('click', () => { show(Number(b.dataset.f)); box.showModal(); }));
  box.querySelectorAll('[data-step]').forEach((b) => b.addEventListener('click', () => show(cur + Number(b.dataset.step))));
  box.querySelector('[data-close]').addEventListener('click', () => box.close());
  go.addEventListener('click', () => box.close());
  box.addEventListener('click', (e) => { if (e.target === box) box.close(); });
  box.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') show(cur + 1);
    if (e.key === 'ArrowLeft') show(cur - 1);
  });
}

function viewCategory(c) {
  document.title = `${t(c.name)} — NMG Sondaj`;
  const list = DATA.products.filter((p) => p.cat === c.id);
  const featured = list.filter((p) => p._featured).sort((a, b) => (a._featuredRank ?? 9999) - (b._featuredRank ?? 9999));
  const featHtml = featured.length
    ? `<div class="ct-featured-box"><h2>${esc(COPY.featured)}</h2>${cards(featured.map((p) => p.id))}</div>`
    : '';
  const headMedia = c.img ? `<img src="${esc(thumb(c.img))}" alt="" />` : '';
  return `<nav class="ct-crumbs" aria-label="breadcrumb"><a href="${href({})}">${esc(COPY.title)}</a> <span aria-hidden="true">›</span> <span>${esc(t(c.name))}</span></nav>
    <div class="ct-layout">${sidebar(c.id)}<div class="ct-content">
      <div class="ct-cathead${c.img ? '' : ' ct-cathead-noimg'}">${headMedia}<div><h1 id="ct-title">${esc(t(c.name))}</h1><p>${esc(t(c.intro))}</p></div></div>
      ${searchBox()}
      ${featHtml}
      ${productTable(c, list)}
      <p class="ct-note">${esc(COPY.disclaimer)}</p></div></div>`;
}

const norm = (s) => String(s).toLocaleLowerCase(lang === 'tr' ? 'tr' : lang).replace(/[″"]/g, '').replace(/\s+/g, ' ');
function viewSearch(q) {
  document.title = `${COPY.results} — NMG Sondaj`;
  const words = norm(q).split(' ').filter(Boolean);
  const hay = (p) => norm([t(p.name), t(p.code), ...Object.values(p.cols || {}).map(t), ...(p.specs || []).map(([, v]) => t(v)), t(catOf(p.cat)?.name)].join(' '));
  const hits = DATA.products.filter((p) => { const h = hay(p); return words.every((w) => h.includes(w)); });
  return `<nav class="ct-crumbs" aria-label="breadcrumb"><a href="${href({})}">${esc(COPY.title)}</a> <span aria-hidden="true">›</span> <span>${esc(COPY.results)}</span></nav>
    <h1 id="ct-title">${esc(COPY.results)}: “${esc(q)}”</h1>${searchBox(q)}
    <div class="ct-layout">${sidebar('')}<div class="ct-content">
      ${hits.length ? productTable({ cols: [] }, hits, true) : `<p class="ct-none">${esc(COPY.none)}</p>`}</div></div>`;
}

function specRows(specs) {
  return specs.map(([k, v]) => `<tr><th scope="row">${esc(t(k))}</th><td>${esc(t(v))}</td></tr>`).join('');
}
function tableHtml(tb) {
  return `<div class="ct-block"><h2>${esc(t(tb.title))}</h2><div class="table-wrap" tabindex="0" role="region" aria-label="${esc(t(tb.title))}"><table><thead><tr>${tb.cols.map((c) => `<th scope="col">${esc(t(c))}</th>`).join('')}</tr></thead>
    <tbody>${tb.rows.map((r) => `<tr>${r.map((v, i) => (i === 0 ? `<th scope="row">${esc(t(v))}</th>` : `<td data-l="${esc(t(tb.cols[i]))}">${esc(t(v))}</td>`)).join('')}</tr>`).join('')}</tbody></table></div></div>`;
}
function listHtml(l) {
  const item = l.ref ? DATA.shared[l.ref] : l;
  if (item.pairs) {
    return `<div class="ct-block"><h2>${esc(t(item.title))}</h2><dl class="ct-pairs">${item.pairs.map(([a, b]) => `<div><dt>${esc(t(a))}</dt><dd>${esc(t(b))}</dd></div>`).join('')}</dl></div>`;
  }
  const tag = item.ordered ? 'ol' : 'ul';
  return `<div class="ct-block"><h2>${esc(t(item.title))}</h2><${tag} class="${item.inline ? 'ct-chips' : 'ct-list'}">${item.items.map((i) => `<li>${esc(t(i))}</li>`).join('')}</${tag}></div>`;
}
function cards(ids) {
  return `<div class="ct-cards">${ids.map((id) => byId.get(id)).filter(Boolean).map((p) => `<a class="ct-card" href="${href({ u: p.id })}">${(p.imgs || [])[0] ? `<img src="${esc(thumb(p.imgs[0]))}" alt="" loading="lazy" decoding="async" />` : '<span class="ct-card-noimg" aria-hidden="true">—</span>'}<span>${esc(t(p.name))}</span></a>`).join('')}</div>`;
}

function viewProduct(p) {
  const c = catOf(p.cat);
  const name = t(p.name);
  const imgs = Array.isArray(p.imgs) ? p.imgs : [];
  const text = Array.isArray(p.text) ? p.text : [];
  const specs = Array.isArray(p.specs) ? p.specs : [];
  const feats = Array.isArray(p.feats) ? p.feats : [];
  const tables = Array.isArray(p.tables) ? p.tables : [];
  const lists = Array.isArray(p.lists) ? p.lists : [];
  const related = Array.isArray(p.related) ? p.related : [];
  document.title = `${name} — NMG Sondaj`;
  const meta = document.querySelector('meta[name="description"]');
  if (meta) meta.setAttribute('content', `${name}. ${t(text[0] || c.intro)}`.slice(0, 300));
  const siblings = DATA.products.filter((x) => x.cat === p.cat);
  const i = siblings.indexOf(p);
  const prev = siblings[i - 1];
  const next = siblings[i + 1];
  const gallery = imgs.length ? `<div class="ct-gallery">
      <button type="button" class="ct-main-img" data-i="0" aria-label="${esc(COPY.open)}"><img src="${esc(mid(imgs[0]))}" alt="${esc(name)}" decoding="async" /></button>
      ${p.caps?.length ? `<p class="ct-cap">${esc(t(p.caps[0]))}</p>` : ''}
      ${imgs.length > 1 ? `<ul class="ct-thumbs">${imgs.map((s, k) => `<li><button type="button" data-i="${k}" aria-label="${esc(COPY.photo)} ${k + 1}"${k === 0 ? ' aria-current="true"' : ''}><img src="${esc(thumb(s))}" alt="" loading="lazy" decoding="async" /></button></li>`).join('')}</ul>` : ''}
    </div>` : '';
  const videos = Array.isArray(p.videos) ? p.videos.filter((v) => v && v.url) : [];
  const videosHtml = videos.length
    ? `<div class="ct-block ct-videos"><h2>${esc(COPY.videos)}</h2><div class="ct-vid-grid">${videos
        .map((v) => {
          const vTitle = esc(t(v.title) || name);
          const vPoster = v.poster ? ` poster="${esc(safeMediaSrc(v.poster))}" preload="none"` : ' preload="none"';
          return `<figure class="ct-vid-card"><video controls playsinline${vPoster}><source src="${esc(safeMediaSrc(v.url))}" /></video>${t(v.title) ? `<figcaption>${vTitle}</figcaption>` : ''}</figure>`;
        })
        .join('')}</div></div>`
    : '';
  const quote = `${href({ urun: name }, '/')}#teklif-al`;
  const keySpecs = specs.length ? `<table class="ct-keyspecs"><caption>${esc(COPY.specs)}</caption><tbody>${specRows(specs)}</tbody></table>` : '';
  return `<nav class="ct-crumbs" aria-label="breadcrumb"><a href="${href({})}">${esc(COPY.title)}</a> <span aria-hidden="true">›</span> <a href="${href({ k: c.id })}">${esc(t(c.name))}</a> <span aria-hidden="true">›</span> <span>${esc(name)}</span></nav>
    <div class="ct-layout">${sidebar(c.id)}<article class="ct-content ct-product">
      <div class="ct-hero${imgs.length ? '' : ' ct-hero-noimg'}">
        ${gallery}
        <div class="ct-summary">
          <p class="ct-kicker">${esc(t(c.name))}</p>
          <h1 id="ct-title">${esc(name)}</h1>
          ${t(p.code) ? `<p class="ct-code">${esc(t(p.code))}</p>` : ''}
          ${text.map((x) => `<p>${esc(t(x))}</p>`).join('')}
          <div class="ct-actions"><a class="btn" href="${quote}">${esc(COPY.quote)}<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg></a><a class="btn btn-line" href="tel:+903123545824">${esc(COPY.call)}</a></div>
        </div>
      </div>
      ${videosHtml}
      ${keySpecs ? `<div class="ct-block">${keySpecs}</div>` : ''}
      ${feats.length ? `<div class="ct-block"><h2>${esc(COPY.feats)}</h2><ul class="ct-chips">${feats.map((f) => `<li>${esc(t(f))}</li>`).join('')}</ul></div>` : ''}
      ${tables.map(tableHtml).join('')}
      ${lists.map(listHtml).join('')}
      ${p.note ? `<p class="ct-note">${esc(t(p.note))}</p>` : ''}
      ${related.length ? `<div class="ct-block"><h2>${esc(COPY.related)}</h2>${cards(related)}</div>` : ''}
      <nav class="ct-pager" aria-label="${esc(COPY.same)}">
        ${prev ? `<a href="${href({ u: prev.id })}" rel="prev"><small>← ${esc(COPY.prev)}</small><span>${esc(t(prev.name))}</span></a>` : '<span></span>'}
        ${next ? `<a href="${href({ u: next.id })}" rel="next"><small>${esc(COPY.next)} →</small><span>${esc(t(next.name))}</span></a>` : '<span></span>'}
      </nav>
      <p class="ct-note">${esc(COPY.disclaimer)}</p>
    </article></div>
    <dialog class="ct-box" id="ct-box" aria-label="${esc(name)}"><figure><img alt="" /><figcaption></figcaption></figure>
      <div class="ct-ctl"><button type="button" data-step="-1">${esc(COPY.prev)}</button><button type="button" data-step="1">${esc(COPY.next)}</button><button type="button" data-close>${esc(COPY.close)}</button></div></dialog>`;
}

function wireGallery(p) {
  const main = root.querySelector('.ct-main-img');
  if (!main) return;
  const box = document.getElementById('ct-box');
  const boxImg = box.querySelector('img');
  const cap = box.querySelector('figcaption');
  let cur = 0;
  const show = (k) => {
    cur = (k + p.imgs.length) % p.imgs.length;
    boxImg.src = full(p.imgs[cur]);
    boxImg.alt = `${t(p.name)} — ${COPY.photo} ${cur + 1}`;
    cap.textContent = `${p.caps?.[cur] ? `${t(p.caps[cur])} · ` : ''}${cur + 1} / ${p.imgs.length}`;
  };
  root.querySelectorAll('.ct-thumbs button').forEach((b) => b.addEventListener('click', () => {
    const k = Number(b.dataset.i);
    main.dataset.i = String(k);
    main.querySelector('img').src = mid(p.imgs[k]);
    const capEl = root.querySelector('.ct-cap');
    if (capEl && p.caps?.[k]) capEl.textContent = t(p.caps[k]);
    root.querySelectorAll('.ct-thumbs button').forEach((x) => x.toggleAttribute('aria-current', x === b));
  }));
  main.addEventListener('click', () => { show(Number(main.dataset.i)); box.showModal(); });
  box.querySelectorAll('[data-step]').forEach((b) => { b.hidden = p.imgs.length < 2; b.addEventListener('click', () => show(cur + Number(b.dataset.step))); });
  box.querySelector('[data-close]').addEventListener('click', () => box.close());
  box.addEventListener('click', (e) => { if (e.target === box) box.close(); });
  box.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') show(cur + 1);
    if (e.key === 'ArrowLeft') show(cur - 1);
  });
}

function route() {
  const params = new URLSearchParams(window.location.search);
  const u = params.get('u');
  const k = params.get('k');
  const q = (params.get('q') || '').trim();
  if (u) {
    const p = byId.get(u);
    root.innerHTML = p ? viewProduct(p) : `<h1 id="ct-title">${esc(COPY.notFound)}</h1><p><a href="${href({})}">${esc(COPY.back)}</a></p>`;
    if (p) wireGallery(p);
  } else if (params.get('rehber')) {
    window.location.replace('/#rehber');
    return;
  } else if (params.get('galeri')) {
    root.innerHTML = viewGallery();
    wireFigures();
    const hash = window.location.hash.slice(1);
    if (hash) document.getElementById(hash)?.scrollIntoView();
  } else if (k && catOf(k)) {
    root.innerHTML = viewCategory(catOf(k));
  } else if (q) {
    root.innerHTML = viewSearch(q);
  } else {
    root.innerHTML = viewIndex();
  }
  const title = document.getElementById('ct-title');
  if (title) title.tabIndex = -1;
}

/* In-page navigation: swap the view without a full reload, keep history working. */
root.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="/urunler/"]');
  if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
  e.preventDefault();
  history.pushState(null, '', a.getAttribute('href'));
  route();
  window.scrollTo({ top: 0, behavior: 'auto' });
  document.getElementById('ct-title')?.focus({ preventScroll: true });
});
root.addEventListener('submit', (e) => {
  const f = e.target.closest('.ct-search');
  if (!f) return;
  e.preventDefault();
  const q = f.querySelector('input[name="q"]').value.trim();
  history.pushState(null, '', href(q ? { q } : {}));
  route();
});
window.addEventListener('popstate', route);

async function loadLiveCatalog() {
  for (const [endpoint, timeoutMs] of [['/api/catalog', 2500], ['/data/catalog.json', 4000]]) {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(endpoint, { signal: controller.signal });
      if (!res.ok) continue;
      const data = await res.json();
      if (data && Array.isArray(data.products)) return data;
    } catch {
      // Try static fallback when dynamic API is unavailable or slow
    } finally {
      window.clearTimeout(timer);
    }
  }
  throw new Error('Catalog unavailable');
}

async function init() {
  carryParams();
  const siteCfgPromise = loadSiteConfig();
  const catalogPromise = loadLiveCatalog();

  try {
    const [, catalogData] = await Promise.all([siteCfgPromise, catalogPromise]);
    DATA = catalogData;
  } catch {
    await siteCfgPromise;
    COPY.title = getEffectiveString('catpage.title', lang);
    COPY.failed = COPY.failed;
    root.innerHTML = `<h1 id="ct-title">${esc(COPY.title)}</h1><p class="lede">${esc(COPY.failed)}</p>`;
    return;
  }

  COPY.title = getEffectiveString('catpage.title', lang);
  COPY.lede = getEffectiveString('catpage.lede', lang);
  COPY.quote = getEffectiveString('catpage.quote', lang);
  COPY.disclaimer = getEffectiveString('catpage.disclaimer', lang);
  byId = new Map(DATA.products.map((p) => [p.id, p]));
  route();
}

init();
