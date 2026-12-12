/**
 * Created by 11Hopem
 * Copyright (c) 2026 11Hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

import { initCmsAdmin } from './cms-admin.js?v=20261212a';

const state = {
  authenticated: false,
  tab: 'products',
  cats: [],
  products: [],
  deletedProducts: [],
  mediaAssets: [],
  rfqs: [],
  layout: { sections: [], customSections: [] },
  texts: {},
  videos: [],
  bgVideo: { enabled: true, url: '/assets/media/bg-production-480.mp4', poster: '/assets/media/bg-production-poster-640.jpg', blurPx: 7 },
  editingId: null,
  editingProduct: null,
  editingIsNew: false,
  draftImages: [],
  draftSpecs: [],
  draftVideos: []
};

let cmsHandlers = null;
let pickerCallback = null;

const $ = (id) => document.getElementById(id);

function esc(raw) {
  const val = raw && typeof raw === 'object' ? trText(raw) : raw;
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function trText(val) {
  if (val && typeof val === 'object') {
    return String(val.tr || val.en || '');
  }
  return String(val ?? '');
}

function resolveImgSrc(src) {
  const s = String(src || '').trim();
  if (!s) return '';
  if (s.startsWith('/api/media/')) return s.replace(/(\.[a-z0-9]+)$/i, '-t$1'); // uploaded photo -> its 320 px thumbnail
  if (s.startsWith('https://')) return s;
  if (s.startsWith('/assets/catalog/')) return `${s}-t.webp`;
  if (/\.(webp|png|jpe?g)$/i.test(s)) return s;
  return `${s}.webp`;
}

function formatBytes(bytes) {
  const n = Number(bytes || 0);
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(2)} MB`;
}

function isVideoAsset(assetOrUrl) {
  if (assetOrUrl && typeof assetOrUrl === 'object') {
    if (String(assetOrUrl.content_type || '').startsWith('video/')) return true;
    return /\.(mp4|webm|mov)(\?|$)/i.test(String(assetOrUrl.url || ''));
  }
  return /\.(mp4|webm|mov)(\?|$)/i.test(String(assetOrUrl || ''));
}

let toastTimer = null;
function showToast(msg, isError = false) {
  const el = $('adm-toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.toggle('is-err', isError);
  el.hidden = false;
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.hidden = true;
  }, 3600);
}

async function apiJson(url, options = {}) {
  const res = await fetch(url, {
    credentials: 'same-origin',
    ...options
  });
  let data = {};
  try {
    data = await res.json();
  } catch {
    data = {};
  }
  if (!res.ok) {
    throw new Error(data.error || `HTTP ${res.status}`);
  }
  return data;
}


function updateStats() {
  $('st-active').textContent = String(state.products.length);
  $('st-cats').textContent = String(state.cats.length);
  $('st-deleted').textContent = String(state.deletedProducts.length);
  $('st-media').textContent = String(state.mediaAssets.length);
  if ($('st-rfq')) $('st-rfq').textContent = String(state.rfqs.length);
}

function renderCategorySelects() {
  const filter = $('adm-cat-filter');
  const currentFilter = filter.value || 'ALL';
  filter.innerHTML = `<option value="ALL">Tüm Kategoriler (${state.products.length})</option>` +
    state.cats.map((c) => `<option value="${esc(c.id)}">${esc(trText(c.name))} (${c.count})</option>`).join('');
  filter.value = currentFilter;

  const edCat = $('ed-cat');
  const currentEd = edCat.value;
  edCat.innerHTML = state.cats
    .map((c) => `<option value="${esc(c.id)}">${esc(trText(c.name))}</option>`)
    .join('');
  if (currentEd && state.cats.some((c) => c.id === currentEd)) {
    edCat.value = currentEd;
  }
}

function renderProductGrid() {
  const grid = $('adm-grid');
  const query = ($('adm-search').value || '').trim().toLowerCase();
  const catFilter = $('adm-cat-filter').value || 'ALL';
  const onlyCustom = $('adm-only-custom').checked;
  const onlyNoImg = $('adm-no-img')?.checked;

  const source = state.tab === 'deleted' ? state.deletedProducts : state.products;
  const catMap = new Map(state.cats.map((c) => [c.id, trText(c.name)]));

  const items = source.filter((p) => {
    if (catFilter !== 'ALL' && p.cat !== catFilter) return false;
    if (onlyCustom && !p._custom && !p._overridden) return false;
    if (onlyNoImg && Array.isArray(p.imgs) && p.imgs.length > 0) return false;
    if (query) {
      const hay = `${p.id} ${trText(p.code)} ${trText(p.name)}`.toLowerCase();
      if (!hay.includes(query)) return false;
    }
    return true;
  });

  if (!items.length) {
    grid.innerHTML = '<p class="adm-muted">Bu filtreyle eşleşen ürün bulunamadı.</p>';
    return;
  }

  grid.innerHTML = items.map((p) => {
    const thumbSrc = p.imgs?.[0] ? resolveImgSrc(p.imgs[0]) : '';
    const isCustom = Boolean(p._custom || p._overridden);
    const imgCount = Array.isArray(p.imgs) ? p.imgs.length : 0;
    const catName = catMap.get(p.cat) || p.cat;

    const isFeatured = Boolean(p._featured);
    const actions = state.tab === 'deleted'
      ? `<button type="button" class="btn-ghost btn-sm" data-restore="${esc(p.id)}">Geri Yükle</button>
         ${p._custom ? `<button type="button" class="btn-danger btn-sm" data-hard-del="${esc(p.id)}">Kalıcı Sil</button>` : ''}`
      : `<button type="button" class="btn-ghost btn-sm" data-toggle-feat="${esc(p.id)}" data-feat-cat="${esc(p.cat)}">${isFeatured ? '★ Ana Ürün' : '☆ Ana Yap'}</button>
         <button type="button" class="btn-ghost btn-sm" data-edit="${esc(p.id)}">Düzenle</button>
         <button type="button" class="btn-danger btn-sm" data-del="${esc(p.id)}">Çıkar</button>`;

    return `
      <article class="adm-card">
        <div class="adm-card-media">
          ${thumbSrc ? `<img src="${esc(thumbSrc)}" alt="" loading="lazy" decoding="async" />` : '<span class="adm-card-noimg">FOTO YOK</span>'}
          <div class="adm-card-badges">
            <span class="adm-badge">${imgCount} foto</span>
            ${Array.isArray(p.videos) && p.videos.length ? `<span class="adm-badge">${p.videos.length} video</span>` : ''}
            ${isFeatured ? '<span class="adm-badge is-custom">★ Ana</span>' : isCustom ? '<span class="adm-badge is-custom">Panel</span>' : ''}
          </div>
        </div>
        <div class="adm-card-body">
          <div class="adm-card-cat">${esc(catName)}</div>
          <h3 class="adm-card-title">${esc(trText(p.name))}</h3>
          <div class="adm-card-code">${esc(trText(p.code) || p.id)}</div>
        </div>
        <div class="adm-card-actions">${actions}</div>
      </article>
    `;
  }).join('');
}

function renderMediaGrid() {
  const grid = $('adm-media-grid');
  if (!state.mediaAssets.length) {
    grid.innerHTML = '<p class="adm-muted">R2 medya deposunda henüz yüklenmiş medya yok.</p>';
    return;
  }
  grid.innerHTML = state.mediaAssets.map((a) => {
    const isVid = isVideoAsset(a);
    const preview = isVid
      ? `<video src="${esc(a.url)}" preload="metadata" muted playsinline></video>`
      : `<img src="${esc(resolveImgSrc(a.url))}" alt="${esc(a.filename)}" loading="lazy" />`;
    return `
      <article class="adm-media-card">
        ${preview}
        <div class="adm-media-meta">
          <strong>${isVid ? '[VİDEO] ' : ''}${esc(a.filename)}</strong>
          <span>${formatBytes(a.size_bytes)} · ${esc(a.product_id || 'genel')}</span>
          <code>${esc(a.url)}</code>
        </div>
        <div class="adm-media-actions">
          <button type="button" class="btn-ghost btn-sm" data-copy-url="${esc(a.url)}">Linki Kopyala</button>
          <button type="button" class="btn-danger btn-sm" data-del-media="${esc(a.key)}">Sil</button>
        </div>
      </article>
    `;
  }).join('');
}

function renderRfqList() {
  const host = $('adm-rfqs-list');
  if (!host) return;
  if (!state.rfqs.length) {
    host.innerHTML = '<p class="adm-muted">Henüz kaydedilmiş teklif talebi yok.</p>';
    return;
  }
  const labels = {
    PENDING_ENGINEERING_REVIEW: 'İnceleme Bekliyor',
    QUOTED: 'Teklif Verildi',
    CLOSED: 'Kapatıldı',
    SPAM: 'Spam'
  };
  host.innerHTML = state.rfqs.map((r) => `
    <article class="adm-stack-item">
      <div class="adm-stack-body">
        <div class="adm-stack-head">
          <strong>${esc(r.rfq_code)} · ${esc(r.full_name)}</strong>
          <span class="adm-badge">${esc(labels[r.status] || r.status)}</span>
        </div>
        <p class="adm-muted">${esc(r.company_name || 'Firma belirtilmedi')} · ${esc(r.email)} · ${esc(r.phone)}</p>
        <p class="adm-muted">Kategori: ${esc(r.product_category)} · Çap: ${esc(r.target_diameter_mm || 0)} mm · Derinlik: ${esc(r.target_depth_meters || 0)} m · ${esc(String(r.created_at || '').slice(0, 16).replace('T', ' '))}</p>
        ${r.project_notes ? `<p>${esc(r.project_notes)}</p>` : ''}
      </div>
      <div class="adm-row-actions">
        <select data-rfq-status="${esc(r.id)}" aria-label="Durum">
          ${Object.entries(labels).map(([val, lbl]) => `<option value="${val}" ${r.status === val ? 'selected' : ''}>${esc(lbl)}</option>`).join('')}
        </select>
        <button type="button" class="btn-danger btn-sm" data-rfq-del="${esc(r.id)}">Sil</button>
      </div>
    </article>
  `).join('');
}

function renderActiveTab() {
  if (state.tab === 'media') {
    renderMediaGrid();
  } else if (state.tab === 'categories') {
    cmsHandlers?.renderCategoriesPanel();
  } else if (state.tab === 'rfqs') {
    renderRfqList();
  } else if (state.tab === 'layout') {
    cmsHandlers?.renderLayoutPanel();
  } else if (state.tab === 'videos') {
    cmsHandlers?.renderVideosPanel();
  } else if (state.tab === 'texts') {
    cmsHandlers?.renderTextsPanel();
  } else {
    renderProductGrid();
  }
}

function switchTab(nextTab) {
  state.tab = nextTab;
  document.querySelectorAll('.adm-tab').forEach((btn) => {
    btn.setAttribute('aria-selected', String(btn.dataset.tab === nextTab));
  });
  $('adm-products-panel').hidden = nextTab !== 'products' && nextTab !== 'deleted';
  $('adm-categories-panel').hidden = nextTab !== 'categories';
  if ($('adm-rfqs-panel')) $('adm-rfqs-panel').hidden = nextTab !== 'rfqs';
  $('adm-layout-panel').hidden = nextTab !== 'layout';
  $('adm-videos-panel').hidden = nextTab !== 'videos';
  $('adm-texts-panel').hidden = nextTab !== 'texts';
  $('adm-media-panel').hidden = nextTab !== 'media';
  renderActiveTab();
}

async function refreshWorkspaceData() {
  const [prodData, mediaData, siteConfig, rfqData] = await Promise.all([
    apiJson('/api/admin/products'),
    apiJson('/api/admin/media'),
    apiJson('/api/admin/site-config'),
    apiJson('/api/admin/rfq').catch(() => ({ rfqs: [] }))
  ]);
  state.cats = prodData.cats || [];
  state.products = prodData.products || [];
  state.deletedProducts = prodData.deletedProducts || [];
  state.mediaAssets = mediaData.assets || [];
  state.rfqs = Array.isArray(rfqData?.rfqs) ? rfqData.rfqs : [];
  state.layout = siteConfig.layout || { sections: [], customSections: [] };
  state.texts = siteConfig.texts || {};
  state.videos = Array.isArray(siteConfig.videos) ? siteConfig.videos : [];
  state.bgVideo = siteConfig.bgVideo && typeof siteConfig.bgVideo === 'object'
    ? siteConfig.bgVideo
    : { enabled: true, url: '/assets/media/bg-production-480.mp4', poster: '/assets/media/bg-production-poster-640.jpg', blurPx: 7 };
  updateStats();
  renderCategorySelects();
  renderActiveTab();
}

function renderEditorColumns(catId, colValues = {}) {
  const cat = state.cats.find((c) => c.id === catId) || state.cats[0];
  const host = $('ed-cols-grid');
  if (!cat || !Array.isArray(cat.cols)) {
    host.innerHTML = '';
    return;
  }
  host.innerHTML = cat.cols.map((col) => `
    <label>
      <span>${esc(trText(col.label))} (${esc(col.key)})</span>
      <input type="text" data-col-key="${esc(col.key)}" value="${esc(trText(colValues[col.key] || ''))}" placeholder="—" />
    </label>
  `).join('');
}

function renderEditorSpecs() {
  const host = $('ed-specs-list');
  if (!state.draftSpecs.length) {
    host.innerHTML = '<p class="adm-muted">Ek teknik satır yok; gerekirse "+ Satır Ekle" ile ekleyin.</p>';
    return;
  }
  host.innerHTML = state.draftSpecs.map(([label, val], idx) => `
    <div class="adm-spec-row">
      <input type="text" data-spec-label="${idx}" value="${esc(label)}" placeholder="Özellik (ör. Pin bağlantısı)" />
      <input type="text" data-spec-val="${idx}" value="${esc(val)}" placeholder="Değer (ör. 7 5/8″ API REG)" />
      <button type="button" class="btn-danger btn-sm" data-spec-del="${idx}">Sil</button>
    </div>
  `).join('');
}

function renderEditorGallery() {
  $('ed-img-count').textContent = String(state.draftImages.length);
  const host = $('ed-gallery');
  if (!state.draftImages.length) {
    host.innerHTML = '<p class="adm-muted">Henüz fotoğraf eklenmedi. Fotoğrafsız olarak kaydedip yayınlayabilirsiniz.</p>';
    return;
  }
  host.innerHTML = state.draftImages.map((img, idx) => `
    <div class="adm-ed-photo">
      <div class="adm-ed-photo-img">
        <img src="${esc(resolveImgSrc(img.url))}" alt="" />
        <span class="adm-ed-photo-idx">${idx === 0 ? 'KAPAK' : `#${idx + 1}`}</span>
      </div>
      <input type="text" data-cap-idx="${idx}" value="${esc(img.cap || '')}" placeholder="Fotoğraf açıklaması (opsiyonel)" />
      <div class="adm-ed-photo-bar">
        <button type="button" data-img-cover="${idx}" title="Kapak Yap">Kapak</button>
        <button type="button" data-img-left="${idx}" title="Sola Taşı">←</button>
        <button type="button" data-img-right="${idx}" title="Sağa Taşı">→</button>
        <button type="button" class="is-del" data-img-remove="${idx}" title="Üründen Çıkar">Çıkar</button>
      </div>
    </div>
  `).join('');
}

function openProductEditor(product = null) {
  const isNew = !product;
  state.editingId = product ? product.id : null;
  state.editingProduct = product || null;
  state.editingIsNew = isNew;
  $('adm-ed-mode').textContent = isNew ? 'YENİ ÜRÜN EKLE' : `DÜZENLE · ${product.id}`;
  $('adm-ed-title').textContent = isNew ? 'Yeni Ürün Kartı' : trText(product.name);

  const catId = product?.cat || state.cats[0]?.id || 'tricone';
  $('ed-cat').value = catId;
  $('ed-code').value = trText(product?.code);
  $('ed-name-tr').value = trText(product?.name || '');
  $('ed-name-en').value = product?.name?.en && product.name.en !== product.name.tr ? product.name.en : '';
  $('ed-id').value = product?.id || '';
  $('ed-id').readOnly = !isNew;
  $('ed-desc').value = Array.isArray(product?.text) ? product.text.map((x) => trText(x)).join('\n\n') : '';

  renderEditorColumns(catId, product?.cols || {});

  state.draftSpecs = Array.isArray(product?.specs)
    ? product.specs.map(([l, v]) => [
        trText(l),
        trText(v),
        l && typeof l === 'object' ? (l.en || '') : '',
        v && typeof v === 'object' ? (v.en || '') : ''
      ])
    : [];
  renderEditorSpecs();

function renderEditorVideos() {
  $('ed-vid-count').textContent = String(state.draftVideos.length);
  const host = $('ed-videos-list');
  if (!state.draftVideos.length) {
    host.innerHTML = '<p class="adm-muted">Henüz ürün videosu eklenmedi.</p>';
    return;
  }
  host.innerHTML = state.draftVideos.map((v, idx) => `
    <div class="adm-vid-row">
      <input type="text" data-vid-title="${idx}" value="${esc(trText(v.title))}" placeholder="Video başlığı (opsiyonel)" />
      <input type="text" data-vid-url="${idx}" value="${esc(v.url)}" placeholder="/api/media/... video URL" />
      <div class="adm-row-actions">
        <button type="button" class="btn-ghost btn-sm" data-vid-up="${idx}" ${idx === 0 ? 'disabled' : ''}>↑</button>
        <button type="button" class="btn-danger btn-sm" data-vid-del="${idx}">Sil</button>
      </div>
    </div>
  `).join('');
}

  const imgs = Array.isArray(product?.imgs) ? product.imgs : [];
  const caps = Array.isArray(product?.caps) ? product.caps : [];
  state.draftImages = imgs.map((url, i) => ({
    url,
    cap: trText(caps[i] || ''),
    capEn: caps[i] && typeof caps[i] === 'object' ? (caps[i].en || '') : ''
  }));
  renderEditorGallery();

  const vids = Array.isArray(product?.videos) ? product.videos : [];
  state.draftVideos = vids.map((v) => ({
    url: v.url || '',
    poster: v.poster || '',
    title: { tr: trText(v.title), en: typeof v.title === 'object' ? (v.title.en || trText(v.title)) : trText(v.title) }
  }));
  renderEditorVideos();

  const liveLink = $('adm-ed-live-link');
  if (product?.id) {
    liveLink.href = `/urunler/?u=${encodeURIComponent(product.id)}`;
    liveLink.hidden = false;
  } else {
    liveLink.hidden = true;
  }
  $('adm-ed-delete').hidden = isNew;
  $('ed-upload-progress').hidden = true;
  $('ed-vid-progress').hidden = true;
  $('adm-editor').showModal();
}

/**
 * Resizes a photo in the browser before upload: the photo to at most 1800 px, a 960 px detail image and a
 * 320 px list thumbnail, all WebP (JPEG where the browser cannot encode WebP). The server rejects anything larger, so a file the
 * browser cannot decode (for example HEIC outside Safari) is refused here with a clear message instead of
 * being uploaded at full size.
 * @param {File} file
 * @returns {Promise<{ photo: File, mid: File, thumb: File }>}
 */
