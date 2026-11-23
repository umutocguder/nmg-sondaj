/**
 * Created by 11Hopem
 * Copyright (c) 2026 11Hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

import { getLanguage } from './i18n.js';

/* Handbook section: renders the PDF download card, chapter index, product plates and stock photos from the 2014 handbook. */

const PDF = '/katalog/nmg-el-kitabi-2014.pdf';
const IMG = '/assets/handbook/';
const lang = getLanguage();
const pick = (tr, en, ru) => ({ tr, en, ru })[lang] || tr;

const COPY = {
  title: pick('El kitabı ve ürün fotoğrafları', 'Handbook and product photos', 'Справочник и фотографии продукции'),
  lede: pick(
    'NMG Sondaj El Kitabı’nın tamamı PDF olarak elinizin altında: ölçü tabloları, API tij standartları, bit tipleri ve tabanca arıza rehberi. Aşağıda kitaptan seçilmiş ürünler var.',
    'The complete NMG Sondaj Handbook as a PDF: conversion tables, API pipe standards, bit types and a hammer troubleshooting guide. Selected products from the book are shown below.',
    'Полный справочник NMG Sondaj в формате PDF: таблицы перевода единиц, стандарты труб API, типы долот и руководство по неисправностям пневмоударников. Ниже показаны избранные изделия из книги.'
  ),
  dlTitle: pick('NMG Sondaj El Kitabı · 2014 baskısı', 'NMG Sondaj Handbook · 2014 edition', 'Справочник NMG Sondaj · издание 2014 г.'),
  dlMeta: pick('76 sayfa · Türkçe ve İngilizce · PDF, 10 MB', '76 pages · Turkish and English · PDF, 10 MB', '76 страниц · турецкий и английский · PDF, 10 МБ'),
  dlBtn: pick('PDF’i indir', 'Download PDF', 'Скачать PDF'),
  dlNote: pick(
    'Kitap 2014 baskısıdır; güncel ölçü ve stok için bizi arayın.',
    'This is the 2014 edition; call us for current sizes and stock.',
    'Это издание 2014 года; актуальные размеры и наличие уточняйте по телефону.'
  ),
  indexTitle: pick('Kitabın içindekiler', 'Contents of the book', 'Содержание книги'),
  page: pick('s.', 'p.', 'с.'),
  platesTitle: pick('Üretim yelpazesinden', 'From the product range', 'Из ассортимента'),
  stockTitle: pick('Stok deposu', 'Our stock', 'Наш склад'),
  stockNote: pick('Fotoğraflar 2014 el kitabından alınmıştır.', 'Photos are taken from the 2014 handbook.', 'Фотографии взяты из справочника 2014 года.'),
  weldTitle: pick('Sürtünme kaynağı hattı', 'Friction welding line', 'Линия сварки трением'),
  weldText: pick(
    'Kitap bu fotoğrafla birlikte NMG’yi Türkiye’de sürtünme kaynağıyla tij üreten ilk firma olarak tanıtır.',
    'With this photo the handbook presents NMG as the first company in Türkiye to produce drill pipe by friction welding.',
    'С этим снимком справочник представляет NMG как первую компанию в Турции, выпускающую бурильные трубы сваркой трением.'
  )
};

