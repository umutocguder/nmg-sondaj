/**
 * Created by 11Hopem
 * Copyright (c) 2026 11Hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

/* Units and codes guide for the catalog page: unit converter, the handbook conversion tables, mm-inch table, IADC decoder and a hole-size finder. */

/* Conversion factors to one base unit per quantity (pressure: bar, flow: m3/min, volume: m3, speed: m/s, torque: Nm, length: mm). */
export const FACTORS = {
  pressure: { psi: 0.0689476, bar: 1, kgcm2: 0.980665, atm: 1.01325 },
  flow: { cfm: 0.0283168, m3min: 1, ls: 0.06 },
  volume: { cc: 0.000001, l: 0.001, m3: 1 },
  speed: { mmin: 1 / 60, ftmin: 0.00508, ms: 1 },
  torque: { lbft: 1.355818, kgm: 9.80665, nm: 1, lbin: 0.1129848 },
  length: { mm: 1, in: 25.4, ft: 304.8, m: 1000 }
};
export const convert = (group, value, from, to) => (value * FACTORS[group][from]) / FACTORS[group][to];

/* Letter suffixes defined in the handbook, longest first so GG and PD win over G and P. */
export const IADC_LETTERS = ['GG', 'PD', 'X', 'Y', 'Z', 'T', 'G', 'P'];
export function parseIadc(code) {
  const m = String(code).trim().toUpperCase().match(/^([1-8])([1-4])([1-7])([A-Z]*)$/);
  if (!m) return null;
  const letters = [];
  let rest = m[4];
  while (rest) {
    const hit = IADC_LETTERS.find((k) => rest.startsWith(k));
    const key = hit || rest[0];
    letters.push({ key, known: Boolean(hit) });
    rest = rest.slice(key.length);
  }
  return { series: Number(m[1]), formation: Number(m[2]), bearing: Number(m[3]), letters };
}