async function prepareImage(file) {
  let bitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error(`${file.name}: bu görsel biçimi açılamadı. Lütfen JPG, PNG veya WebP yükleyin.`);
  }
  const encode = async (maxDim, quality) => {
    const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    let blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/webp', quality));
    if (!blob || blob.type !== 'image/webp') blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality));
    if (!blob) throw new Error(`${file.name}: görsel işlenemedi.`);
    const ext = blob.type === 'image/webp' ? 'webp' : 'jpg';
    return new File([blob], `${file.name.replace(/\.[^.]+$/, '')}.${ext}`, { type: blob.type });
  };
  try {
    return { photo: await encode(1800, 0.86), mid: await encode(960, 0.8), thumb: await encode(320, 0.78) };
  } finally {
    bitmap.close();
  }
}

async function uploadSingleImage(rawFile, productId) {
  const { photo, mid, thumb } = await prepareImage(rawFile);
  const fd = new FormData();
  fd.append('file', photo);
  fd.append('mid', mid);
  fd.append('thumb', thumb);
  if (productId) fd.append('productId', productId);
  const res = await fetch('/api/admin/media', {
    method: 'POST',
    credentials: 'same-origin',
    body: fd
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `${rawFile.name} yüklenemedi`);
  }
  return data;
}

