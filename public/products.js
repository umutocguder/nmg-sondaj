/**
 * Created by 11Hopem
 * Copyright (c) 2026 11Hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

import { getLanguage } from './i18n.js';
import { L } from './site.i18n.js';

/* Product photo section: one block per product with spec facts read off the labels and a click-to-enlarge gallery. */

const IMG = '/assets/products/';
const lang = getLanguage();
const pick = (tr, en, ru) => ({ tr, en, ru })[lang] || tr;
const MM = pick('mm', 'mm', 'мм');
const KG = pick('kg', 'kg', 'кг');

const COPY = {
  title: pick('Ürün fotoğrafları', 'Product photos', 'Фотографии продукции'),
  lede: pick(
    'Depomuzdaki ürünlerin detaylı fotoğrafları. Bilgiler ürün üzerindeki işaretlerden ve ambalaj etiketinden alınmıştır; büyütmek için fotoğrafa tıklayın.',
    'Detailed photos of products from our warehouse. Facts are taken from the markings on the product and its packing label; click a photo to enlarge.',
    'Подробные фотографии изделий с нашего склада. Данные взяты из маркировки на изделии и упаковочной этикетки; нажмите на фото, чтобы увеличить.'
  ),
  quote: pick('Bu ürün için teklif iste', 'Request a quote for this product', 'Запросить цену на это изделие'),
  close: pick('Kapat', 'Close', 'Закрыть'),
  prev: pick('Önceki', 'Previous', 'Назад'),
  next: pick('Sonraki', 'Next', 'Вперёд')
};

const PRODUCTS = [
  {
    id: 'dga517gt',
    name: ['15″ DGA517GT üç konili matkap', '15″ DGA517GT tricone rock bit', 'Трёхшарошечное долото 15″ DGA517GT'],
    text: ['Karbür insertli, üç konili kaya matkabı. Pin yüzündeki işaret ve ambalaj etiketi aşağıdaki fotoğraflarda okunabiliyor.', 'Tungsten carbide insert, three-cone rock bit. The pin-face marking and the packing label can be read in the photos below.', 'Трёхшарошечное долото с твердосплавными вставками. Маркировка на торце ниппеля и упаковочная этикетка читаются на фото ниже.'],
    facts: [
      [['Çap', 'Size', 'Диаметр'], `15″ (381 ${MM})`],
      [['IADC kodu', 'IADC code', 'Код IADC'], '517'],
      [['Pin bağlantısı', 'Pin connection', 'Резьба ниппеля'], '7 5/8″ API REG'],
      [['Standart', 'Standard', 'Стандарт'], 'API Spec 7-1'],
      [['Üretim tarihi', 'Production date', 'Дата выпуска'], '03-2026'],
      [['Brüt / net ağırlık', 'Gross / net weight', 'Брутто / нетто'], `174 / 156 ${KG}`],
      [['Ambalaj', 'Pack size', 'Упаковка'], `430 × 480 × 583 ${MM}`]
    ],
    photos: [
      ['Üç koni, üstten üç çeyrek görünüm', 'Three cones, three-quarter view from above', 'Три шарошки, вид сверху под углом'],
      ['Konilerin üstten görünümü', 'Cones seen from above', 'Шарошки, вид сверху'],
      ['Ön ve yan açıdan görünüm', 'Front and side view', 'Вид спереди и сбоку'],
      ['Yandan görünüm, pin bağlantısı ve konilerdeki insertler', 'Side view with the pin and cone inserts', 'Вид сбоку: ниппель и вставки шарошек'],
      ['Pin yüzü işareti: 7 5/8 REG, 03-2026, 15 DGA517GT', 'Pin-face marking: 7 5/8 REG, 03-2026, 15 DGA517GT', 'Маркировка ниппеля: 7 5/8 REG, 03-2026, 15 DGA517GT'],
      ['Ambalaj etiketi: IADC 517, API Spec 7-1', 'Packing label: IADC 517, API Spec 7-1', 'Упаковочная этикетка: IADC 517, API Spec 7-1']
    ]
  },
  {
    id: 'dga537gkt',
    name: ['15″ DGA537GKT üç konili matkap', '15″ DGA537GKT tricone rock bit', 'Трёхшарошечное долото 15″ DGA537GKT'],
    text: ['Karbür insertli, üç konili kaya matkabı; konilerin tam ön görünümü ve pin yüzü işareti fotoğraflarda.', 'Tungsten carbide insert, three-cone rock bit; the straight-on view of the cones and the pin-face marking are in the photos.', 'Трёхшарошечное долото с твердосплавными вставками; на фото шарошки анфас и маркировка ниппеля.'],
    facts: [
      [['Çap', 'Size', 'Диаметр'], `15″ (381 ${MM})`],
      [['Pin bağlantısı', 'Pin connection', 'Резьба ниппеля'], '7 5/8″ API REG'],
      [['Standart', 'Standard', 'Стандарт'], 'API Spec 7-1'],
      [['Üretim tarihi', 'Production date', 'Дата выпуска'], '03-2026']
    ],
    photos: [
      ['Üç koni, önden görünüm', 'Three cones, front view', 'Три шарошки, вид спереди'],
      ['Üç koni, önden yakın görünüm', 'Three cones, close front view', 'Три шарошки, крупный план'],
      ['Üç çeyrek görünüm', 'Three-quarter view', 'Вид под углом'],
      ['Palet üzerinde, boydan görünüm', 'Full view on the pallet', 'Общий вид на поддоне'],
      ['Pin yüzü işareti: 15 DGA537GKT, 7 5/8 REG, 03-2026', 'Pin-face marking: 15 DGA537GKT, 7 5/8 REG, 03-2026', 'Маркировка ниппеля: 15 DGA537GKT, 7 5/8 REG, 03-2026']
    ]
  }
];