const CHAPTERS = [
  [4, 'Delici ekipmanlar marketi', 'Drilling equipment market', 'Рынок бурового оборудования'],
  [6, 'Kompresör basınç tablosu', 'Compressor pressure table', 'Таблица давления компрессоров'],
  [7, 'Milimetre-inç tablosu', 'Millimetre to inch table', 'Таблица миллиметры-дюймы'],
  [8, 'Maden arama makine ekipmanları', 'Mineral exploration machines', 'Оборудование для геологоразведки'],
  [9, 'Tong anahtarı, elevatör, kama, clamp', 'Tong keys, elevators, slips, clamps', 'Ключи, элеваторы, клинья, хомуты'],
  [11, 'Emprenye ve yüzey elmas dizili takımlar', 'Impregnated and surface set diamond gear', 'Импрегнированный и поверхностно-армированный алмазный инструмент'],
  [13, 'Formasyon, araştırma ve etüt', 'Formation, research and study', 'Геология, исследования и изыскания'],
  [16, 'Üç kafalı döner başlıklı kaya delicileri', 'Three cone rock bits', 'Трёхшарошечные долота'],
  [18, 'Üç bıçaklı bitler', 'Drag bits', 'Лопастные долота'],
  [20, 'Delik dibi çekiç ve delici bitler', 'Down the hole hammer and bits', 'Погружные пневмоударники и коронки'],
  [23, 'Ters sirkülasyon çekici', 'Reverse circulation hammer', 'Пневмоударник обратной циркуляции'],
  [24, 'Sondaj tijleri, API standartları', 'Drill pipes, API standards', 'Бурильные трубы, стандарты API'],
  [26, 'Sondaj ağırlıkları', 'Drill collars', 'Утяжелённые бурильные трубы'],
  [28, 'PDC elmas matkaplar', 'PDC diamond bits', 'Алмазные долота PDC'],
  [29, 'Küçük çaplı PDC bitler', 'Small PDC bits', 'PDC долота малого диаметра'],
  [34, 'Taramalı elmas bit', 'Bicentre diamond bits', 'Бицентричные алмазные долота'],
  [35, 'Anahtarlar', 'Keys and wrenches', 'Ключи'],
  [36, 'Mini kazık makinası', 'Mini pile machine', 'Мини-свайная установка'],
  [37, 'Kovalar, adaptörler, burgular', 'Buckets, casing drivers, augers', 'Буровые стаканы, адаптеры, шнеки'],
  [38, 'Karotiyer yedekleri', 'Core barrel spares', 'Запасные части колонковых труб'],
  [39, 'Sondaj ve enjeksiyon pakerleri', 'Drilling and injection packers', 'Буровые и инъекционные пакеры'],
  [40, 'Sondaj köpüğü ve kimyasalları', 'Drilling foam and chemicals', 'Буровая пена и химреагенты'],
  [41, 'Merkezleyiciler (stabilizörler)', 'Stabilizers', 'Стабилизаторы'],
  [42, 'Üç kafalı matkaplar IADC kod tanımları', 'Tricone bits IADC codes', 'Коды IADC трёхшарошечных долот'],
  [43, 'Küçük ölçekli çamur pompası', 'Small mud pump', 'Малый буровой насос'],
  [44, 'Çekiç ve bit çalışma sistemi', 'Hammer and bit operating system', 'Принцип работы пневмоударника и коронки'],
  [46, 'Çekiç arıza nedenleri ve çözümleri', 'Hammer faults and solutions', 'Неисправности пневмоударников и решения'],
  [67, 'Stok resimlerimiz', 'Our stock photos', 'Фотографии склада']
];