async function captureVideoPoster(file) {
  const objectUrl = URL.createObjectURL(file);
  const video = document.createElement('video');
  video.muted = true;
  video.playsInline = true;
  video.preload = 'metadata';
  video.src = objectUrl;
  try {
    await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('timeout')), 4000);
      video.addEventListener('loadeddata', () => { clearTimeout(timer); resolve(); }, { once: true });
      video.addEventListener('error', () => { clearTimeout(timer); reject(new Error('decode')); }, { once: true });
    });
    const seekTime = Math.min(0.5, (video.duration || 1) * 0.25);
    if (seekTime > 0 && Number.isFinite(seekTime)) {
      video.currentTime = seekTime;
      await new Promise((resolve) => {
        const t = setTimeout(resolve, 1500);
        video.addEventListener('seeked', () => { clearTimeout(t); resolve(); }, { once: true });
      });
    }
    const maxW = 960;
    const vw = video.videoWidth || 1280;
    const vh = video.videoHeight || 720;
    const scale = Math.min(1, maxW / Math.max(vw, vh));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(vw * scale));
    canvas.height = Math.max(1, Math.round(vh * scale));
    canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/webp', 0.8));
    if (!blob) return null;
    return new File([blob], `${file.name.replace(/\.[^.]+$/, '')}-poster.webp`, { type: 'image/webp' });
  } catch {
    return null;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

async function uploadSingleVideo(rawFile, productId) {
  if (rawFile.size > 25 * 1024 * 1024) {
    throw new Error(`${rawFile.name}: video 25 MB sınırını aşıyor. Önce optimize-media ile küçültün.`);
  }
  const poster = await captureVideoPoster(rawFile);
  const fd = new FormData();
  fd.append('file', rawFile);
  if (poster) fd.append('poster', poster);
  if (productId) fd.append('productId', productId);
  const res = await fetch('/api/admin/media', {
    method: 'POST',
    credentials: 'same-origin',
    body: fd
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `${rawFile.name} yüklenemedi`);
  }
  return data;
}

async function uploadBatchFiles(files, productId, progressEl, onEachUploaded) {
  const list = [...files].filter((f) => f.type.startsWith('image/') || f.type.startsWith('video/'));
  if (!list.length) return;
  progressEl.hidden = false;
  let uploaded = 0;
  const failed = [];

  for (let i = 0; i < list.length; i += 1) {
    const rawFile = list[i];
    progressEl.textContent = `Optimize ediliyor ve yükleniyor: ${i + 1} / ${list.length} (${rawFile.name})…`;
    try {
      const data = rawFile.type.startsWith('video/')
        ? await uploadSingleVideo(rawFile, productId)
        : await uploadSingleImage(rawFile, productId);
      uploaded += 1;
      if (onEachUploaded) onEachUploaded(data);
    } catch (err) {
      failed.push(err.message || rawFile.name); // keep going: one bad file must not stop the rest
    }
  }

  progressEl.textContent = `${uploaded} dosya başarıyla yüklendi.${failed.length ? ` Yüklenemeyenler: ${failed.join(' · ')}` : ''}`;
  if (!uploaded && failed.length) throw new Error(failed.join(' · '));
}

function openMediaPicker(onSelect, filterType = 'image') {
  pickerCallback = onSelect;
  const grid = $('adm-picker-grid');
  const items = state.mediaAssets.filter((a) => {
    if (filterType === 'video') return isVideoAsset(a);
    if (filterType === 'image') return !isVideoAsset(a);
    return true;
  });
  grid.innerHTML = items.length
    ? items.map((a) => `
        <button type="button" class="adm-pick-item" data-pick-url="${esc(a.url)}">
          ${isVideoAsset(a)
            ? `<video src="${esc(a.url)}" preload="metadata" muted playsinline></video>`
            : `<img src="${esc(resolveImgSrc(a.url))}" alt="" loading="lazy" />`}
          <span>${esc(a.filename)}</span>
        </button>
      `).join('')
    : '<p class="adm-muted">Bu türde henüz R2 medya kaydı yok.</p>';
  $('adm-picker').showModal();
}

function setAuthState(authenticated) {
  state.authenticated = authenticated;
  $('adm-login-view').hidden = authenticated;
  $('adm-app-view').hidden = !authenticated;
  $('adm-logout').hidden = !authenticated;
}

function bindEvents() {
  $('adm-login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const errEl = $('adm-login-err');
    errEl.hidden = true;
    const password = $('adm-password').value;
    try {
      await apiJson('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password })
      });
      $('adm-password').value = '';
      setAuthState(true);
      await refreshWorkspaceData();
      showToast('Yönetim paneline giriş yapıldı.');
    } catch (err) {
      errEl.textContent = err.message || 'Giriş başarısız.';
      errEl.hidden = false;
    }
  });

  $('adm-logout').addEventListener('click', async () => {
    await apiJson('/api/admin/logout', { method: 'POST' });
    setAuthState(false);
    showToast('Oturum kapatıldı.');
  });

  document.querySelectorAll('.adm-tab').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  $('adm-search').addEventListener('input', renderProductGrid);
  $('adm-cat-filter').addEventListener('change', renderProductGrid);
  $('adm-only-custom').addEventListener('change', renderProductGrid);
  $('adm-no-img')?.addEventListener('change', renderProductGrid);
  $('adm-new-btn').addEventListener('click', () => openProductEditor(null));
  $('adm-prod-sort-btn')?.addEventListener('click', () => {
    const selected = $('adm-cat-filter').value;
    const catId = selected && selected !== 'ALL' ? selected : state.cats[0]?.id;
    if (catId) cmsHandlers?.openProductOrderEditor?.(catId);
  });

  $('adm-grid').addEventListener('click', async (e) => {
    const featBtn = e.target.closest('[data-toggle-feat]');
    if (featBtn) {
      const productId = featBtn.dataset.toggleFeat;
      const cat = featBtn.dataset.featCat;
      try {
        const res = await apiJson('/api/admin/categories', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'toggle_featured_product', cat, productId })
        });
        await refreshWorkspaceData();
        showToast(res.featured ? 'Ürün kategorinin ana ürünü olarak işaretlendi.' : 'Ürün ana ürün listesinden çıkarıldı.');
      } catch (err) {
        showToast(err.message, true);
      }
      return;
    }
    const editId = e.target.closest('[data-edit]')?.dataset.edit;
    if (editId) {
      const p = state.products.find((x) => x.id === editId);
      if (p) openProductEditor(p);
      return;
    }
    const delId = e.target.closest('[data-del]')?.dataset.del;
    if (delId) {
      if (!window.confirm(`"${delId}" ürününü canlı katalogdan çıkarmak istediğinize emin misiniz?`)) return;
      try {
        await apiJson(`/api/admin/products?id=${encodeURIComponent(delId)}`, { method: 'DELETE' });
        await refreshWorkspaceData();
        showToast('Ürün canlı katalogdan çıkarıldı.');
      } catch (err) {
        showToast(err.message, true);
      }
      return;
    }
    const restoreId = e.target.closest('[data-restore]')?.dataset.restore;
    if (restoreId) {
      try {
        await apiJson('/api/admin/products', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'restore', id: restoreId })
        });
        await refreshWorkspaceData();
        showToast('Ürün tekrar yayına alındı.');
      } catch (err) {
        showToast(err.message, true);
      }
      return;
    }
    const hardDelId = e.target.closest('[data-hard-del]')?.dataset.hardDel;
    if (hardDelId) {
      if (!window.confirm(`"${hardDelId}" kaydını kalıcı olarak silmek istediğinize emin misiniz?`)) return;
      try {
        await apiJson(`/api/admin/products?id=${encodeURIComponent(hardDelId)}&hard=1`, { method: 'DELETE' });
        await refreshWorkspaceData();
        showToast('Kayıt kalıcı olarak silindi.');
      } catch (err) {
        showToast(err.message, true);
      }
    }
  });

  $('adm-media-grid').addEventListener('click', async (e) => {
    const copyUrl = e.target.closest('[data-copy-url]')?.dataset.copyUrl;
    if (copyUrl) {
      await navigator.clipboard.writeText(window.location.origin + copyUrl);
      showToast('Fotoğraf adresi kopyalandı.');
      return;
    }
    const delKey = e.target.closest('[data-del-media]')?.dataset.delMedia;
    if (delKey) {
      if (!window.confirm('Bu fotoğrafı R2 deposundan kalıcı olarak silmek istiyor musunuz?')) return;
      try {
        await apiJson(`/api/admin/media?key=${encodeURIComponent(delKey)}`, { method: 'DELETE' });
        await refreshWorkspaceData();
        showToast('Fotoğraf R2 deposundan silindi.');
      } catch (err) {
        showToast(err.message, true);
      }
    }
  });

  $('adm-lib-upload').addEventListener('change', async (e) => {
    try {
      await uploadBatchFiles(e.target.files, 'library', $('adm-lib-progress'));
      e.target.value = '';
      await refreshWorkspaceData();
      showToast('Fotoğraflar R2 deposuna yüklendi.');
    } catch (err) {
      showToast(err.message, true);
    }
  });

  /* Product Editor events */
  $('ed-cat').addEventListener('change', (e) => renderEditorColumns(e.target.value, {}));
  $('adm-ed-close').addEventListener('click', () => $('adm-editor').close());
  $('adm-ed-cancel').addEventListener('click', () => $('adm-editor').close());

  $('ed-add-spec').addEventListener('click', () => {
    state.draftSpecs.push(['', '']);
    renderEditorSpecs();
  });

  $('ed-specs-list').addEventListener('input', (e) => {
    const li = e.target.dataset.specLabel;
    const vi = e.target.dataset.specVal;
    if (li !== undefined) {
      state.draftSpecs[Number(li)][0] = e.target.value;
      state.draftSpecs[Number(li)][2] = '';
    }
    if (vi !== undefined) {
      state.draftSpecs[Number(vi)][1] = e.target.value;
      state.draftSpecs[Number(vi)][3] = '';
    }
  });

  $('ed-specs-list').addEventListener('click', (e) => {
    const idx = e.target.closest('[data-spec-del]')?.dataset.specDel;
    if (idx !== undefined) {
      state.draftSpecs.splice(Number(idx), 1);
      renderEditorSpecs();
    }
  });

  $('ed-gallery').addEventListener('input', (e) => {
    const idx = e.target.dataset.capIdx;
    if (idx !== undefined) {
      state.draftImages[Number(idx)].cap = e.target.value;
      state.draftImages[Number(idx)].capEn = '';
    }
  });

  $('ed-gallery').addEventListener('click', (e) => {
    const coverIdx = e.target.closest('[data-img-cover]')?.dataset.imgCover;
    if (coverIdx !== undefined) {
      const i = Number(coverIdx);
      const [item] = state.draftImages.splice(i, 1);
      state.draftImages.unshift(item);
      renderEditorGallery();
      return;
    }
    const leftIdx = e.target.closest('[data-img-left]')?.dataset.imgLeft;
    if (leftIdx !== undefined) {
      const i = Number(leftIdx);
      if (i > 0) {
        [state.draftImages[i - 1], state.draftImages[i]] = [state.draftImages[i], state.draftImages[i - 1]];
        renderEditorGallery();
      }
      return;
    }
    const rightIdx = e.target.closest('[data-img-right]')?.dataset.imgRight;
    if (rightIdx !== undefined) {
      const i = Number(rightIdx);
      if (i < state.draftImages.length - 1) {
        [state.draftImages[i + 1], state.draftImages[i]] = [state.draftImages[i], state.draftImages[i + 1]];
        renderEditorGallery();
      }
      return;
    }
    const remIdx = e.target.closest('[data-img-remove]')?.dataset.imgRemove;
    if (remIdx !== undefined) {
      state.draftImages.splice(Number(remIdx), 1);
      renderEditorGallery();
    }
  });

  const handleEditorFiles = async (files) => {
    const slug = $('ed-id').value.trim() || $('ed-name-tr').value.trim() || 'product';
    try {
      await uploadBatchFiles(files, slug, $('ed-upload-progress'), (res) => {
        state.draftImages.push({ url: res.url, cap: '' });
        renderEditorGallery();
      });
      await refreshWorkspaceData();
      showToast('Fotoğraflar ürüne eklendi.');
    } catch (err) {
      showToast(err.message, true);
    }
  };

  $('ed-file-input').addEventListener('change', async (e) => {
    await handleEditorFiles(e.target.files);
    e.target.value = '';
  });

  const dropzone = $('ed-dropzone');
  dropzone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropzone.classList.add('is-over');
  });
  dropzone.addEventListener('dragleave', () => dropzone.classList.remove('is-over'));
  dropzone.addEventListener('drop', async (e) => {
    e.preventDefault();
    dropzone.classList.remove('is-over');
    if (e.dataTransfer?.files?.length) {
      await handleEditorFiles(e.dataTransfer.files);
    }
  });

  $('ed-pick-library').addEventListener('click', () => {
    openMediaPicker((url) => {
      if (!state.draftImages.some((img) => img.url === url)) {
        state.draftImages.push({ url, cap: '' });
        renderEditorGallery();
      }
    }, 'image');
  });

  $('ed-videos-list')?.addEventListener('input', (e) => {
    const ti = e.target.dataset.vidTitle;
    const ui = e.target.dataset.vidUrl;
    if (ti !== undefined) {
      const val = e.target.value;
      state.draftVideos[Number(ti)].title = { tr: val, en: val };
    }
    if (ui !== undefined) {
      state.draftVideos[Number(ui)].url = e.target.value.trim();
    }
  });

  $('ed-videos-list')?.addEventListener('click', (e) => {
    const upIdx = e.target.closest('[data-vid-up]')?.dataset.vidUp;
    if (upIdx !== undefined) {
      const i = Number(upIdx);
      if (i > 0) {
        [state.draftVideos[i - 1], state.draftVideos[i]] = [state.draftVideos[i], state.draftVideos[i - 1]];
        renderEditorVideos();
      }
      return;
    }
    const delIdx = e.target.closest('[data-vid-del]')?.dataset.vidDel;
    if (delIdx !== undefined) {
      state.draftVideos.splice(Number(delIdx), 1);
      renderEditorVideos();
    }
  });

  $('ed-vid-pick')?.addEventListener('click', () => {
    openMediaPicker((url) => {
      if (!state.draftVideos.some((v) => v.url === url)) {
        state.draftVideos.push({ url, poster: '', title: { tr: '', en: '' } });
        renderEditorVideos();
      }
    }, 'video');
  });

  $('ed-vid-file')?.addEventListener('change', async (e) => {
    const files = e.target.files;
    e.target.value = '';
    if (!files?.length) return;
    const slug = $('ed-id').value.trim() || $('ed-name-tr').value.trim() || 'product';
    try {
      await uploadBatchFiles(files, slug, $('ed-vid-progress'), (res) => {
        state.draftVideos.push({ url: res.url, poster: res.posterUrl || '', title: { tr: '', en: '' } });
        renderEditorVideos();
      });
      await refreshWorkspaceData();
      showToast('Videolar ürüne eklendi.');
    } catch (err) {
      showToast(err.message, true);
    }
  });

  $('adm-pick-close').addEventListener('click', () => $('adm-picker').close());
  $('adm-picker-grid').addEventListener('click', (e) => {
    const url = e.target.closest('[data-pick-url]')?.dataset.pickUrl;
    if (!url) return;
    if (pickerCallback) pickerCallback(url);
    $('adm-picker').close();
  });

  $('adm-ed-delete').addEventListener('click', async () => {
    if (!state.editingId) return;
    if (!window.confirm(`"${state.editingId}" ürününü canlı katalogdan çıkarmak istiyor musunuz?`)) return;
    try {
      await apiJson(`/api/admin/products?id=${encodeURIComponent(state.editingId)}`, { method: 'DELETE' });
      $('adm-editor').close();
      await refreshWorkspaceData();
      showToast('Ürün canlı katalogdan çıkarıldı.');
    } catch (err) {
      showToast(err.message, true);
    }
  });

  $('adm-rfqs-list')?.addEventListener('change', async (e) => {
    const id = e.target.dataset.rfqStatus;
    if (!id) return;
    try {
      await apiJson('/api/admin/rfq', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: Number(id), status: e.target.value })
      });
      await refreshWorkspaceData();
      showToast('Teklif durumu güncellendi.');
    } catch (err) {
      showToast(err.message, true);
    }
  });

  $('adm-rfqs-list')?.addEventListener('click', async (e) => {
    const delId = e.target.closest('[data-rfq-del]')?.dataset.rfqDel;
    if (!delId) return;
    if (!window.confirm('Bu teklif talebini silmek istiyor musunuz?')) return;
    try {
      await apiJson(`/api/admin/rfq?id=${encodeURIComponent(delId)}`, { method: 'DELETE' });
      await refreshWorkspaceData();
      showToast('Teklif kaydı silindi.');
    } catch (err) {
      showToast(err.message, true);
    }
  });

  $('adm-ed-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const orig = state.editingProduct;
    const cols = {};
    $('ed-cols-grid').querySelectorAll('[data-col-key]').forEach((inp) => {
      const key = inp.dataset.colKey;
      const val = inp.value.trim();
      const origCol = orig?.cols?.[key];
      if (origCol && typeof origCol === 'object' && origCol.en && origCol.en !== origCol.tr) {
        cols[key] = val === origCol.tr ? { tr: val, en: origCol.en } : val;
      } else {
        cols[key] = val;
      }
    });

    const descRaw = $('ed-desc').value.trim();
    const enByTr = new Map((Array.isArray(orig?.text) ? orig.text : [])
      .filter((p) => p && typeof p === 'object' && p.en && p.en !== p.tr)
      .map((p) => [p.tr, p.en]));
    const text = descRaw
      ? descRaw.split(/\n{2,}/).map((p) => {
          const tr = p.trim();
          return enByTr.has(tr) ? { tr, en: enByTr.get(tr) } : tr;
        }).filter(Boolean)
      : [];

    const specs = state.draftSpecs
      .filter(([l, v]) => String(l || '').trim() || String(v || '').trim())
      .map(([l, v, lEn, vEn]) => [
        lEn && lEn !== l ? { tr: l.trim(), en: lEn } : l.trim(),
        vEn && vEn !== v ? { tr: v.trim(), en: vEn } : v.trim()
      ]);

    const payload = {
      id: $('ed-id').value.trim() || undefined,
      isNew: Boolean(state.editingIsNew),
      cat: $('ed-cat').value,
      code: $('ed-code').value.trim(),
      nameTr: $('ed-name-tr').value.trim(),
      nameEn: $('ed-name-en').value.trim(),
      cols,
      text,
      specs,
      imgs: state.draftImages.map((x) => x.url),
      caps: state.draftImages.map((x) => (x.capEn && x.capEn !== x.cap ? { tr: x.cap || '', en: x.capEn } : (x.cap || ''))),
      related: Array.isArray(orig?.related) ? orig.related : undefined,
      videos: state.draftVideos.filter((v) => v.url && v.url.trim())
    };

    try {
      const res = await apiJson('/api/admin/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      $('adm-editor').close();
      await refreshWorkspaceData();
      showToast(`"${res.id}" kaydedildi ve canlı katalogda güncellendi.`);
    } catch (err) {
      showToast(err.message, true);
    }
  });
}

async function boot() {
  bindEvents();
  cmsHandlers = initCmsAdmin({
    state,
    $,
    esc,
    trText,
    resolveImgSrc,
    apiJson,
    showToast,
    refreshWorkspaceData,
    uploadSingleImage,
    uploadSingleVideo,
    openMediaPicker
  });
  try {
    const sess = await apiJson('/api/admin/session');
    if (sess.authenticated) {
      setAuthState(true);
      await refreshWorkspaceData();
    } else {
      setAuthState(false);
    }
  } catch (err) {
    setAuthState(false);
    const errEl = $('adm-login-err');
    errEl.textContent = err.message || 'Yönetim servisine ulaşılamadı.';
    errEl.hidden = false;
  }
}

boot();
