/**
 * Created by 11Hopem
 * Copyright (c) 2026 11Hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

import { STRINGS } from '../site.i18n.js?v=20261212a';
import { CMS_TEXT_GROUPS } from './cms-fields.js?v=20261209a';

function cleanHeroDefault(val) {
  const s = String(val || '');
  if (!/<span\b/i.test(s)) return s;
  return s
    .replace(/<\/span>\s*<span>/gi, '\n')
    .replace(/<\/?span[^>]*>/gi, '')
    .trim();
}

function getFieldDefault(key, lang) {
  const raw = STRINGS[lang]?.[key] ?? STRINGS.tr?.[key] ?? '';
  return key === 'hero.title' ? cleanHeroDefault(raw) : String(raw);
}

function parseDimensionMm(rawText) {
  const s = String(rawText || '').trim();
  if (!s || s === '—') return null;

  const mmMatch = s.match(/(\d+(?:[.,]\d+)?)\s*mm\b/i);
  if (mmMatch) {
    const val = Number(mmMatch[1].replace(',', '.'));
    return Number.isFinite(val) && val > 0 ? val : null;
  }

  const mixedIn = s.match(/(\d+)\s+(\d+)\s*\/\s*(\d+)\s*[″"]/);
  if (mixedIn) {
    const val = (Number(mixedIn[1]) + Number(mixedIn[2]) / Number(mixedIn[3])) * 25.4;
    return Number.isFinite(val) && val > 0 ? val : null;
  }

  const fracIn = s.match(/(\d+)\s*\/\s*(\d+)\s*[″"]/);
  if (fracIn) {
    const val = (Number(fracIn[1]) / Number(fracIn[2])) * 25.4;
    return Number.isFinite(val) && val > 0 ? val : null;
  }

  const decIn = s.match(/(\d+(?:[.,]\d+)?)\s*[″"]/);
  if (decIn) {
    const val = Number(decIn[1].replace(',', '.')) * 25.4;
    return Number.isFinite(val) && val > 0 ? val : null;
  }

  const plainNum = s.match(/^(\d+(?:[.,]\d+)?)\s*\*?$/);
  if (plainNum) {
    const val = Number(plainNum[1].replace(',', '.'));
    return Number.isFinite(val) && val > 0 ? val : null;
  }

  return null;
}

function extractProductSizeMm(product, trTextFn) {
  const cols = product?.cols || {};
  const candidates = [
    trTextFn(cols.mm),
    trTextFn(cols.od),
    trTextFn(cols.size),
    trTextFn(cols.bitrange),
    trTextFn(product?.name),
    trTextFn(product?.code)
  ];
  for (const val of candidates) {
    const parsed = parseDimensionMm(val);
    if (parsed !== null) return parsed;
  }
  return null;
}

function moveArrayItem(list, fromIdx, toIdx) {
  if (!Array.isArray(list) || fromIdx < 0 || fromIdx >= list.length) return false;
  const clamped = Math.max(0, Math.min(list.length - 1, toIdx));
  if (clamped === fromIdx) return false;
  const [item] = list.splice(fromIdx, 1);
  list.splice(clamped, 0, item);
  return true;
}

function wireDragReorder(container, cardSelector, getIdx, onMove) {
  if (!container) return;
  let dragFrom = null;

  container.addEventListener('dragstart', (e) => {
    const card = e.target.closest(cardSelector);
    if (!card) return;
    dragFrom = getIdx(card);
    if (!Number.isInteger(dragFrom)) {
      dragFrom = null;
      return;
    }
    card.classList.add('is-dragging');
    if (e.dataTransfer) {
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', String(dragFrom));
    }
  });

  container.addEventListener('dragover', (e) => {
    if (dragFrom === null) return;
    const card = e.target.closest(cardSelector);
    if (!card) return;
    e.preventDefault();
    container.querySelectorAll('.is-drag-over').forEach((el) => el.classList.remove('is-drag-over'));
    card.classList.add('is-drag-over');
  });

  container.addEventListener('drop', (e) => {
    const card = e.target.closest(cardSelector);
    if (!card || dragFrom === null) return;
    e.preventDefault();
    const toIdx = getIdx(card);
    container.querySelectorAll('.is-drag-over, .is-dragging').forEach((el) => {
      el.classList.remove('is-drag-over', 'is-dragging');
    });
    const from = dragFrom;
    dragFrom = null;
    if (Number.isInteger(toIdx) && toIdx !== from) {
      onMove(from, toIdx);
    }
  });

  container.addEventListener('dragend', () => {
    dragFrom = null;
    container.querySelectorAll('.is-drag-over, .is-dragging').forEach((el) => {
      el.classList.remove('is-drag-over', 'is-dragging');
    });
  });
}

/**
 * Initializes dynamic CMS tabs and dialogs in the admin panel.
 * @param {Record<string, any>} ctx
 */
