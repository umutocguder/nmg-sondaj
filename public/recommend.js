/**
 * Created by 11Hopem
 * Copyright (c) 2026 11Hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

import { EQUIPMENT_CATALOG } from './src/lib/drillingEngine.js';
import { getLanguage, localizeCatalogItem } from './i18n.js';
import { L } from './site.i18n.js';

/* Compact recommendation box beside the quote form: appears after "request a quote" in the simulator and follows its selections. */

const lang = getLanguage();
const pick = (tr, en, ru) => ({ tr, en, ru })[lang] || tr;
const LOCALE = { tr: 'tr-TR', en: 'en-GB', ru: 'ru-RU' }[lang];
const num = (n) => Number(n).toLocaleString(LOCALE, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

const COPY = {
  title: pick('Önerilerimiz', 'Our recommendations', 'Наши рекомендации'),
  pick: pick('Seçimlerinize göre', 'Based on your selections', 'По вашему выбору'),
  match: pick('Bu çapa uyan tabancalar', 'Hammers that fit this hole size', 'Пневмоударники для этого диаметра'),
  add: pick('Ekle', 'Add', 'Добавить'),
  added: pick('Eklendi', 'Added', 'Добавлено'),
  rop: pick('delme', 'penetration', 'бурение')
};

const host = document.getElementById('rec-root');
let open = false;

const holeRange = (item) => {
  const m = String(item.recommendedHoleMm || '').match(/(\d+)\D+(\d+)/);
  return m ? [Number(m[1]), Number(m[2])] : null;
};

function matches(diameter, recommended) {
  return EQUIPMENT_CATALOG.filter((i) => i.categoryId === 'kuyu-dibi-tabanca-bit')
    .map((i) => ({ i, r: holeRange(i) }))
    .filter(({ i, r }) => {
      const key = (i.modelName.match(/DTH\s*(\d+)/) || [])[1];
      return r && diameter >= r[0] && diameter <= r[1] && !(key && recommended.includes(key));
    })
    .sort((a, b) => Math.abs(diameter - (a.r[0] + a.r[1]) / 2) - Math.abs(diameter - (b.r[0] + b.r[1]) / 2))
    .slice(0, 3)
    .map(({ i }) => localizeCatalogItem(i));
}

const row = (name, sub, noteName) => `<li><div><b>${esc(name)}</b><small>${esc(sub)}</small></div><button type="button" class="rec-add" data-rec-name="${esc(noteName || name)}">${esc(COPY.add)}</button></li>`;

function render() {
  const sim = window.nmgSim;
  if (!host || !open || !sim) return;
  const r = sim.result;
  const hammer = r.recommendedHammer.replace('Serisi', L('hammer.series'));
  const bit = L(`b.${sim.formation}`);
  const ctx = `${L(`f.${sim.formation}`)} · Ø${sim.diameter} ${L('unit.mm')} · ${sim.pressure} ${L('unit.bar')} · ${sim.depth} ${L('unit.m')}`;
  const extra = matches(sim.diameter, r.recommendedHammer);
  const extraRows = extra.map((i) => row(i.modelName, `${i.shankType} · ${String(i.operatingPressureBar).replace(/\s*–\s*/g, '–')}`)).join('');
  host.innerHTML = `<aside class="rec" aria-live="polite"><h3>${esc(COPY.title)}</h3><p class="rec-ctx">${esc(ctx)}</p>
    <p class="rec-sub">${esc(COPY.pick)}</p><ul>${row(hammer, `${bit} · ${num(r.estimatedRopMeterPerHour)} ${L('unit.mh')} · ${Number(r.requiredAirFlowCfm).toLocaleString(LOCALE)} CFM`, `${hammer} / ${bit}`)}</ul>
    ${extra.length ? `<p class="rec-sub">${esc(COPY.match)}</p><ul>${extraRows}</ul>` : ''}</aside>`;
}

document.addEventListener('nmg:sim', render);
document.addEventListener('click', (e) => {
  if (e.target.closest('[data-rfq-sim]')) {
    open = true;
    render();
    return;
  }
  const btn = e.target.closest('.rec-add');
  if (!btn) return;
  const notes = document.getElementById('rfqNotes');
  const cat = document.getElementById('rfqCategory');
  if (!notes) return;
  const line = `• ${btn.dataset.recName}`;
  if (!notes.value.includes(line)) notes.value = `${notes.value.trimEnd()}\n${line}`;
  if (cat) cat.value = 'DTH_HAMMER_BIT';
  btn.textContent = `${COPY.added} ✓`;
  btn.setAttribute('aria-disabled', 'true');
});

/* A product page links here with ?urun=<name>: put it in the quote form and jump to it. */
function prefillFromLink() {
  const name = new URLSearchParams(window.location.search).get('urun');
  const notes = document.getElementById('rfqNotes');
  if (!name || !notes) return;
  notes.value = L('rfq.prefillItem', { name: name.slice(0, 160) });
}
prefillFromLink();