const GROUPS = [
  { title: ['Kuyu dibi ve kaya delgi', 'Down-the-hole and rock drilling', 'Погружное и скальное бурение'], items: [
    ['dth-bit-side', 20, 'DTH buton bit', 'DTH button bit', 'Коронка DTH'],
    ['dth-bit-face', 20, 'DTH bit, ayna görünümü', 'DTH bit, face view', 'Коронка DTH, вид на забой'],
    ['dth-bit-faces', 20, 'Farklı ayna profilleri', 'Different face profiles', 'Разные профили забоя'],
    ['button-bit', 8, 'Top-hammer buton bit', 'Top-hammer button bit', 'Штыревая коронка'],
    ['taphole-bit', 8, 'İçten delikli bit', 'Taphole drill bit', 'Коронка с центральным отверстием'],
    ['ext-rod', 8, 'Uzatma çubuğu', 'Extension rod', 'Удлинительная штанга']
  ] },
  { title: ['PDC matkaplar', 'PDC bits', 'Долота PDC'], items: [
    ['pdc-blue', 29, 'Çok bıçaklı PDC bit', 'Multi-blade PDC bit', 'Многолопастное долото PDC'],
    ['pdc-gold', 29, 'Yuvarlak profilli PDC bit', 'Round profile PDC bit', 'Долото PDC с круглым профилем'],
    ['pdc-side-a', 32, 'Spiral bıçaklı PDC bit', 'Spiral blade PDC bit', 'Долото PDC со спиральными лопастями'],
    ['pdc-face-b', 31, 'PDC bit, ayna görünümü', 'PDC bit, face view', 'Долото PDC, вид на забой']
  ] },
  { title: ['Üç kafalı ve bıçaklı matkaplar', 'Tricone and drag bits', 'Шарошечные и лопастные долота'], items: [
    ['rockbit-single', 10, 'Tek kafalı matkap', 'Single cone bit', 'Одношарошечное долото'],
    ['claw-heads', 10, 'Klav kesme başlıkları', 'Claw cutting heads', 'Режущие головки'],
    ['drag-jet', 19, 'Jet drag bit', 'Jet drag bit', 'Лопастное долото с промывкой'],
    ['drag-claw', 19, 'Pençeli bit', 'Claw bit', 'Когтевое долото'],
    ['drag-reamer', 19, 'Raybalar', 'Reamers', 'Расширители']
  ] },
  { title: ['Karot ve elmas takımlar', 'Core and diamond tools', 'Колонковый и алмазный инструмент'], items: [
    ['core-impreg', 15, 'Emprenye elmas tip', 'Impregnated diamond type', 'Импрегнированный алмазный тип'],
    ['core-tc', 15, 'Tungsten karbür tip', 'Tungsten carbide type', 'Тип с карбидом вольфрама'],
    ['core-tsp', 15, 'TSP (Geocube) tip', 'TSP (Geocube) type', 'Тип TSP (Geocube)'],
    ['core-shells', 14, 'Elmas portkron ve zırh', 'Diamond reaming shells', 'Алмазные расширители'],
    ['core-adapters', 13, 'Adaptör ve redüksiyonlar', 'Adapters and subs', 'Адаптеры и переходники'],
    ['swivel', 13, 'Su ve manevra başlıkları', 'Water swivels and hoisting plugs', 'Вертлюги и подъёмные пробки'],
    ['tray', 13, 'Karot sandıkları', 'Core tray boxes', 'Керновые ящики']
  ] },
  { title: ['Kovalar, burgular, el aletleri', 'Buckets, augers, hand tools', 'Буровые стаканы, шнеки, инструмент'], items: [
    ['bucket-rock', 37, 'Kaya kovası', 'Rock bucket', 'Скальный стакан'],
    ['bucket-clay', 37, 'Kil kovası', 'Clay bucket', 'Глинистый стакан'],
    ['auger-yellow', 37, 'Burgu', 'Auger', 'Шнек'],
    ['casing-driver', 37, 'Adaptör (casing driver)', 'Casing driver', 'Забивной адаптер'],
    ['tong', 9, 'Tong anahtarı', 'Tong key', 'Машинный ключ'],
    ['clamp', 9, 'Clamp', 'Clamp', 'Хомут'],
    ['chem-drums', 40, 'Sondaj köpüğü varilleri', 'Drilling foam drums', 'Бочки с буровой пеной']
  ] }
];

const STOCK = [
  ['stock-01', 67, 'Depo genel görünüm', 'Warehouse overview', 'Общий вид склада'],
  ['stock-03', 68, 'Tij rafları', 'Drill pipe racks', 'Стеллажи с трубами'],
  ['stock-04', 68, 'PDC bit stoku', 'PDC bit stock', 'Склад долот PDC'],
  ['stock-02', 67, 'Tricone bitler ve ekipman', 'Tricone bits and equipment', 'Шарошечные долота и оборудование'],
  ['stock-10', 70, 'PDC bit stoku', 'PDC bit stock', 'Склад долот PDC'],
  ['stock-11', 71, 'Depo rafları', 'Warehouse shelving', 'Складские стеллажи'],
  ['stock-08', 69, 'Tij rafları', 'Drill pipe racks', 'Стеллажи с трубами'],
  ['stock-14', 73, 'Depo rafları', 'Warehouse shelving', 'Складские стеллажи']
];