export function initCmsAdmin(ctx) {
  const {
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
  } = ctx;

  let draftCatCols = [];
  let editingCatId = null;
  let featCatId = null;
  let draftFeaturedIds = [];
  let orderCatId = null;
  let draftOrderIds = [];
  let catOrderSaveTimer = null;
  let editingCustomSecId = null;
  let editingVideoIdx = null;

  /* ---------------- Categories & Featured Primary Products ---------------- */

  function setCatOrderStatus(msg = '') {
    const el = $('adm-cat-order-status');
    if (!el) return;
    el.textContent = msg;
    el.hidden = !msg;
  }

  async function persistCategoryOrder(silent = false) {
    if (catOrderSaveTimer) {
      window.clearTimeout(catOrderSaveTimer);
      catOrderSaveTimer = null;
    }
    try {
      setCatOrderStatus('Kaydediliyor…');
      await apiJson('/api/admin/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'reorder', order: state.cats.map((c) => c.id) })
      });
      await refreshWorkspaceData();
      setCatOrderStatus('✓ Sıralama yayında');
      if (!silent) showToast('Kategori sırası yayınlandı.');
    } catch (err) {
      setCatOrderStatus('');
      showToast(err.message, true);
    }
  }

  function scheduleCategoryOrderSave() {
    setCatOrderStatus('Otomatik kaydediliyor…');
    if (catOrderSaveTimer) window.clearTimeout(catOrderSaveTimer);
    catOrderSaveTimer = window.setTimeout(() => {
      persistCategoryOrder(true);
    }, 700);
  }

  function renderCategoriesPanel() {
    const list = $('adm-cat-list');
    if (!list) return;
    if (!state.cats.length) {
      list.innerHTML = '<p class="adm-muted">Henüz kategori yok.</p>';
      return;
    }

    const total = state.cats.length;
    list.innerHTML = state.cats
      .map((c, idx) => {
        const thumb = c.img ? resolveImgSrc(c.img) : '';
        const featCount = Array.isArray(c.featuredIds) ? c.featuredIds.length : 0;
        return `
          <article class="adm-row-card${c.isHidden ? ' is-hidden-item' : ''}" draggable="true" data-cat-idx="${idx}" data-cat-id="${esc(c.id)}">
            <div class="adm-row-left">
              <span class="adm-drag-handle" title="Sürükle bırak ile taşı">⠿</span>
              <input type="number" class="adm-pos-input" min="1" max="${total}" value="${idx + 1}" data-cat-pos="${idx}" aria-label="${esc(trText(c.name))} sıra numarası" />
              ${thumb ? `<img class="adm-row-thumb" src="${esc(thumb)}" alt="" />` : '<span class="adm-row-nothumb">FOTO YOK</span>'}
              <div class="adm-row-meta">
                <strong>${esc(trText(c.name))}</strong>
                <small>
                  <code>${esc(c.id)}</code> · ${c.count || 0} ürün
                  · <span class="adm-pill is-star">★ ${featCount} ana ürün</span>
                  ${c.hasCustomOrder ? '<span class="adm-pill">↕ Özel ürün sırası</span>' : ''}
                  ${c.isHidden ? '<span class="adm-pill is-warn">Gizli</span>' : '<span class="adm-pill">Yayında</span>'}
                </small>
              </div>
            </div>
            <div class="adm-row-actions">
              <button type="button" class="btn-ghost btn-sm" data-cat-top="${idx}" ${idx === 0 ? 'disabled' : ''}>En Üste</button>
              <button type="button" class="btn-ghost btn-sm" data-cat-up="${idx}" ${idx === 0 ? 'disabled' : ''}>↑</button>
              <button type="button" class="btn-ghost btn-sm" data-cat-down="${idx}" ${idx === total - 1 ? 'disabled' : ''}>↓</button>
              <button type="button" class="btn-ghost btn-sm" data-cat-bottom="${idx}" ${idx === total - 1 ? 'disabled' : ''}>En Alta</button>
              <button type="button" class="btn-ghost btn-sm" data-cat-order="${esc(c.id)}">↕ Ürünleri Sırala</button>
              <button type="button" class="btn-ghost btn-sm" data-cat-feat="${esc(c.id)}">★ Ana Ürünler</button>
              <button type="button" class="btn-ghost btn-sm" data-cat-edit="${esc(c.id)}">Düzenle</button>
            </div>
          </article>
        `;
      })
      .join('');
  }

  function renderCategoryColumnsEditor() {
    const host = $('cat-ed-cols');
    if (!host) return;
    if (!draftCatCols.length) {
      host.innerHTML = '<p class="adm-muted">Sütun yok; "+ Sütun Ekle" ile tablo sütunu ekleyin.</p>';
      return;
    }
    host.innerHTML = draftCatCols
      .map(
        (col, idx) => `
      <div class="adm-spec-row">
        <input type="text" data-ccol-key="${idx}" value="${esc(col.key)}" placeholder="Anahtar (ör. size)" />
        <input type="text" data-ccol-tr="${idx}" value="${esc(trText(col.label))}" placeholder="Başlık TR (ör. Ölçü)" />
        <button type="button" class="btn-danger btn-sm" data-ccol-del="${idx}">Sil</button>
      </div>
    `
      )
      .join('');
  }

  function openCategoryEditor(cat = null) {
    const isNew = !cat;
    editingCatId = cat ? cat.id : null;
    $('adm-cat-ed-mode').textContent = isNew ? 'YENİ KATEGORİ EKLE' : `KATEGORİ DÜZENLE · ${cat.id}`;
    $('adm-cat-ed-title').textContent = isNew ? 'Yeni Ürün Kategorisi' : trText(cat.name);

    $('cat-ed-id').value = cat?.id || '';
    $('cat-ed-id').readOnly = !isNew;
    $('cat-ed-name-tr').value = trText(cat?.name || '');
    $('cat-ed-name-en').value = cat?.name?.en && cat.name.en !== cat.name.tr ? cat.name.en : '';
    $('cat-ed-intro-tr').value = trText(cat?.intro || '');
    $('cat-ed-intro-en').value = cat?.intro?.en && cat.intro.en !== cat.intro.tr ? cat.intro.en : '';
    $('cat-ed-img').value = cat?.img || '';
    $('cat-ed-hidden').checked = Boolean(cat?.isHidden);

    draftCatCols = Array.isArray(cat?.cols) && cat.cols.length
      ? cat.cols.map((c) => ({ key: c.key, label: { ...(typeof c.label === 'object' ? c.label : { tr: c.label, en: c.label }) } }))
      : [
          { key: 'code', label: { tr: 'Model / kod', en: 'Model / code' } },
          { key: 'size', label: { tr: 'Ölçü', en: 'Size' } }
        ];
    renderCategoryColumnsEditor();

    $('adm-cat-ed-delete').hidden = isNew || !cat?._custom;
    $('adm-cat-editor').showModal();
  }

  function renderFeaturedEditor() {
    const catProducts = state.products.filter((p) => p.cat === featCatId);
    const byId = new Map(catProducts.map((p) => [p.id, p]));
    const selectedHost = $('adm-feat-selected');
    const selectedSet = new Set(draftFeaturedIds);

    if (!draftFeaturedIds.length) {
      selectedHost.innerHTML = '<p class="adm-muted">Henüz ana ürün seçilmedi. Aşağıdaki listeden "+ Ana Ürün Yap" ile ekleyin.</p>';
    } else {
      selectedHost.innerHTML = draftFeaturedIds
        .map((pid, idx) => {
          const p = byId.get(pid);
          if (!p) return '';
          const thumb = p.imgs?.[0] ? resolveImgSrc(p.imgs[0]) : '';
          return `
            <div class="adm-row-card">
              <div class="adm-row-left">
                <span class="adm-row-order">#${idx + 1}</span>
                ${thumb ? `<img class="adm-row-thumb" src="${esc(thumb)}" alt="" />` : '<span class="adm-row-nothumb">FOTO YOK</span>'}
                <div class="adm-row-meta">
                  <strong>${esc(trText(p.name))}</strong>
                  <small>${esc(trText(p.code) || p.id)}</small>
                </div>
              </div>
              <div class="adm-row-actions">
                <button type="button" class="btn-ghost btn-sm" data-feat-top="${idx}" ${idx === 0 ? 'disabled' : ''}>En Üste</button>
                <button type="button" class="btn-ghost btn-sm" data-feat-up="${idx}" ${idx === 0 ? 'disabled' : ''}>↑</button>
                <button type="button" class="btn-ghost btn-sm" data-feat-down="${idx}" ${idx === draftFeaturedIds.length - 1 ? 'disabled' : ''}>↓</button>
                <button type="button" class="btn-danger btn-sm" data-feat-rem="${idx}">Çıkar</button>
              </div>
            </div>
          `;
        })
        .join('');
    }

    const q = ($('adm-feat-search').value || '').trim().toLowerCase();
    const pool = catProducts.filter((p) => {
      if (selectedSet.has(p.id)) return false;
      if (!q) return true;
      return `${p.id} ${trText(p.code)} ${trText(p.name)}`.toLowerCase().includes(q);
    });

    const poolHost = $('adm-feat-pool');
    if (!pool.length) {
      poolHost.innerHTML = '<p class="adm-muted">Listelenecek başka ürün yok.</p>';
    } else {
      poolHost.innerHTML = pool
        .slice(0, 80)
        .map((p) => {
          const thumb = p.imgs?.[0] ? resolveImgSrc(p.imgs[0]) : '';
          return `
            <div class="adm-row-card">
              <div class="adm-row-left">
                ${thumb ? `<img class="adm-row-thumb" src="${esc(thumb)}" alt="" />` : '<span class="adm-row-nothumb">FOTO YOK</span>'}
                <div class="adm-row-meta">
                  <strong>${esc(trText(p.name))}</strong>
                  <small>${esc(trText(p.code) || p.id)}</small>
                </div>
              </div>
              <div class="adm-row-actions">
                <button type="button" class="btn-ghost btn-sm" data-feat-add="${esc(p.id)}">+ Ana Ürün Yap</button>
              </div>
            </div>
          `;
        })
        .join('');
    }
  }

  function openFeaturedEditor(catId) {
    const cat = state.cats.find((c) => c.id === catId);
    if (!cat) return;
    featCatId = catId;
    draftFeaturedIds = Array.isArray(cat.featuredIds) ? [...cat.featuredIds] : [];
    $('adm-feat-title').textContent = `${trText(cat.name)} — Ana Ürünler`;
    $('adm-feat-search').value = '';
    renderFeaturedEditor();
    $('adm-feat-editor').showModal();
  }

  /* ---------------- Per-Category Product Display Order ---------------- */

  function renderOrderCategoryOptions() {
    const sel = $('adm-order-cat');
    if (!sel) return;
    sel.innerHTML = state.cats
      .map((c) => `<option value="${esc(c.id)}">${esc(trText(c.name))} (${c.count || 0})</option>`)
      .join('');
    if (orderCatId) sel.value = orderCatId;
  }

  function formatProductSizeMeta(product) {
    const parts = [];
    const size = trText(product?.cols?.size);
    const mm = trText(product?.cols?.mm);
    const od = trText(product?.cols?.od);
    const code = trText(product?.code);
    if (size && size !== '—') parts.push(size);
    if (mm && mm !== '—' && !size.includes(mm)) parts.push(`${mm} mm`);
    if (od && od !== '—') parts.push(od);
    if (code && code !== '—') parts.push(code);
    return parts.join(' · ') || product.id;
  }

  function renderProductOrderEditor() {
    const list = $('adm-order-list');
    if (!list) return;
    const catProducts = state.products.filter((p) => p.cat === orderCatId);
    const byId = new Map(catProducts.map((p) => [p.id, p]));
    const q = ($('adm-ord-search')?.value || '').trim().toLowerCase();
    const total = draftOrderIds.length;

    const visibleRows = draftOrderIds
      .map((pid, idx) => ({ pid, idx, p: byId.get(pid) }))
      .filter(({ p }) => {
        if (!p) return false;
        if (!q) return true;
        const hay = `${p.id} ${trText(p.name)} ${formatProductSizeMeta(p)}`.toLowerCase();
        return hay.includes(q);
      });

    if (!visibleRows.length) {
      list.innerHTML = '<p class="adm-muted">Bu kategoride listelenecek ürün bulunamadı.</p>';
      return;
    }

    list.innerHTML = visibleRows
      .map(({ p, idx }) => {
        const thumb = p.imgs?.[0] ? resolveImgSrc(p.imgs[0]) : '';
        return `
          <div class="adm-row-card" draggable="true" data-ord-idx="${idx}">
            <div class="adm-row-left">
              <span class="adm-drag-handle" title="Sürükle bırak ile taşı">⠿</span>
              <input type="number" class="adm-pos-input" min="1" max="${total}" value="${idx + 1}" data-ord-pos="${idx}" aria-label="${esc(trText(p.name))} sıra numarası" />
              ${thumb ? `<img class="adm-row-thumb" src="${esc(thumb)}" alt="" />` : '<span class="adm-row-nothumb">FOTO YOK</span>'}
              <div class="adm-row-meta">
                <strong>${esc(trText(p.name))}</strong>
                <small>
                  ${esc(formatProductSizeMeta(p))}
                  ${p._featured ? ' · <span class="adm-pill is-star">★ Ana Ürün</span>' : ''}
                </small>
              </div>
            </div>
            <div class="adm-row-actions">
              <button type="button" class="btn-ghost btn-sm" data-ord-top="${idx}" ${idx === 0 ? 'disabled' : ''}>En Üste</button>
              <button type="button" class="btn-ghost btn-sm" data-ord-up="${idx}" ${idx === 0 ? 'disabled' : ''}>↑</button>
              <button type="button" class="btn-ghost btn-sm" data-ord-down="${idx}" ${idx === total - 1 ? 'disabled' : ''}>↓</button>
              <button type="button" class="btn-ghost btn-sm" data-ord-bottom="${idx}" ${idx === total - 1 ? 'disabled' : ''}>En Alta</button>
            </div>
          </div>
        `;
      })
      .join('');
  }

  function loadOrderDraftForCategory(catId) {
    const cat = state.cats.find((c) => c.id === catId) || state.cats[0];
    if (!cat) return;
    orderCatId = cat.id;
    draftOrderIds = state.products.filter((p) => p.cat === cat.id).map((p) => p.id);
    $('adm-order-title').textContent = `${trText(cat.name)} — Ürün Sıralaması (${draftOrderIds.length} ürün)`;
    if ($('adm-ord-search')) $('adm-ord-search').value = '';
    renderOrderCategoryOptions();
    renderProductOrderEditor();
  }

  function openProductOrderEditor(catId) {
    loadOrderDraftForCategory(catId);
    $('adm-order-editor').showModal();
  }

  function sortDraftOrder(mode) {
    const catProducts = state.products.filter((p) => p.cat === orderCatId);
    const byId = new Map(catProducts.map((p) => [p.id, p]));
    if (mode === 'reverse') {
      draftOrderIds.reverse();
      renderProductOrderEditor();
      return;
    }

    const indexed = draftOrderIds.map((pid, origIdx) => {
      const p = byId.get(pid);
      return {
        pid,
        origIdx,
        name: trText(p?.name || pid),
        sizeMm: extractProductSizeMm(p, trText)
      };
    });

    if (mode === 'size-asc' || mode === 'size-desc') {
      const dir = mode === 'size-asc' ? 1 : -1;
      indexed.sort((a, b) => {
        if (a.sizeMm === null && b.sizeMm === null) return a.origIdx - b.origIdx;
        if (a.sizeMm === null) return 1;
        if (b.sizeMm === null) return -1;
        if (a.sizeMm !== b.sizeMm) return (a.sizeMm - b.sizeMm) * dir;
        return a.origIdx - b.origIdx;
      });
    } else if (mode === 'name-asc' || mode === 'name-desc') {
      const dir = mode === 'name-asc' ? 1 : -1;
      indexed.sort((a, b) => a.name.localeCompare(b.name, 'tr', { numeric: true }) * dir || (a.origIdx - b.origIdx));
    }

    draftOrderIds = indexed.map((item) => item.pid);
    renderProductOrderEditor();
  }

  /* ---------------- Homepage Layout & Custom Sections ---------------- */

  function renderLayoutPanel() {
    const list = $('adm-layout-list');
    if (!list) return;
    const sections = state.layout?.sections || [];
    if (!sections.length) {
      list.innerHTML = '<p class="adm-muted">Sayfa düzeni yükleniyor…</p>';
      return;
    }

    list.innerHTML = sections
      .map((sec, idx) => {
        const isVis = sec.visible !== false;
        return `
          <article class="adm-row-card${isVis ? '' : ' is-hidden-item'}">
            <div class="adm-row-left">
              <span class="adm-row-order">#${idx + 1}</span>
              <div class="adm-row-meta">
                <strong>${esc(sec.label || sec.id)}</strong>
                <small>
                  <code>#${esc(sec.id)}</code>
                  ${sec.isCustom ? '<span class="adm-pill is-custom">Özel Alan</span>' : ''}
                  ${isVis ? '<span class="adm-pill">Görünür</span>' : '<span class="adm-pill is-warn">Gizli</span>'}
                </small>
              </div>
            </div>
            <div class="adm-row-actions">
              <button type="button" class="btn-ghost btn-sm" data-sec-top="${idx}" ${idx === 0 ? 'disabled' : ''}>En Üste Taşı</button>
              <button type="button" class="btn-ghost btn-sm" data-sec-up="${idx}" ${idx === 0 ? 'disabled' : ''}>↑</button>
              <button type="button" class="btn-ghost btn-sm" data-sec-down="${idx}" ${idx === sections.length - 1 ? 'disabled' : ''}>↓</button>
              <button type="button" class="btn-ghost btn-sm" data-sec-toggle="${idx}">${isVis ? 'Gizle' : 'Göster'}</button>
              ${sec.isCustom ? `<button type="button" class="btn-ghost btn-sm" data-csec-edit="${esc(sec.id)}">Düzenle</button>` : ''}
              ${sec.isCustom ? `<button type="button" class="btn-danger btn-sm" data-csec-del="${esc(sec.id)}">Sil</button>` : ''}
            </div>
          </article>
        `;
      })
      .join('');
  }

  function openCustomSectionEditor(customSec = null) {
    editingCustomSecId = customSec ? customSec.id : null;
    $('adm-csec-title').textContent = customSec ? `Özel Alanı Düzenle · ${customSec.id}` : 'Yeni Özel Sayfa Alanı Ekle';
    $('csec-title-tr').value = customSec?.title?.tr || '';
    $('csec-title-en').value = customSec?.title?.en && customSec.title.en !== customSec.title.tr ? customSec.title.en : '';
    $('csec-lede-tr').value = customSec?.lede?.tr || '';
    $('csec-lede-en').value = customSec?.lede?.en && customSec.lede.en !== customSec.lede.tr ? customSec.lede.en : '';
    $('csec-body-tr').value = customSec?.body?.tr || '';
    $('csec-body-en').value = customSec?.body?.en && customSec.body.en !== customSec.body.tr ? customSec.body.en : '';
    $('csec-lith').value = customSec?.lith || 'medium';
    $('csec-img').value = customSec?.img || '';
    $('csec-cta-tr').value = customSec?.ctaLabel?.tr || '';
    $('csec-cta-en').value = customSec?.ctaLabel?.en && customSec.ctaLabel.en !== customSec.ctaLabel.tr ? customSec.ctaLabel.en : '';
    $('csec-cta-url').value = customSec?.ctaUrl || '';
    $('adm-custom-sec-editor').showModal();
  }

  /* ---------------- Site Texts Editor ---------------- */

  function renderTextGroupFilter() {
    const sel = $('adm-text-group');
    if (!sel || sel.options.length > 1) return;
    sel.innerHTML =
      '<option value="ALL">Tüm Bölümler</option>' +
      CMS_TEXT_GROUPS.map((g) => `<option value="${esc(g.id)}">${esc(g.label)}</option>`).join('');
  }

  function renderTextsPanel() {
    renderTextGroupFilter();
    const list = $('adm-texts-list');
    if (!list) return;

    const query = ($('adm-text-search')?.value || '').trim().toLowerCase();
    const groupFilter = $('adm-text-group')?.value || 'ALL';
    const onlyChanged = $('adm-text-only-changed')?.checked;
    const overrides = state.texts || {};

    const blocks = [];
    for (const grp of CMS_TEXT_GROUPS) {
      if (groupFilter !== 'ALL' && grp.id !== groupFilter) continue;
      for (const f of grp.fields) {
        const ov = overrides[f.key];
        const isEdited = Boolean(ov);
        if (onlyChanged && !isEdited) continue;

        const trVal = ov?.tr ?? getFieldDefault(f.key, 'tr');
        const enVal = ov?.en ?? getFieldDefault(f.key, 'en');

        if (query) {
          const hay = `${f.key} ${f.label} ${grp.label} ${trVal} ${enVal}`.toLowerCase();
          if (!hay.includes(query)) continue;
        }

        const tag = f.type === 'textarea' ? 'textarea' : 'input';
        const inputHtml = (langCode, label, val) =>
          tag === 'textarea'
            ? `<label><span>${label}</span><textarea rows="2" data-txt-key="${esc(f.key)}" data-txt-lang="${langCode}">${esc(val)}</textarea></label>`
            : `<label><span>${label}</span><input type="text" data-txt-key="${esc(f.key)}" data-txt-lang="${langCode}" value="${esc(val)}" /></label>`;

        blocks.push(`
          <article class="adm-text-card${isEdited ? ' is-edited' : ''}" data-text-card="${esc(f.key)}">
            <div class="adm-text-head">
              <div>
                <strong>${esc(f.label)}</strong>
                <small class="adm-muted"> · ${esc(grp.label)}</small>
                ${isEdited ? ' <span class="adm-pill">Özelleştirildi</span>' : ''}
              </div>
              <div class="adm-row-actions">
                <code>${esc(f.key)}</code>
                ${isEdited ? `<button type="button" class="btn-ghost btn-sm" data-txt-reset="${esc(f.key)}">Sıfırla</button>` : ''}
              </div>
            </div>
            <div class="adm-text-langs">
              ${inputHtml('tr', 'Türkçe (TR)', trVal)}
              ${inputHtml('en', 'İngilizce (EN)', enVal)}
            </div>
          </article>
        `);
      }
    }

    list.innerHTML = blocks.length
      ? blocks.join('')
      : '<p class="adm-muted">Aramayla eşleşen site yazısı bulunamadı.</p>';
  }

  /* ---------------- Event Bindings ---------------- */

  $('adm-cat-new-btn')?.addEventListener('click', () => openCategoryEditor(null));
  $('adm-cat-ed-close')?.addEventListener('click', () => $('adm-cat-editor').close());
  $('adm-cat-ed-cancel')?.addEventListener('click', () => $('adm-cat-editor').close());

  $('cat-ed-add-col')?.addEventListener('click', () => {
    draftCatCols.push({ key: '', label: { tr: '', en: '' } });
    renderCategoryColumnsEditor();
  });

  $('cat-ed-cols')?.addEventListener('input', (e) => {
    const ki = e.target.dataset.ccolKey;
    const ti = e.target.dataset.ccolTr;
    if (ki !== undefined) draftCatCols[Number(ki)].key = e.target.value;
    if (ti !== undefined) {
      const val = e.target.value;
      draftCatCols[Number(ti)].label = { tr: val, en: val };
    }
  });

  $('cat-ed-cols')?.addEventListener('click', (e) => {
    const idx = e.target.closest('[data-ccol-del]')?.dataset.ccolDel;
    if (idx !== undefined) {
      draftCatCols.splice(Number(idx), 1);
      renderCategoryColumnsEditor();
    }
  });

  $('cat-ed-pick-img')?.addEventListener('click', () => {
    openMediaPicker((url) => {
      $('cat-ed-img').value = url;
    });
  });

  $('cat-ed-clear-img')?.addEventListener('click', () => {
    $('cat-ed-img').value = '';
  });

  $('cat-ed-upload')?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const res = await uploadSingleImage(file, $('cat-ed-id').value.trim() || 'category');
      $('cat-ed-img').value = res.url;
      await refreshWorkspaceData();
      showToast('Kategori görseli yüklendi.');
    } catch (err) {
      showToast(err.message, true);
    }
    e.target.value = '';
  });

  $('adm-cat-ed-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const payload = {
      id: $('cat-ed-id').value.trim() || undefined,
      nameTr: $('cat-ed-name-tr').value.trim(),
      nameEn: $('cat-ed-name-en').value.trim(),
      introTr: $('cat-ed-intro-tr').value.trim(),
      introEn: $('cat-ed-intro-en').value.trim(),
      img: $('cat-ed-img').value.trim(),
      isHidden: $('cat-ed-hidden').checked,
      cols: draftCatCols.filter((c) => c.key.trim() || trText(c.label).trim())
    };
    try {
      await apiJson('/api/admin/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      $('adm-cat-editor').close();
      await refreshWorkspaceData();
      showToast('Kategori kaydedildi ve sitede güncellendi.');
    } catch (err) {
      showToast(err.message, true);
    }
  });

  $('adm-cat-ed-delete')?.addEventListener('click', async () => {
    if (!editingCatId) return;
    const count = (state.products || []).filter((p) => p.cat === editingCatId).length;
    const msg = count > 0
      ? `"${editingCatId}" kategorisinde ${count} ürün bulunuyor. Önce ürünleri başka kategoriye taşımanız gerekir. Yine de denemek istiyor musunuz?`
      : `"${editingCatId}" özel kategorisini kalıcı olarak silmek istiyor musunuz?`;
    if (!window.confirm(msg)) return;
    try {
      await apiJson(`/api/admin/categories?id=${encodeURIComponent(editingCatId)}&hard=1`, { method: 'DELETE' });
      $('adm-cat-editor').close();
      await refreshWorkspaceData();
      showToast('Kategori silindi.');
    } catch (err) {
      showToast(err.message, true);
    }
  });

  wireDragReorder(
    $('adm-cat-list'),
    '[data-cat-idx]',
    (el) => Number(el.dataset.catIdx),
    (from, to) => {
      if (moveArrayItem(state.cats, from, to)) {
        renderCategoriesPanel();
        scheduleCategoryOrderSave();
      }
    }
  );

  $('adm-cat-list')?.addEventListener('change', (e) => {
    const posInp = e.target.closest('[data-cat-pos]');
    if (!posInp) return;
    const from = Number(posInp.dataset.catPos);
    const to = Number(posInp.value) - 1;
    if (Number.isFinite(to) && moveArrayItem(state.cats, from, to)) {
      renderCategoriesPanel();
      scheduleCategoryOrderSave();
    } else {
      renderCategoriesPanel();
    }
  });

  $('adm-cat-list')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.target.closest('[data-cat-pos]')) {
      e.preventDefault();
      e.target.blur();
    }
  });

  $('adm-cat-list')?.addEventListener('click', (e) => {
    const topIdx = e.target.closest('[data-cat-top]')?.dataset.catTop;
    if (topIdx !== undefined) {
      if (moveArrayItem(state.cats, Number(topIdx), 0)) {
        renderCategoriesPanel();
        scheduleCategoryOrderSave();
      }
      return;
    }
    const upIdx = e.target.closest('[data-cat-up]')?.dataset.catUp;
    if (upIdx !== undefined) {
      const i = Number(upIdx);
      if (moveArrayItem(state.cats, i, i - 1)) {
        renderCategoriesPanel();
        scheduleCategoryOrderSave();
      }
      return;
    }
    const downIdx = e.target.closest('[data-cat-down]')?.dataset.catDown;
    if (downIdx !== undefined) {
      const i = Number(downIdx);
      if (moveArrayItem(state.cats, i, i + 1)) {
        renderCategoriesPanel();
        scheduleCategoryOrderSave();
      }
      return;
    }
    const bottomIdx = e.target.closest('[data-cat-bottom]')?.dataset.catBottom;
    if (bottomIdx !== undefined) {
      if (moveArrayItem(state.cats, Number(bottomIdx), state.cats.length - 1)) {
        renderCategoriesPanel();
        scheduleCategoryOrderSave();
      }
      return;
    }
    const orderCat = e.target.closest('[data-cat-order]')?.dataset.catOrder;
    if (orderCat) {
      openProductOrderEditor(orderCat);
      return;
    }
    const editId = e.target.closest('[data-cat-edit]')?.dataset.catEdit;
    if (editId) {
      const cat = state.cats.find((c) => c.id === editId);
      if (cat) openCategoryEditor(cat);
      return;
    }
    const featId = e.target.closest('[data-cat-feat]')?.dataset.catFeat;
    if (featId) openFeaturedEditor(featId);
  });

  $('adm-cat-save-order')?.addEventListener('click', () => {
    persistCategoryOrder(false);
  });

  /* Per-category product ordering modal events */
  $('adm-order-close')?.addEventListener('click', () => $('adm-order-editor').close());
  $('adm-ord-cancel')?.addEventListener('click', () => $('adm-order-editor').close());
  $('adm-order-cat')?.addEventListener('change', (e) => loadOrderDraftForCategory(e.target.value));
  $('adm-ord-search')?.addEventListener('input', renderProductOrderEditor);
  $('adm-ord-size-asc')?.addEventListener('click', () => sortDraftOrder('size-asc'));
  $('adm-ord-size-desc')?.addEventListener('click', () => sortDraftOrder('size-desc'));
  $('adm-ord-name-asc')?.addEventListener('click', () => sortDraftOrder('name-asc'));
  $('adm-ord-name-desc')?.addEventListener('click', () => sortDraftOrder('name-desc'));
  $('adm-ord-reverse')?.addEventListener('click', () => sortDraftOrder('reverse'));

  wireDragReorder(
    $('adm-order-list'),
    '[data-ord-idx]',
    (el) => Number(el.dataset.ordIdx),
    (from, to) => {
      if (moveArrayItem(draftOrderIds, from, to)) renderProductOrderEditor();
    }
  );

  $('adm-order-list')?.addEventListener('change', (e) => {
    const posInp = e.target.closest('[data-ord-pos]');
    if (!posInp) return;
    const from = Number(posInp.dataset.ordPos);
    const to = Number(posInp.value) - 1;
    if (Number.isFinite(to)) moveArrayItem(draftOrderIds, from, to);
    renderProductOrderEditor();
  });

  $('adm-order-list')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.target.closest('[data-ord-pos]')) {
      e.preventDefault();
      e.target.blur();
    }
  });

  $('adm-order-list')?.addEventListener('click', (e) => {
    const topIdx = e.target.closest('[data-ord-top]')?.dataset.ordTop;
    if (topIdx !== undefined) {
      if (moveArrayItem(draftOrderIds, Number(topIdx), 0)) renderProductOrderEditor();
      return;
    }
    const upIdx = e.target.closest('[data-ord-up]')?.dataset.ordUp;
    if (upIdx !== undefined) {
      const i = Number(upIdx);
      if (moveArrayItem(draftOrderIds, i, i - 1)) renderProductOrderEditor();
      return;
    }
    const downIdx = e.target.closest('[data-ord-down]')?.dataset.ordDown;
    if (downIdx !== undefined) {
      const i = Number(downIdx);
      if (moveArrayItem(draftOrderIds, i, i + 1)) renderProductOrderEditor();
      return;
    }
    const bottomIdx = e.target.closest('[data-ord-bottom]')?.dataset.ordBottom;
    if (bottomIdx !== undefined) {
      if (moveArrayItem(draftOrderIds, Number(bottomIdx), draftOrderIds.length - 1)) renderProductOrderEditor();
    }
  });

  $('adm-ord-save')?.addEventListener('click', async () => {
    if (!orderCatId) return;
    try {
      await apiJson('/api/admin/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'reorder_products', catId: orderCatId, order: draftOrderIds })
      });
      $('adm-order-editor').close();
      await refreshWorkspaceData();
      showToast('Kategorideki ürün sırası kaydedildi ve canlı sitede yayınlandı.');
    } catch (err) {
      showToast(err.message, true);
    }
  });

  $('adm-ord-reset')?.addEventListener('click', async () => {
    if (!orderCatId) return;
    if (!window.confirm('Bu kategorinin ürün sırası varsayılana sıfırlansın mı?')) return;
    try {
      await apiJson('/api/admin/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'reset_product_order', catId: orderCatId })
      });
      $('adm-order-editor').close();
      await refreshWorkspaceData();
      showToast('Kategorinin ürün sırası varsayılana döndürüldü.');
    } catch (err) {
      showToast(err.message, true);
    }
  });

  /* Featured products modal events */
  $('adm-feat-close')?.addEventListener('click', () => $('adm-feat-editor').close());
  $('adm-feat-cancel')?.addEventListener('click', () => $('adm-feat-editor').close());
  $('adm-feat-search')?.addEventListener('input', renderFeaturedEditor);

  $('adm-feat-selected')?.addEventListener('click', (e) => {
    const topIdx = e.target.closest('[data-feat-top]')?.dataset.featTop;
    if (topIdx !== undefined) {
      const i = Number(topIdx);
      const [item] = draftFeaturedIds.splice(i, 1);
      draftFeaturedIds.unshift(item);
      renderFeaturedEditor();
      return;
    }
    const upIdx = e.target.closest('[data-feat-up]')?.dataset.featUp;
    if (upIdx !== undefined) {
      const i = Number(upIdx);
      if (i > 0) {
        [draftFeaturedIds[i - 1], draftFeaturedIds[i]] = [draftFeaturedIds[i], draftFeaturedIds[i - 1]];
        renderFeaturedEditor();
      }
      return;
    }
    const downIdx = e.target.closest('[data-feat-down]')?.dataset.featDown;
    if (downIdx !== undefined) {
      const i = Number(downIdx);
      if (i < draftFeaturedIds.length - 1) {
        [draftFeaturedIds[i + 1], draftFeaturedIds[i]] = [draftFeaturedIds[i], draftFeaturedIds[i + 1]];
        renderFeaturedEditor();
      }
      return;
    }
    const remIdx = e.target.closest('[data-feat-rem]')?.dataset.featRem;
    if (remIdx !== undefined) {
      draftFeaturedIds.splice(Number(remIdx), 1);
      renderFeaturedEditor();
    }
  });

  $('adm-feat-pool')?.addEventListener('click', (e) => {
    const pid = e.target.closest('[data-feat-add]')?.dataset.featAdd;
    if (!pid || draftFeaturedIds.includes(pid)) return;
    draftFeaturedIds.push(pid);
    renderFeaturedEditor();
  });

  $('adm-feat-save')?.addEventListener('click', async () => {
    if (!featCatId) return;
    try {
      await apiJson('/api/admin/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'set_featured', id: featCatId, featuredIds: draftFeaturedIds })
      });
      $('adm-feat-editor').close();
      await refreshWorkspaceData();
      showToast('Kategorinin ana ürünleri güncellendi.');
    } catch (err) {
      showToast(err.message, true);
    }
  });

  /* Layout & Custom Sections events */
  $('adm-layout-list')?.addEventListener('click', (e) => {
    const sections = state.layout?.sections || [];
    const topIdx = e.target.closest('[data-sec-top]')?.dataset.secTop;
    if (topIdx !== undefined) {
      const i = Number(topIdx);
      const [item] = sections.splice(i, 1);
      sections.unshift(item);
      renderLayoutPanel();
      return;
    }
    const upIdx = e.target.closest('[data-sec-up]')?.dataset.secUp;
    if (upIdx !== undefined) {
      const i = Number(upIdx);
      if (i > 0) {
        [sections[i - 1], sections[i]] = [sections[i], sections[i - 1]];
        renderLayoutPanel();
      }
      return;
    }
    const downIdx = e.target.closest('[data-sec-down]')?.dataset.secDown;
    if (downIdx !== undefined) {
      const i = Number(downIdx);
      if (i < sections.length - 1) {
        [sections[i + 1], sections[i]] = [sections[i], sections[i + 1]];
        renderLayoutPanel();
      }
      return;
    }
    const toggleIdx = e.target.closest('[data-sec-toggle]')?.dataset.secToggle;
    if (toggleIdx !== undefined) {
      const i = Number(toggleIdx);
      sections[i].visible = sections[i].visible === false;
      renderLayoutPanel();
      return;
    }
    const editId = e.target.closest('[data-csec-edit]')?.dataset.csecEdit;
    if (editId) {
      const sec = (state.layout?.customSections || []).find((c) => c.id === editId);
      if (sec) openCustomSectionEditor(sec);
      return;
    }
    const delId = e.target.closest('[data-csec-del]')?.dataset.csecDel;
    if (delId) {
      state.layout.customSections = (state.layout.customSections || []).filter((c) => c.id !== delId);
      state.layout.sections = sections.filter((s) => s.id !== delId);
      renderLayoutPanel();
    }
  });

  $('adm-layout-save')?.addEventListener('click', async () => {
    try {
      const res = await apiJson('/api/admin/site-config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ layout: state.layout })
      });
      state.layout = res.layout;
      renderLayoutPanel();
      showToast('Sayfa düzeni kaydedildi ve anasayfada yayınlandı.');
    } catch (err) {
      showToast(err.message, true);
    }
  });

  $('adm-layout-reset')?.addEventListener('click', async () => {
    if (!window.confirm('Anasayfa sıralaması ve özel alanlar varsayılana sıfırlansın mı?')) return;
    try {
      const res = await apiJson('/api/admin/site-config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'reset_layout' })
      });
      state.layout = res.layout;
      renderLayoutPanel();
      showToast('Sayfa düzeni varsayılana döndürüldü.');
    } catch (err) {
      showToast(err.message, true);
    }
  });

  $('adm-custom-sec-new')?.addEventListener('click', () => openCustomSectionEditor(null));
  $('adm-csec-close')?.addEventListener('click', () => $('adm-custom-sec-editor').close());
  $('adm-csec-cancel')?.addEventListener('click', () => $('adm-custom-sec-editor').close());

  $('csec-pick-img')?.addEventListener('click', () => {
    openMediaPicker((url) => {
      $('csec-img').value = url;
    });
  });

  $('csec-clear-img')?.addEventListener('click', () => {
    $('csec-img').value = '';
  });

  $('csec-upload')?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const res = await uploadSingleImage(file, 'custom-section');
      $('csec-img').value = res.url;
      await refreshWorkspaceData();
      showToast('Bölüm görseli yüklendi.');
    } catch (err) {
      showToast(err.message, true);
    }
    e.target.value = '';
  });

  $('adm-csec-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const titleTr = $('csec-title-tr').value.trim();
    if (!titleTr) return;
    const item = {
      id: editingCustomSecId || undefined,
      title: {
        tr: titleTr,
        en: $('csec-title-en').value.trim() || titleTr
      },
      lede: {
        tr: $('csec-lede-tr').value.trim(),
        en: $('csec-lede-en').value.trim() || $('csec-lede-tr').value.trim()
      },
      body: {
        tr: $('csec-body-tr').value.trim(),
        en: $('csec-body-en').value.trim() || $('csec-body-tr').value.trim()
      },
      lith: $('csec-lith').value,
      img: $('csec-img').value.trim(),
      ctaLabel: {
        tr: $('csec-cta-tr').value.trim(),
        en: $('csec-cta-en').value.trim() || $('csec-cta-tr').value.trim()
      },
      ctaUrl: $('csec-cta-url').value.trim()
    };

    const customSections = [...(state.layout?.customSections || [])];
    const sections = [...(state.layout?.sections || [])];
    if (editingCustomSecId) {
      const idx = customSections.findIndex((c) => c.id === editingCustomSecId);
      if (idx >= 0) customSections[idx] = { ...customSections[idx], ...item, id: editingCustomSecId };
      const sIdx = sections.findIndex((s) => s.id === editingCustomSecId);
      if (sIdx >= 0) sections[sIdx] = { ...sections[sIdx], label: titleTr };
    } else {
      customSections.push(item);
    }

    try {
      const res = await apiJson('/api/admin/site-config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ layout: { sections, customSections } })
      });
      state.layout = res.layout;
      $('adm-custom-sec-editor').close();
      renderLayoutPanel();
      showToast('Özel alan kaydedildi. Dilerseniz "En Üste Taşı" ile sırasını belirleyin.');
    } catch (err) {
      showToast(err.message, true);
    }
  });

  /* Site texts events */
  $('adm-text-search')?.addEventListener('input', renderTextsPanel);
  $('adm-text-group')?.addEventListener('change', renderTextsPanel);
  $('adm-text-only-changed')?.addEventListener('change', renderTextsPanel);

  $('adm-texts-list')?.addEventListener('input', (e) => {
    const key = e.target.dataset.txtKey;
    const langCode = e.target.dataset.txtLang;
    if (!key || !langCode) return;

    if (!state.texts) state.texts = {};
    const cur = state.texts[key] || {
      tr: getFieldDefault(key, 'tr'),
      en: getFieldDefault(key, 'en')
    };
    const next = { ...cur, [langCode]: e.target.value };
    const sameAsDefault =
      next.tr === getFieldDefault(key, 'tr') &&
      next.en === getFieldDefault(key, 'en');

    if (sameAsDefault) {
      delete state.texts[key];
    } else {
      state.texts[key] = next;
    }
    e.target.closest('.adm-text-card')?.classList.toggle('is-edited', !sameAsDefault);
  });

  $('adm-texts-list')?.addEventListener('click', (e) => {
    const resetKey = e.target.closest('[data-txt-reset]')?.dataset.txtReset;
    if (!resetKey) return;
    if (state.texts) delete state.texts[resetKey];
    renderTextsPanel();
    showToast(`"${resetKey}" varsayılana döndürüldü. Kaydetmeyi unutmayın.`);
  });

  $('adm-texts-save')?.addEventListener('click', async () => {
    try {
      const res = await apiJson('/api/admin/site-config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ texts: state.texts || {} })
      });
      state.texts = res.texts || {};
      renderTextsPanel();
      showToast('Tüm site yazıları kaydedildi ve canlıda güncellendi.');
    } catch (err) {
      showToast(err.message, true);
    }
  });

  $('adm-texts-reset')?.addEventListener('click', async () => {
    if (!window.confirm('Özelleştirilmiş tüm site yazıları fabrika varsayılanına döndürülsün mı?')) return;
    try {
      const res = await apiJson('/api/admin/site-config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'reset_texts' })
      });
      state.texts = res.texts || {};
      renderTextsPanel();
      showToast('Tüm site yazıları varsayılana sıfırlandı.');
    } catch (err) {
      showToast(err.message, true);
    }
  });

  /* ---------------- Ambient Background Video & Homepage Videos ---------------- */

  function updateBgVideoPreview() {
    const enabled = $('bgvid-enabled')?.checked !== false;
    const url = ($('bgvid-url')?.value || '').trim();
    const blurVal = Math.max(0, Math.min(30, Number($('bgvid-blur')?.value ?? 7)));
    const out = $('bgvid-blur-out');
    if (out) out.textContent = `${blurVal} px`;

    const pv = $('bgvid-preview-video');
    const scrim = $('bgvid-preview-scrim');
    if (pv) {
      pv.style.filter = `blur(${blurVal}px) brightness(0.84) saturate(1.1)`;
      pv.hidden = !enabled;
      const curSrc = pv.getAttribute('src') || '';
      if (enabled && url && curSrc !== url) {
        pv.src = url;
        pv.load();
        pv.play().catch(() => {});
      } else if (!enabled) {
        pv.pause();
      }
    }
    if (scrim) {
      scrim.textContent = enabled ? `Canlı Önizleme · ${blurVal} px` : 'Arka Plan Videosu Devre Dışı';
    }
  }

  function renderBgVideoControls() {
    const cfg = state.bgVideo || {
      enabled: true,
      url: '/assets/media/bg-production-480.mp4',
      poster: '/assets/media/bg-production-poster-640.jpg',
      blurPx: 7
    };
    if ($('bgvid-enabled')) $('bgvid-enabled').checked = cfg.enabled !== false;
    if ($('bgvid-url')) $('bgvid-url').value = cfg.url || '/assets/media/bg-production-480.mp4';
    if ($('bgvid-blur')) $('bgvid-blur').value = String(Number.isFinite(Number(cfg.blurPx)) ? cfg.blurPx : 7);
    updateBgVideoPreview();
  }

  $('bgvid-enabled')?.addEventListener('change', updateBgVideoPreview);
  $('bgvid-url')?.addEventListener('input', updateBgVideoPreview);
  $('bgvid-blur')?.addEventListener('input', updateBgVideoPreview);

  $('bgvid-pick')?.addEventListener('click', () => {
    openMediaPicker((url) => {
      if ($('bgvid-url')) $('bgvid-url').value = url;
      state.bgVideo = { ...(state.bgVideo || {}), url, poster: '' };
      updateBgVideoPreview();
    }, 'video');
  });

  $('bgvid-upload')?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      showToast('Arka plan videosu yükleniyor…');
      const res = await uploadSingleVideo(file, 'site-background');
      if ($('bgvid-url')) $('bgvid-url').value = res.url;
      state.bgVideo = {
        ...(state.bgVideo || {}),
        url: res.url,
        poster: res.posterUrl || ''
      };
      await refreshWorkspaceData();
      updateBgVideoPreview();
      showToast('Video R2 deposuna yüklendi. Kaydetmek için "Arka Planı Kaydet ve Yayınla"ya basın.');
    } catch (err) {
      showToast(err.message, true);
    }
  });

  $('bgvid-save')?.addEventListener('click', async () => {
    try {
      const url = ($('bgvid-url')?.value || '').trim();
      const payload = {
        enabled: $('bgvid-enabled')?.checked !== false,
        url,
        poster: state.bgVideo?.url === url ? (state.bgVideo?.poster || '') : '',
        blurPx: Number($('bgvid-blur')?.value ?? 7)
      };
      const res = await apiJson('/api/admin/site-config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bgVideo: payload })
      });
      state.bgVideo = res.bgVideo || payload;
      renderBgVideoControls();
      showToast('Arka plan video ve bulanıklık ayarları yayınlandı.');
    } catch (err) {
      showToast(err.message, true);
    }
  });

  $('bgvid-reset')?.addEventListener('click', async () => {
    try {
      const res = await apiJson('/api/admin/site-config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'reset_bg_video' })
      });
      state.bgVideo = res.bgVideo;
      renderBgVideoControls();
      showToast('Arka plan videosu varsayılan ayarlara döndürüldü.');
    } catch (err) {
      showToast(err.message, true);
    }
  });

  function renderVideosPanel() {
    renderBgVideoControls();
    const list = $('adm-videos-list');
    if (!list) return;
    const videos = state.videos || [];
    if (!videos.length) {
      list.innerHTML = '<p class="adm-muted">Henüz anasayfaya video eklenmedi. "+ Yeni Video Ekle" ile saha veya üretim videosu ekleyebilirsiniz.</p>';
      return;
    }

    list.innerHTML = videos
      .map((v, idx) => {
        const isVis = v.visible !== false;
        const thumb = v.poster
          ? `<img class="adm-row-thumb" src="${esc(resolveImgSrc(v.poster))}" alt="" />`
          : '<span class="adm-row-nothumb">VİDEO</span>';
        return `
          <article class="adm-row-card${isVis ? '' : ' is-hidden-item'}">
            <div class="adm-row-left">
              <span class="adm-row-order">#${idx + 1}</span>
              ${thumb}
              <div class="adm-row-meta">
                <strong>${esc(trText(v.title))}</strong>
                <small>
                  <code>${esc(v.url)}</code>
                  ${v.duration ? `<span> · ${esc(v.duration)}</span>` : ''}
                  ${isVis ? '<span class="adm-pill">Görünür</span>' : '<span class="adm-pill is-warn">Gizli</span>'}
                </small>
              </div>
            </div>
            <div class="adm-row-actions">
              <button type="button" class="btn-ghost btn-sm" data-hvid-up="${idx}" ${idx === 0 ? 'disabled' : ''}>↑</button>
              <button type="button" class="btn-ghost btn-sm" data-hvid-down="${idx}" ${idx === videos.length - 1 ? 'disabled' : ''}>↓</button>
              <button type="button" class="btn-ghost btn-sm" data-hvid-toggle="${idx}">${isVis ? 'Gizle' : 'Göster'}</button>
              <button type="button" class="btn-ghost btn-sm" data-hvid-edit="${idx}">Düzenle</button>
              <button type="button" class="btn-danger btn-sm" data-hvid-del="${idx}">Sil</button>
            </div>
          </article>
        `;
      })
      .join('');
  }

  function openVideoEditor(idx = null) {
    editingVideoIdx = Number.isInteger(idx) ? idx : null;
    const v = editingVideoIdx !== null ? state.videos[editingVideoIdx] : null;
    $('adm-vid-ed-title').textContent = v ? 'Videoyu Düzenle' : 'Yeni Video Ekle';
    $('vid-ed-title-tr').value = v?.title?.tr || '';
    $('vid-ed-title-en').value = v?.title?.en && v.title.en !== v.title.tr ? v.title.en : '';
    $('vid-ed-tag-tr').value = v?.tag?.tr || '';
    $('vid-ed-tag-en').value = v?.tag?.en && v.tag.en !== v.tag.tr ? v.tag.en : '';
    $('vid-ed-desc-tr').value = v?.desc?.tr || '';
    $('vid-ed-desc-en').value = v?.desc?.en && v.desc.en !== v.desc.tr ? v.desc.en : '';
    $('vid-ed-url').value = v?.url || '';
    $('vid-ed-poster').value = v?.poster || '';
    $('vid-ed-duration').value = v?.duration || '';
    $('vid-ed-visible').checked = v ? v.visible !== false : true;
    $('adm-video-editor').showModal();
  }

  $('adm-video-new')?.addEventListener('click', () => openVideoEditor(null));
  $('adm-vid-close')?.addEventListener('click', () => $('adm-video-editor').close());
  $('adm-vid-cancel')?.addEventListener('click', () => $('adm-video-editor').close());

  $('vid-ed-pick')?.addEventListener('click', () => {
    openMediaPicker((url) => {
      $('vid-ed-url').value = url;
    }, 'video');
  });

  $('vid-ed-poster-pick')?.addEventListener('click', () => {
    openMediaPicker((url) => {
      $('vid-ed-poster').value = url;
    }, 'image');
  });

  $('vid-ed-upload')?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const slug = $('vid-ed-title-tr').value.trim() || 'videos';
    try {
      showToast('Video yükleniyor…');
      const res = await uploadSingleVideo(file, slug);
      $('vid-ed-url').value = res.url;
      if (res.posterUrl && !$('vid-ed-poster').value.trim()) {
        $('vid-ed-poster').value = res.posterUrl;
      }
      await refreshWorkspaceData();
      showToast('Video R2 deposuna yüklendi.');
    } catch (err) {
      showToast(err.message, true);
    }
  });

  $('adm-vid-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const titleTr = $('vid-ed-title-tr').value.trim();
    const url = $('vid-ed-url').value.trim();
    if (!titleTr || !url) return;
    const item = {
      id: editingVideoIdx !== null ? state.videos[editingVideoIdx]?.id : undefined,
      title: { tr: titleTr, en: $('vid-ed-title-en').value.trim() || titleTr },
      tag: { tr: $('vid-ed-tag-tr').value.trim(), en: $('vid-ed-tag-en').value.trim() || $('vid-ed-tag-tr').value.trim() },
      desc: { tr: $('vid-ed-desc-tr').value.trim(), en: $('vid-ed-desc-en').value.trim() || $('vid-ed-desc-tr').value.trim() },
      url,
      poster: $('vid-ed-poster').value.trim(),
      duration: $('vid-ed-duration').value.trim(),
      visible: $('vid-ed-visible').checked
    };
    if (!Array.isArray(state.videos)) state.videos = [];
    if (editingVideoIdx !== null) {
      state.videos[editingVideoIdx] = item;
    } else {
      state.videos.push(item);
    }
    $('adm-video-editor').close();
    renderVideosPanel();
    showToast('Listeye eklendi. Canlıya almak için "Videoları Kaydet ve Yayınla"ya basın.');
  });

  $('adm-videos-list')?.addEventListener('click', (e) => {
    const videos = state.videos || [];
    const up = e.target.closest('[data-hvid-up]')?.dataset.hvidUp;
    if (up !== undefined) {
      const i = Number(up);
      if (i > 0) {
        [videos[i - 1], videos[i]] = [videos[i], videos[i - 1]];
        renderVideosPanel();
      }
      return;
    }
    const down = e.target.closest('[data-hvid-down]')?.dataset.hvidDown;
    if (down !== undefined) {
      const i = Number(down);
      if (i < videos.length - 1) {
        [videos[i + 1], videos[i]] = [videos[i], videos[i + 1]];
        renderVideosPanel();
      }
      return;
    }
    const tog = e.target.closest('[data-hvid-toggle]')?.dataset.hvidToggle;
    if (tog !== undefined) {
      const i = Number(tog);
      videos[i].visible = videos[i].visible === false;
      renderVideosPanel();
      return;
    }
    const ed = e.target.closest('[data-hvid-edit]')?.dataset.hvidEdit;
    if (ed !== undefined) {
      openVideoEditor(Number(ed));
      return;
    }
    const del = e.target.closest('[data-hvid-del]')?.dataset.hvidDel;
    if (del !== undefined) {
      videos.splice(Number(del), 1);
      renderVideosPanel();
    }
  });

  $('adm-videos-save')?.addEventListener('click', async () => {
    try {
      const res = await apiJson('/api/admin/site-config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ videos: state.videos || [] })
      });
      state.videos = Array.isArray(res.videos) ? res.videos : [];
      renderVideosPanel();
      showToast('Anasayfa videoları kaydedildi ve yayınlandı.');
    } catch (err) {
      showToast(err.message, true);
    }
  });

  return {
    renderCategoriesPanel,
    renderLayoutPanel,
    renderTextsPanel,
    renderVideosPanel,
    openProductOrderEditor
  };
}
