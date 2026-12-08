/**
 * Created by 11Hopem
 * Copyright (c) 2026 11Hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

import { getLanguage } from './i18n.js?v=20261204c';

/* Technical reference: every technical page of the handbook as searchable tables and text, loaded per topic on demand. */

const lang = getLanguage();
const pick = (tr, en) => ({ tr, en })[lang] || tr;
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const DATA = '/data/tech/';
const IMG = '/assets/tech/';
const IMAGE_PAGES = new Set([23, 41, 46, 58, 60, 62, 64, 65]);

const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const TOPICS = [
  { id: 'units', title: ['Birim dönüşümleri ve tablolar', 'Unit conversions and tables', 'Единицы измерения и таблицы'], pages: [6, 7] },
  { id: 'pipes', title: ['Sondaj tijleri ve drill collar', 'Drill pipes and drill collars', 'Бурильные трубы и УБТ'], pages: [24, 25, 26, 27] },
  { id: 'roller', title: ['Üç kafalı ve bıçaklı matkaplar, IADC kodları', 'Tricone and drag bits, IADC codes', 'Шарошечные и лопастные долота, коды IADC'], pages: [16, 17, 18, 19, 42] },
  { id: 'pdc', title: ['PDC ve elmas matkaplar', 'PDC and diamond bits', 'Алмазные долота PDC'], pages: range(28, 34) },
  { id: 'core', title: ['Karot, elmas takımlar ve yedek parçalar', 'Core and diamond tools and spares', 'Колонковый и алмазный инструмент'], pages: [11, 12, 13, 14, 15, 38] },
  { id: 'dth', title: ['DTH çekiç ve bitler', 'DTH hammers and bits', 'Погружные пневмоударники и коронки'], pages: [20, 21, 22, 23, 44, 45, 46] },
  { id: 'tools', title: ['Yardımcı ekipman, kimyasallar, pompa', 'Auxiliary equipment, chemicals, pump', 'Вспомогательное оборудование, химреагенты, насос'], pages: [8, 9, 10, 35, 36, 37, 39, 40, 41, 43] },
  { id: 'faults', title: ['Çekiç arıza rehberi ve bakım', 'Hammer fault guide and maintenance', 'Руководство по неисправностям и обслуживанию'], pages: range(47, 66) }
];

const COPY = {
  title: pick('Teknik referans', 'Technical reference', 'Технический справочник'),
  lede: pick(
    'Tablolar, ölçüler, standartlar, birim dönüşümleri, IADC kodları ve çekiç arıza rehberi. Güncel değerler için bizi arayın. Başlığa tıklayarak açın, arama kutusuyla tüm içerikte kelime arayın.',
    'Tables, sizes, standards, unit conversions, IADC codes and the hammer fault guide. Call us for current values. Open a heading, or use the search box to find a word across everything.',
    'Таблицы, размеры, стандарты, перевод единиц, коды IADC и руководство по неисправностям пневмоударников. Актуальные данные уточняйте по телефону. Откройте раздел или найдите слово через поиск.'
  ),
  search: pick('Tüm teknik içerikte ara', 'Search all technical content', 'Поиск по всему техническому содержимому'),
  none: pick('Eşleşen içerik yok.', 'Nothing matches.', 'Совпадений нет.'),
  image: pick('Şekli göster', 'Show the figure', 'Показать рисунок'),
  loading: pick('Yükleniyor…', 'Loading…', 'Загрузка…'),
  failed: pick('İçerik yüklenemedi.', 'Could not load the content.', 'Не удалось загрузить содержимое.')
};

const f = (o, k) => (lang === 'tr' ? o?.[`${k}_tr`] ?? o?.[`${k}_en`] : o?.[`${k}_${lang}`] ?? o?.[`${k}_tr`] ?? o?.[`${k}_en`]) ?? '';
const item = (o) => (lang === 'tr' ? o?.tr ?? o?.en : o?.[lang] ?? o?.tr ?? o?.en) ?? '';

let index = null;
const loaded = new Map();

async function loadIndex() {
  if (!index) index = await (await fetch(`${DATA}index.json`)).json();
  return index;
}

async function loadGroup(id) {
  if (!loaded.has(id)) {
    const p = fetch(`${DATA}${id}.json`).then((r) => {
      if (!r.ok) throw new Error(String(r.status));
      return r.json();
    });
    loaded.set(id, p);
    p.catch(() => loaded.delete(id));
  }
  return loaded.get(id);
}

const isWeightLabel = (s) => /(?:kilo|ağırlı[kğ]|weight|масса)/i.test(String(s || '')) && !/sondaj\s+ağırlıkları/i.test(String(s || ''));

function tableHtml(b) {
  const rawCols = b.columns || [];
  const drop = new Set(rawCols.map((c, i) => (isWeightLabel(item(c)) ? i : -1)).filter((i) => i >= 0));
  const cols = rawCols.map((c, i) => (drop.has(i) ? '' : `<th scope="col">${esc(/^[-–—]$/.test(item(c)) ? '' : item(c))}</th>`)).join('');
  const rawRows = (lang === 'tr' ? b.rows : b.rows_en || b.rows) || [];
  const rows = rawRows.filter((r) => !isWeightLabel(r[0]));
  const body = rows.map((r) => `<tr>${r.map((c, i) => (drop.has(i) ? '' : i === 0 ? `<th scope="row">${esc(c)}</th>` : `<td>${esc(c)}</td>`)).join('')}</tr>`).join('');
  const title = f(b, 'title');
  const note = f(b, 'note');
  const long = rows.some((r) => r.some((c, i) => !drop.has(i) && c.length > 40));
  return `${title ? `<h5>${esc(title)}</h5>` : ''}<div class="tk-scroll"><table class="tk-table${long ? ' tk-text' : ''}"><thead><tr>${cols}</tr></thead><tbody>${body}</tbody></table></div>${note ? `<p class="tk-note">${esc(note)}</p>` : ''}`;
}