export function createGuide({ lang, t, esc, href }) {
  const pick = (tr, en, ru) => ({ tr, en, ru })[lang] || tr;
  const LOCALE = { tr: 'tr-TR', en: 'en-GB', ru: 'ru-RU' }[lang] || 'tr-TR';
  const num = (v, d = 4) => Number(v).toLocaleString(LOCALE, { maximumFractionDigits: d });

  const C = {
    title: pick('Birim ve kod rehberi', 'Units and codes guide', 'Справочник единиц и кодов'),
    lede: pick(
      'Sondajda kullanılan ölçü birimleri ve kodlar: basınç, hava debisi, hacim, hız, tork ve uzunluk dönüşümleri, milimetre–inç tablosu, üç konili matkapların IADC kodları ve kuyu çapına göre çekiç–bit seçimi.',
      'Units and codes used in drilling: conversions for pressure, air flow, volume, speed, torque and length, the millimetre–inch table, IADC codes of tricone bits and hammer–bit selection by hole size.',
      'Единицы и коды, используемые в бурении: перевод давления, расхода воздуха, объёма, скорости, момента и длины, таблица миллиметры–дюймы, коды IADC шарошечных долот и подбор пневмоударника и коронки по диаметру скважины.'
    ),
    conv: pick('Birim çevirici', 'Unit converter', 'Конвертер единиц'),
    convHint: pick('Bir değer yazın, aynı gruptaki tüm birimler hesaplanır.', 'Type a value; every unit in the group is calculated.', 'Введите значение — будут рассчитаны все единицы группы.'),
    value: pick('Değer', 'Value', 'Значение'),
    unit: pick('Birim', 'Unit', 'Единица'),
    group: pick('Büyüklük', 'Quantity', 'Величина'),
    tables: pick('Dönüşüm tabloları', 'Conversion tables', 'Таблицы перевода'),
    example: pick('Örnek', 'Example', 'Пример'),
    factor: pick('Çarpan', 'Factor', 'Множитель'),
    mmin: pick('Milimetre – inç tablosu', 'Millimetre – inch table', 'Таблица миллиметры – дюймы'),
    mminHint: pick('Satır tam inç, sütun inç kesridir; hücre milimetre karşılığıdır. Bir milimetre değeri yazın, en yakın inç ölçüsü işaretlenir.', 'Rows are whole inches, columns are inch fractions; each cell is the millimetre value. Type a millimetre value to mark the nearest inch size.', 'Строки — целые дюймы, столбцы — доли дюйма; в ячейке значение в миллиметрах. Введите миллиметры, чтобы выделить ближайший размер в дюймах.'),
    nearest: pick('En yakın inç ölçüsü', 'Nearest inch size', 'Ближайший размер в дюймах'),
    iadc: pick('IADC kod çözücü (üç konili matkaplar)', 'IADC code decoder (tricone bits)', 'Расшифровка кода IADC (шарошечные долота)'),
    iadcHint: pick('Üç haneli kodu ve varsa harf eklerini yazın (örnek: 517X, 325, 637GG).', 'Type the three-digit code and any letter suffix (for example 517X, 325, 637GG).', 'Введите трёхзначный код и буквенные индексы, если есть (например 517X, 325, 637GG).'),
    iadcBad: pick('Kod üç rakamla başlamalı: 1–8, 1–4, 1–7.', 'The code must start with three digits: 1–8, 1–4, 1–7.', 'Код должен начинаться с трёх цифр: 1–8, 1–4, 1–7.'),
    unknownLetter: pick('bu harf el kitabında tanımlı değil', 'this letter is not defined in the handbook', 'эта буква в справочнике не описана'),
    digit1: pick('1. hane — matkap tipi', '1st digit — bit type', '1-я цифра — тип долота'),
    digit2: pick('2. hane — formasyon', '2nd digit — formation', '2-я цифра — порода'),
    digit3: pick('3. hane — yatak ve çap koruma', '3rd digit — bearing and gauge', '3-я цифра — опора и калибр'),
    letters: pick('Harf ekleri', 'Letter suffixes', 'Буквенные индексы'),
    finder: pick('Kuyu çapına göre çekiç ve bit', 'Hammer and bit by hole size', 'Пневмоударник и коронка по диаметру скважины'),
    finderHint: pick('Delik çapını milimetre olarak yazın; o çapta delen DTH bitler ve bit aralığı ya da delgi aralığı bu çapı kapsayan DTH çekiçler listelenir.', 'Type the hole diameter in millimetres; DTH bits of that size and the DTH hammers whose bit or hole range covers it are listed.', 'Введите диаметр скважины в миллиметрах — будут показаны коронки DTH этого размера и пневмоударники DTH, диапазон коронок или скважин которых его включает.'),
    bits: pick('DTH bitler', 'DTH bits', 'Коронки DTH'),
    hammers: pick('DTH çekiçler', 'DTH hammers', 'Пневмоударники DTH'),
    none: pick('Bu çapta kayıt yok.', 'Nothing at this size.', 'Для этого диаметра ничего нет.'),
    misprint: pick('* Basılı tabloda 1 m/dk = 3,0167 m/sn yazılı; doğrusu 0,0167’dir (örnek satır 1000 m/dk = 16,7 m/sn ile uyumlu). Tablolardaki değerler hesapla gösterilmiştir.', '* The printed table reads 1 m/min = 3.0167 m/s; the correct value is 0.0167 (consistent with its example 1000 m/min = 16.7 m/s). Table values are calculated.', '* В печатной таблице указано 1 м/мин = 3,0167 м/с; верно 0,0167 (согласуется с примером 1000 м/мин = 16,7 м/с). Значения в таблицах рассчитаны.')
  };

  /* Factors to one base unit per group; labels follow the handbook. */
  const GROUPS = [
    { id: 'pressure', name: pick('Basınç', 'Pressure', 'Давление'), units: [['psi', 'PSI', FACTORS.pressure.psi], ['bar', 'bar', FACTORS.pressure.bar], ['kgcm2', 'kg/cm²', FACTORS.pressure.kgcm2], ['atm', 'atm', FACTORS.pressure.atm]] },
    { id: 'flow', name: pick('Hava akışı (debi)', 'Air flow', 'Расход воздуха'), units: [['cfm', 'CFM', FACTORS.flow.cfm], ['m3min', pick('m³/dk', 'm³/min', 'м³/мин'), FACTORS.flow.m3min], ['ls', pick('litre/sn', 'litre/s', 'л/с'), FACTORS.flow.ls]] },
    { id: 'volume', name: pick('Hava hacmi', 'Air volume', 'Объём воздуха'), units: [['cc', 'cc', FACTORS.volume.cc], ['l', pick('litre', 'litre', 'литр'), FACTORS.volume.l], ['m3', 'm³', FACTORS.volume.m3]] },
    { id: 'speed', name: pick('Hız', 'Speed', 'Скорость'), units: [['mmin', pick('m/dk', 'm/min', 'м/мин'), FACTORS.speed.mmin], ['ftmin', pick('ft/dk', 'ft/min', 'фут/мин'), FACTORS.speed.ftmin], ['ms', pick('m/sn', 'm/s', 'м/с'), FACTORS.speed.ms]] },
    { id: 'torque', name: pick('Tork', 'Torque', 'Крутящий момент'), units: [['lbft', 'lbft', FACTORS.torque.lbft], ['kgm', 'kgm', FACTORS.torque.kgm], ['nm', 'Nm', FACTORS.torque.nm], ['lbin', 'lbin', FACTORS.torque.lbin]] },
    { id: 'length', name: pick('Uzunluk', 'Length', 'Длина'), units: [['mm', 'mm', FACTORS.length.mm], ['in', pick('inç (″)', 'inch (″)', 'дюйм (″)'), FACTORS.length.in], ['ft', 'ft', FACTORS.length.ft], ['m', 'm', FACTORS.length.m]] }
  ];
  const unitOf = (g, id) => g.units.find((u) => u[0] === id);

  /* The handbook tables: [from, to, example base, printed differently]. */
  const TABLES = [
    ['volume', [['cc', 'l', 1000], ['l', 'm3', 1000]]],
    ['flow', [['cfm', 'm3min', 100], ['cfm', 'ls', 100], ['m3min', 'cfm', 10], ['m3min', 'ls', 10], ['ls', 'cfm', 100], ['ls', 'm3min', 100]]],
    ['pressure', [['psi', 'bar', 100], ['psi', 'kgcm2', 100], ['psi', 'atm', 100], ['bar', 'psi', 10], ['bar', 'kgcm2', 10], ['bar', 'atm', 10], ['atm', 'psi', 10], ['atm', 'bar', 10], ['atm', 'kgcm2', 10]]],
    ['speed', [['mmin', 'ftmin', 1000], ['mmin', 'ms', 1000, true], ['ftmin', 'mmin', 1000], ['ftmin', 'ms', 1000], ['ms', 'mmin', 10], ['ms', 'ftmin', 10]]],
    ['torque', [['lbft', 'kgm', 1000], ['lbft', 'nm', 1000], ['lbft', 'lbin', 1000], ['kgm', 'lbft', 100], ['kgm', 'nm', 100], ['kgm', 'lbin', 100], ['lbin', 'lbft', 1000], ['lbin', 'kgm', 1000], ['lbin', 'nm', 1000]]]
  ];
  const FRAC = ['0', '1/16', '1/8', '3/16', '1/4', '5/16', '3/8', '7/16', '1/2', '9/16', '5/8', '11/16', '3/4', '13/16', '7/8', '15/16'];

  const IADC1 = [null, pick('Yumuşak formasyon, çelik dişli', 'Soft formation, steel tooth', 'Мягкие породы, фрезерованное вооружение'), pick('Orta sert formasyon, çelik dişli', 'Medium hard formation, steel tooth', 'Средние породы, фрезерованное вооружение'), pick('Sert formasyon, çelik dişli', 'Hard formation, steel tooth', 'Твёрдые породы, фрезерованное вооружение'),
    pick('Yumuşak formasyon, tungsten karbür insörtlü', 'Soft formation, tungsten carbide insert', 'Мягкие породы, твердосплавные вставки'), pick('Orta sert formasyon, tungsten karbür insörtlü', 'Medium hard formation, tungsten carbide insert', 'Средние породы, твердосплавные вставки'), pick('Sert formasyon, tungsten karbür insörtlü', 'Hard formation, tungsten carbide insert', 'Твёрдые породы, твердосплавные вставки'),
    pick('Çok sert formasyon, tungsten karbür insörtlü', 'Very hard formation, tungsten carbide insert', 'Очень твёрдые породы, твердосплавные вставки'), pick('Çok çok sert formasyon, tungsten karbür insörtlü', 'Extremely hard formation, tungsten carbide insert', 'Крепчайшие породы, твердосплавные вставки')];
  const IADC2 = [null, pick('En yumuşak alt sınıf', 'Softest sub-class', 'Самый мягкий подкласс'), pick('Yumuşak-orta alt sınıf', 'Soft-medium sub-class', 'Мягко-средний подкласс'), pick('Orta-sert alt sınıf', 'Medium-hard sub-class', 'Средне-твёрдый подкласс'), pick('En sert alt sınıf', 'Hardest sub-class', 'Самый твёрдый подкласс')];
  const IADC3 = [null, pick('Masura rulmanlı, keçesiz', 'Non-sealed roller bearing', 'Негерметизированная роликовая опора'), pick('Havalı soğutmalı masura rulmanlı', 'Air cooled roller bearing', 'Роликовая опора с продувкой воздухом'), pick('Masura rulmanlı, çap korumalı', 'Non-sealed roller bearing, gauge protected', 'Негерметизированная роликовая опора с защитой калибра'),
    pick('Keçeli masura rulmanlı', 'Sealed roller bearing', 'Герметизированная роликовая опора'), pick('Keçeli masura rulmanlı, çap korumalı', 'Sealed roller bearing, gauge protected', 'Герметизированная роликовая опора с защитой калибра'), pick('Keçeli kayma yataklı', 'Sealed journal bearing', 'Герметизированная опора скольжения'), pick('Keçeli kayma yataklı, çap korumalı', 'Sealed journal bearing, gauge protected', 'Герметизированная опора скольжения с защитой калибра')];
  const LETTERS = [
    ['GG', pick('Çift sıra tungsten karbür geçmeli çap', 'Double gauge of tungsten carbide compacts', 'Два ряда твердосплавных вставок по калибру')],
    ['PD', pick('Tungsten karbür elmas geçmeli stabilizör tip', 'Stabilization pad with diamond compacts', 'Стабилизирующая площадка с алмазными вставками')],
    ['X', pick('Keski (chisel) insörtler', 'Chisel inserts', 'Клиновидные вставки')],
    ['Y', pick('Konik insörtler', 'Conical inserts', 'Конические вставки')],
    ['Z', pick('Diğer insört şekilleri', 'Other shape inserts', 'Вставки другой формы')],
    ['T', pick('Gelişmiş kalın diş sert dolgu', 'Enhanced thick teeth hardfacing', 'Усиленная наплавка утолщённых зубьев')],
    ['G', pick('Tek sıra tungsten karbür geçmeli çap', 'Single gauge of tungsten carbide compacts', 'Один ряд твердосплавных вставок по калибру')],
    ['P', pick('Tungsten karbür geçmeli stabilizör tip', 'Stabilization pad with tungsten carbide compacts', 'Стабилизирующая площадка с твердосплавными вставками')]
  ];

  function convHtml() {
    const g = GROUPS[0];
    return `<section class="gd-block" aria-labelledby="gd-conv"><h2 class="sub" id="gd-conv">${esc(C.conv)}</h2><p class="gd-hint">${esc(C.convHint)}</p>
      <div class="gd-conv">
        <label><span>${esc(C.group)}</span><select id="gd-group">${GROUPS.map((x) => `<option value="${x.id}">${esc(x.name)}</option>`).join('')}</select></label>
        <label><span>${esc(C.value)}</span><input id="gd-val" type="number" inputmode="decimal" step="any" value="100" /></label>
        <label><span>${esc(C.unit)}</span><select id="gd-unit">${g.units.map((u) => `<option value="${u[0]}">${esc(u[1])}</option>`).join('')}</select></label>
      </div>
      <dl class="gd-out" id="gd-out" aria-live="polite"></dl></section>`;
  }

  function tablesHtml() {
    const blocks = TABLES.map(([gid, rows]) => {
      const g = GROUPS.find((x) => x.id === gid);
      const body = rows.map(([a, b, base, fixed]) => {
        const ua = unitOf(g, a);
        const ub = unitOf(g, b);
        const f = ua[2] / ub[2];
        return `<tr><th scope="row">1 ${esc(ua[1])} = ${num(f, 4)} ${esc(ub[1])}${fixed ? '*' : ''}</th><td data-l="${esc(C.example)}">${num(base, 0)} ${esc(ua[1])} = ${num(base * f, 2)} ${esc(ub[1])}</td></tr>`;
      }).join('');
      return `<div class="gd-table"><h3>${esc(g.name)}</h3><div class="table-wrap"><table><thead><tr><th scope="col">${esc(C.factor)}</th><th scope="col">${esc(C.example)}</th></tr></thead><tbody>${body}</tbody></table></div></div>`;
    }).join('');
    return `<section class="gd-block" aria-labelledby="gd-tables"><h2 class="sub" id="gd-tables">${esc(C.tables)}</h2><div class="gd-tables">${blocks}</div><p class="gd-hint">${esc(C.misprint)}</p></section>`;
  }

  function mmInHtml() {
    const head = `<tr><th scope="col">″</th>${FRAC.map((f) => `<th scope="col">${f === '0' ? '0' : `${f}″`}</th>`).join('')}</tr>`;
    let rows = '';
    for (let i = 0; i <= 20; i += 1) {
      rows += `<tr><th scope="row">${i}″</th>${FRAC.map((f, k) => {
        const mm = (i + k / 16) * 25.4;
        const label = `${i ? i : ''}${i && k ? ' ' : ''}${k ? f : ''}${i || k ? '″' : '0'}`;
        return `<td data-mm="${mm.toFixed(2)}" data-l="${label}">${i === 0 && k === 0 ? '—' : num(mm, mm < 25 ? 2 : 1)}</td>`;
      }).join('')}</tr>`;
    }
    return `<section class="gd-block" aria-labelledby="gd-mmin"><h2 class="sub" id="gd-mmin">${esc(C.mmin)}</h2><p class="gd-hint">${esc(C.mminHint)}</p>
      <p class="gd-inline"><label><span>mm</span><input id="gd-mm" type="number" inputmode="decimal" step="any" placeholder="152" /></label> <output id="gd-near" class="gd-near"></output></p>
      <div class="table-wrap gd-mmtable"><table><thead>${head}</thead><tbody>${rows}</tbody></table></div></section>`;
  }

  function iadcHtml() {
    const list = (title, arr) => `<div class="gd-table"><h3>${esc(title)}</h3><dl class="gd-letters">${arr.map((x, i) => (x ? `<div><dt>${i}</dt><dd>${esc(x)}</dd></div>` : '')).join('')}</dl></div>`;
    return `<section class="gd-block" aria-labelledby="gd-iadc"><h2 class="sub" id="gd-iadc">${esc(C.iadc)}</h2><p class="gd-hint">${esc(C.iadcHint)}</p>
      <p class="gd-inline"><label><span>IADC</span><input id="gd-code" type="text" value="517X" maxlength="8" autocomplete="off" spellcheck="false" /></label></p>
      <dl class="gd-out" id="gd-code-out" aria-live="polite"></dl>
      <div class="gd-tables">${list(C.digit1, IADC1)}${list(C.digit2, IADC2)}${list(C.digit3, IADC3)}
        <div class="gd-table"><h3>${esc(C.letters)}</h3><dl class="gd-letters">${LETTERS.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></div></div></section>`;
  }

  function finderHtml() {
    return `<section class="gd-block" aria-labelledby="gd-find"><h2 class="sub" id="gd-find">${esc(C.finder)}</h2><p class="gd-hint">${esc(C.finderHint)}</p>
      <p class="gd-inline"><label><span>mm</span><input id="gd-hole" type="number" inputmode="numeric" step="1" value="152" /></label></p>
      <div id="gd-find-out" class="gd-find" aria-live="polite"></div></section>`;
  }

  function view({ inline = false } = {}) {
    const heading = inline
      ? `<h2 id="rehber-title">${esc(C.title)}</h2>`
      : `<h1 id="ct-title">${esc(C.title)}</h1>`;
    return `${heading}<p class="lede">${esc(C.lede)}</p>
      <nav class="gd-toc" aria-label="${esc(C.title)}"><a href="#gd-conv">${esc(C.conv)}</a><a href="#gd-tables">${esc(C.tables)}</a><a href="#gd-mmin">${esc(C.mmin)}</a><a href="#gd-iadc">IADC</a><a href="#gd-find">${esc(C.finder)}</a></nav>
      ${convHtml()}${tablesHtml()}${mmInHtml()}${iadcHtml()}${finderHtml()}`;
  }

  function wire(root, data) {
    const groupSel = root.querySelector('#gd-group');
    const unitSel = root.querySelector('#gd-unit');
    const val = root.querySelector('#gd-val');
    const out = root.querySelector('#gd-out');
    const calc = () => {
      const g = GROUPS.find((x) => x.id === groupSel.value);
      const u = unitOf(g, unitSel.value) || g.units[0];
      const v = parseFloat(val.value);
      out.innerHTML = Number.isFinite(v) ? g.units.map((x) => `<div><dt>${esc(x[1])}</dt><dd>${num((v * u[2]) / x[2], 4)}</dd></div>`).join('') : '';
    };
    groupSel.addEventListener('change', () => {
      const g = GROUPS.find((x) => x.id === groupSel.value);
      unitSel.innerHTML = g.units.map((u) => `<option value="${u[0]}">${esc(u[1])}</option>`).join('');
      calc();
    });
    unitSel.addEventListener('change', calc);
    val.addEventListener('input', calc);
    calc();

    const mm = root.querySelector('#gd-mm');
    const near = root.querySelector('#gd-near');
    const cells = [...root.querySelectorAll('.gd-mmtable td[data-mm]')].slice(1);
    mm.addEventListener('input', () => {
      cells.forEach((c) => c.classList.remove('gd-hit'));
      const v = parseFloat(mm.value);
      if (!Number.isFinite(v) || v <= 0) { near.textContent = ''; return; }
      const best = cells.reduce((a, c) => (Math.abs(c.dataset.mm - v) < Math.abs(a.dataset.mm - v) ? c : a));
      best.classList.add('gd-hit');
      near.textContent = `${C.nearest}: ${best.dataset.l} = ${num(best.dataset.mm, 2)} mm`;
    });

    const code = root.querySelector('#gd-code');
    const codeOut = root.querySelector('#gd-code-out');
    const decode = () => {
      const s = code.value.trim();
      const r = parseIadc(s);
      if (!r) { codeOut.innerHTML = s ? `<div><dt>!</dt><dd>${esc(C.iadcBad)}</dd></div>` : ''; return; }
      const label = (k) => (LETTERS.find(([x]) => x === k) || [k, C.unknownLetter])[1];
      codeOut.innerHTML = `<div><dt>${r.series}</dt><dd>${esc(IADC1[r.series])}</dd></div><div><dt>${r.formation}</dt><dd>${esc(IADC2[r.formation])}</dd></div><div><dt>${r.bearing}</dt><dd>${esc(IADC3[r.bearing])}</dd></div>${r.letters.map(({ key, known }) => `<div><dt>${key}</dt><dd>${esc(known ? label(key) : C.unknownLetter)}</dd></div>`).join('')}`;
    };
    code.addEventListener('input', decode);
    decode();

    const hole = root.querySelector('#gd-hole');
    const fout = root.querySelector('#gd-find-out');
    const find = () => {
      const v = parseFloat(hole.value);
      if (!Number.isFinite(v)) { fout.innerHTML = ''; return; }
      const bits = data.products.filter((p) => p.cat === 'dth-bit' && Math.abs(parseFloat(t(p.cols.mm)) - v) <= 6);
      const hams = data.products.filter((p) => {
        if (p.cat !== 'dth-hammer') return false;
        const r = String(t(p.cols.bitrange)).match(/(\d+)\D+(\d+)/);
        return r && v >= Number(r[1]) && v <= Number(r[2]);
      });
      const li = (p) => `<li><a href="${href({ u: p.id })}">${esc(t(p.name))}</a></li>`;
      fout.innerHTML = `<div><h3>${esc(C.bits)}</h3>${bits.length ? `<ul>${bits.map(li).join('')}</ul>` : `<p>${esc(C.none)}</p>`}</div><div><h3>${esc(C.hammers)}</h3>${hams.length ? `<ul>${hams.map(li).join('')}</ul>` : `<p>${esc(C.none)}</p>`}</div>`;
    };
    hole.addEventListener('input', find);
    find();
  }

  return { title: C.title, view, wire };
}
