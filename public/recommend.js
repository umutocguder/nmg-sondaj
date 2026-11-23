/**
 * Created by 11Hopem
 * Copyright (c) 2026 11Hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

import { getLanguage } from './i18n.js';
import { L } from './site.i18n.js';

/* Recommendation panel above the quote form: the simulator's pick plus the photographed bits, each addable to the request notes. */

const lang = getLanguage();
const pick = (tr, en, ru) => ({ tr, en, ru })[lang] || tr;
const LOCALE = { tr: 'tr-TR', en: 'en-GB', ru: 'ru-RU' }[lang];
const num = (n, d = 1) => Number(n).toLocaleString(LOCALE, { minimumFractionDigits: d, maximumFractionDigits: d });
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

const COPY = {
  title: pick('Sizin için önerimiz', 'Our recommendation for you', 'Наша рекомендация'),
  lede: pick(
    'Kuyu bilgilerinize göre seçtiğimiz takım ve depomuzdaki fotoğraflı ürünler. “Teklife ekle” ile talep notlarına yazılır.',
    'The tooling we pick from your well data, plus photographed products from our warehouse. “Add to request” writes them into the request notes.',
    'Инструмент, подобранный по данным вашей скважины, и фотографированные изделия с нашего склада. Кнопка «Добавить в запрос» вносит их в примечания.'
  ),
  simTag: pick('Simülatör önerisi', 'Simulator pick', 'Выбор симулятора'),
  photoTag: pick('Fotoğraflı ürün', 'Photographed product', 'Изделие с фото'),
  add: pick('Teklife ekle', 'Add to request', 'Добавить в запрос'),
  added: pick('Eklendi', 'Added', 'Добавлено'),
  photos: pick('Fotoğrafları gör', 'See photos', 'Смотреть фото'),
  bit: pick('Bit yüzü', 'Bit face', 'Профиль забоя'),
  rop: pick('Delme hızı', 'Penetration', 'Скорость бурения'),
  air: pick('Hava ihtiyacı', 'Air demand', 'Расход воздуха')
};

const BITS = [
  { id: 'dga517gt', name: pick('15″ DGA517GT üç konili matkap', '15″ DGA517GT tricone rock bit', 'Трёхшарошечное долото 15″ DGA517GT'), spec: '7 5/8″ API REG · API Spec 7-1 · IADC 517' },
  { id: 'dga537gkt', name: pick('15″ DGA537GKT üç konili matkap', '15″ DGA537GKT tricone rock bit', 'Трёхшарошечное долото 15″ DGA537GKT'), spec: '7 5/8″ API REG · API Spec 7-1' }
];

const host = document.getElementById('rec-root');

function simCard(sim) {
  const r = sim.result;
  const hammer = r.recommendedHammer.replace('Serisi', L('hammer.series'));
  const ctx = `${L(`f.${sim.formation}`)} · Ø${sim.diameter} ${L('unit.mm')} · ${sim.pressure} ${L('unit.bar')} · ${sim.depth} ${L('unit.m')}`;
  return `<article class="rec-card">
    <p class="rec-tag">${esc(COPY.simTag)}</p><h4>${esc(hammer)}</h4><p class="rec-ctx">${esc(ctx)}</p>
    <dl><div><dt>${esc(COPY.bit)}</dt><dd>${esc(L(`b.${sim.formation}`))}</dd></div><div><dt>${esc(COPY.rop)}</dt><dd>${num(r.estimatedRopMeterPerHour)} ${esc(L('unit.mh'))}</dd></div><div><dt>${esc(COPY.air)}</dt><dd>${Number(r.requiredAirFlowCfm).toLocaleString(LOCALE)} CFM</dd></div></dl>
    <button type="button" class="rec-add" data-rec-name="${esc(`${hammer} / ${L(`b.${sim.formation}`)}`)}" data-rec-cat="DTH_HAMMER_BIT">${esc(COPY.add)}</button></article>`;
}

function bitCard(b) {
  return `<article class="rec-card rec-photo">
    <img src="/assets/products/${b.id}-01-t.webp" width="720" height="541" alt="${esc(b.name)}" decoding="async" />
    <p class="rec-tag">${esc(COPY.photoTag)}</p><h4>${esc(b.name)}</h4><p class="rec-ctx">${esc(b.spec)}</p>
    <div class="rec-act"><button type="button" class="rec-add" data-rec-name="${esc(b.name)}" data-rec-cat="WATER_WELL">${esc(COPY.add)}</button><a href="#pr-${b.id}">${esc(COPY.photos)}</a></div></article>`;
}

function render() {
  if (!host) return;
  const sim = window.nmgSim;
  host.innerHTML = `<h3 class="sub">${esc(COPY.title)}</h3><p class="lede">${esc(COPY.lede)}</p>
    <div class="rec-grid"><div id="rec-sim">${sim ? simCard(sim) : ''}</div>${BITS.map(bitCard).join('')}</div>`;
}

function addToNotes(btn) {
  const notes = document.getElementById('rfqNotes');
  const cat = document.getElementById('rfqCategory');
  if (!notes) return;
  const line = `• ${btn.dataset.recName}`;
  if (!notes.value.includes(line)) notes.value = notes.value ? `${notes.value.trimEnd()}\n${line}` : line;
  if (cat && notes.value.split('\n').filter((x) => x.startsWith('• ')).length === 1) cat.value = btn.dataset.recCat;
  btn.textContent = `${COPY.added} ✓`;
  btn.setAttribute('aria-disabled', 'true');
}

render();
document.addEventListener('nmg:sim', () => {
  const slot = document.getElementById('rec-sim');
  if (slot && window.nmgSim) slot.innerHTML = simCard(window.nmgSim);
});
host?.addEventListener('click', (e) => {
  const btn = e.target.closest('.rec-add');
  if (btn) addToNotes(btn);
});