function blockHtml(b) {
  const title = f(b, 'title');
  const head = title && b.type !== 'table' ? `<h5>${esc(title)}</h5>` : '';
  switch (b.type) {
    case 'table':
      return tableHtml(b);
    case 'text':
      return `<p>${esc(f(b, 'text'))}</p>`;
    case 'list':
    case 'caption':
      return `${head}<ul class="tk-list">${(b.items || []).map((i) => `<li>${esc(item(i))}</li>`).join('')}</ul>`;
    case 'keyvalue': {
      const items = (b.items || []).filter((i) => !isWeightLabel(item(i)));
      return `${head}<dl class="tk-kv">${items.map((i) => `<div><dt>${esc(item(i))}</dt><dd>${esc(i.value ?? '')}</dd></div>`).join('')}</dl>`;
    }
    case 'diagram': {
      const d = f(b, 'text');
      return `${head}${d ? `<p>${esc(d)}</p>` : ''}<ul class="tk-list tk-labels">${(b.items || []).map((i) => `<li>${esc(item(i))}</li>`).join('')}</ul>`;
    }
    default:
      return '';
  }
}

function pageHtml(p) {
  const title = f(p, 'title');
  const img = IMAGE_PAGES.has(p.page)
    ? `<details class="tk-img" data-src="${IMG}p${String(p.page).padStart(2, '0')}.webp"><summary>${esc(COPY.image)}</summary><div></div></details>`
    : '';
  return `<section class="tk-page" data-page="${p.page}">${title ? `<h4>${esc(title)}</h4>` : ''}${(p.blocks || []).map(blockHtml).join('')}${img}</section>`;
}

async function fillTopic(det) {
  if (det.dataset.ready) return;
  det.dataset.ready = '1';
  const body = det.querySelector('.tk-body');
  body.textContent = COPY.loading;
  try {
    const idx = await loadIndex();
    const pages = det.dataset.pages.split(',').map(Number);
    const groups = [...new Set(pages.map((p) => idx[p]))].filter(Boolean);
    const data = await Promise.all(groups.map(loadGroup));
    const byPage = new Map(data.flatMap((g) => g.pages).map((p) => [p.page, p]));
    body.innerHTML = pages.map((n) => byPage.get(n)).filter(Boolean).map(pageHtml).join('');
  } catch {
    det.dataset.ready = '';
    body.textContent = COPY.failed;
  }
}

function render() {
  const host = document.getElementById('tk-root');
  if (!host) return;
  host.innerHTML = `<label class="tk-search"><span class="sr-only">${esc(COPY.search)}</span><input id="tk-q" type="search" placeholder="${esc(COPY.search)}" autocomplete="off" /></label>
    <div id="tk-topics">${TOPICS.map((t) => `<details class="tk-topic" data-pages="${t.pages.join(',')}"><summary><span>${esc(pick(...t.title))}</span></summary><div class="tk-body"></div></details>`).join('')}</div>
    <p class="tk-none" id="tk-none" hidden>${esc(COPY.none)}</p>`;
  document.getElementById('tk-title').textContent = COPY.title;
  document.getElementById('tk-lede').textContent = COPY.lede;

  const topics = [...host.querySelectorAll('.tk-topic')];
  topics.forEach((d) => d.addEventListener('toggle', () => d.open && fillTopic(d)));
  host.addEventListener('toggle', (e) => {
    const d = e.target;
    if (d.classList?.contains('tk-img') && d.open && !d.dataset.done) {
      d.dataset.done = '1';
      const src = String(d.dataset.src || '');
      const isSpread = /\/p(?:4[7-9]|5\d|6[0-6])\.webp$/i.test(src);
      const [w, h] = isSpread ? [1500, 1061] : [1100, 1556];
      d.querySelector('div').innerHTML = `<img src="${esc(src)}" width="${w}" height="${h}" alt="" decoding="async" />`;
    }
  }, true);

  let timer = 0;
  document.getElementById('tk-q').addEventListener('input', (e) => {
    clearTimeout(timer);
    timer = setTimeout(() => search(e.target.value.trim().toLowerCase(), topics), 250);
  });
}

async function search(q, topics) {
  const none = document.getElementById('tk-none');
  if (!q) {
    topics.forEach((d) => { d.hidden = false; d.querySelectorAll('.tk-page').forEach((p) => { p.hidden = false; }); });
    none.hidden = true;
    return;
  }
  await Promise.all(topics.map(fillTopic));
  let any = false;
  topics.forEach((d) => {
    let hit = false;
    d.querySelectorAll('.tk-page').forEach((p) => {
      const m = p.textContent.toLowerCase().includes(q);
      p.hidden = !m;
      hit = hit || m;
    });
    d.hidden = !hit;
    if (hit) { d.open = true; any = true; }
  });
  none.hidden = any;
}

render();