const SIZES = {"dth-bit-side":[413,742],"button-bit":[371,316],"core-tc":[810,506],"drag-reamer":[508,678],"dth-bit-face":[523,506],"ext-rod":[396,304],"stock-04":[1400,791],"auger-yellow":[718,1114],"stock-08":[1400,820],"core-impreg":[900,424],"stock-03":[1400,853],"swivel":[814,578],"core-tsp":[460,587],"pdc-face-b":[413,428],"drag-claw":[848,669],"stock-14":[1400,785],"stock-02":[1400,785],"drag-jet":[651,492],"stock-01":[1400,790],"tray":[900,438],"dth-bit-faces":[865,426],"pdc-side-a":[591,914],"tong":[889,1066],"claw-heads":[900,325],"pdc-gold":[485,586],"casing-driver":[437,812],"pdc-blue":[420,509],"core-adapters":[700,438],"friction-weld":[900,471],"stock-11":[1400,816],"chem-drums":[900,506],"taphole-bit":[482,376],"bucket-rock":[900,567],"stock-10":[1400,743],"rockbit-single":[464,712],"core-shells":[900,434],"clamp":[706,456],"bucket-clay":[518,535]};

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const pdfLink = (page) => `${PDF}#page=${page}`;
const img = (key, alt, cls = '') => {
  const [w, h] = SIZES[key];
  return `<img${cls ? ` class="${cls}"` : ''} src="${IMG}${key}.webp" width="${w}" height="${h}" alt="${esc(alt)}" loading="lazy" decoding="async" />`;
};

const plate = ([key, page, tr, en, ru]) => {
  const name = pick(tr, en, ru);
  return `<figure class="hb-plate"><a href="${pdfLink(page)}" target="_blank" rel="noopener" aria-label="${esc(name)} (${COPY.page}${page})">${img(key, name)}</a><figcaption>${esc(name)}<small>${COPY.page}${page}</small></figcaption></figure>`;
};

const photo = ([key, page, tr, en, ru]) => {
  const name = pick(tr, en, ru);
  return `<figure class="hb-photo">${img(key, name)}<figcaption>${esc(name)}</figcaption></figure>`;
};

function render() {
  const host = document.getElementById('hb-root');
  if (!host) return;
  const groups = GROUPS.map((g) => `<div class="hb-group"><h4>${esc(pick(...g.title))}</h4><div class="hb-grid">${g.items.map(plate).join('')}</div></div>`).join('');
  const chapters = CHAPTERS.map(([page, tr, en, ru]) => `<li><a href="${pdfLink(page)}" target="_blank" rel="noopener"><span>${esc(pick(tr, en, ru))}</span><b>${COPY.page}${page}</b></a></li>`).join('');
  host.innerHTML = `
    <div class="hb-dl">
      <div><h3>${esc(COPY.dlTitle)}</h3><p>${esc(COPY.dlMeta)}</p><p class="hb-note">${esc(COPY.dlNote)}</p></div>
      <a class="btn" href="${PDF}" download="nmg-sondaj-el-kitabi-2014.pdf">${esc(COPY.dlBtn)}<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="M12 4v11M7 11l5 5 5-5M5 20h14" /></svg></a>
    </div>
    <h3 class="sub">${esc(COPY.platesTitle)}</h3>
    ${groups}
    <div class="hb-weld">${img('friction-weld', COPY.weldTitle)}<div><h3>${esc(COPY.weldTitle)}</h3><p>${esc(COPY.weldText)}</p></div></div>
    <h3 class="sub">${esc(COPY.stockTitle)}</h3>
    <div class="hb-photos">${STOCK.map(photo).join('')}</div>
    <p class="hb-note">${esc(COPY.stockNote)}</p>
    <h3 class="sub">${esc(COPY.indexTitle)}</h3>
    <ol class="hb-index">${chapters}</ol>`;
  const title = document.getElementById('hb-title');
  const lede = document.getElementById('hb-lede');
  if (title) title.textContent = COPY.title;
  if (lede) lede.textContent = COPY.lede;
}

render();