const SIZES = {"dga517gt-01":[[1800,1351],[720,541]],"dga517gt-02":[[1800,1351],[720,541]],"dga517gt-03":[[1800,1351],[720,541]],"dga517gt-04":[[1800,1351],[720,541]],"dga517gt-05":[[1800,1351],[720,541]],"dga517gt-06":[[1351,1800],[541,720]],"dga537gkt-01":[[1800,1351],[720,541]],"dga537gkt-02":[[1800,1351],[720,541]],"dga537gkt-03":[[1351,1800],[541,720]],"dga537gkt-04":[[1351,1800],[541,720]],"dga537gkt-05":[[1800,1351],[720,541]]};
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const t = (arr) => pick(...arr);

function productBlock(p) {
  const facts = p.facts.map(([label, value]) => `<div><dt>${esc(t(label))}</dt><dd>${esc(value)}</dd></div>`).join('');
  const photos = p.photos.map((cap, i) => {
    const key = `${p.id}-${String(i + 1).padStart(2, '0')}`;
    const [, th] = SIZES[key];
    return `<li><button type="button" data-pr="${p.id}" data-i="${i}" aria-label="${esc(t(cap))}"><img src="${IMG}${key}-t.webp" width="${th[0]}" height="${th[1]}" alt="${esc(t(cap))}" decoding="async" /></button></li>`;
  }).join('');
  return `<article class="pr-item" id="pr-${p.id}">
    <div class="pr-head"><h3>${esc(t(p.name))}</h3><p>${esc(t(p.text))}</p><dl class="pr-facts">${facts}</dl>
      <a class="btn" href="#teklif-al" data-pr-quote="${esc(t(p.name))}">${esc(COPY.quote)}<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg></a></div>
    <ul class="pr-photos">${photos}</ul></article>`;
}

function render() {
  const host = document.getElementById('pr-root');
  if (!host) return;
  host.innerHTML = PRODUCTS.map(productBlock).join('') + `
    <dialog class="pr-box" id="pr-box" aria-label="${esc(COPY.title)}">
      <figure><img id="pr-big" alt="" /><figcaption id="pr-cap"></figcaption></figure>
      <div class="pr-ctl"><button type="button" id="pr-prev">${esc(COPY.prev)}</button><button type="button" id="pr-next">${esc(COPY.next)}</button><button type="button" id="pr-x">${esc(COPY.close)}</button></div>
    </dialog>`;
  document.getElementById('pr-title').textContent = COPY.title;
  document.getElementById('pr-lede').textContent = COPY.lede;

  const box = document.getElementById('pr-box');
  const big = document.getElementById('pr-big');
  const cap = document.getElementById('pr-cap');
  let cur = { p: PRODUCTS[0], i: 0 };
  const show = (p, i) => {
    cur = { p, i: (i + p.photos.length) % p.photos.length };
    const key = `${p.id}-${String(cur.i + 1).padStart(2, '0')}`;
    big.src = `${IMG}${key}.webp`;
    big.alt = cap.textContent = t(p.photos[cur.i]);
  };
  host.addEventListener('click', (e) => {
    const quote = e.target.closest('[data-pr-quote]');
    const notes = document.getElementById('rfqNotes');
    if (quote && notes) notes.value = L('rfq.prefillItem', { name: quote.dataset.prQuote });
    const btn = e.target.closest('button[data-pr]');
    if (!btn) return;
    show(PRODUCTS.find((x) => x.id === btn.dataset.pr), Number(btn.dataset.i));
    box.showModal();
  });
  document.getElementById('pr-x').addEventListener('click', () => box.close());
  document.getElementById('pr-prev').addEventListener('click', () => show(cur.p, cur.i - 1));
  document.getElementById('pr-next').addEventListener('click', () => show(cur.p, cur.i + 1));
  box.addEventListener('click', (e) => { if (e.target === box) box.close(); });
  box.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') show(cur.p, cur.i - 1);
    if (e.key === 'ArrowRight') show(cur.p, cur.i + 1);
  });
}

render();
