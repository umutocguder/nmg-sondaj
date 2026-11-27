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
    inch: pick('inç', 'inch', 'дюйм'),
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
    calc: pick('Saha hesaplayıcıları', 'Field calculators', 'Полевые калькуляторы'),
    calcHint: pick('El kitabındaki tablo ve kurallarla hesaplar. Sonuçlar katalog verisidir; uygulamadan önce bizimle teyit edin.', 'Calculations from the handbook tables and rules. Results are catalog data; confirm with us before use.', 'Расчёты по таблицам и правилам справочника. Результаты — каталожные данные; перед применением уточните у нас.'),
    air: pick('Kompresör hangi çekici çalıştırır?', 'Which hammers can my compressor run?', 'Какие пневмоударники потянет компрессор?'),
    airHint: pick('Çalışma basıncını ve kompresör kapasitesini girin; deniz seviyesindeki hava tüketimi bu kapasiteye sığan CS çekiçler listelenir.', 'Enter the working pressure and compressor capacity; CS hammers whose air consumption at sea level fits are listed.', 'Введите рабочее давление и производительность компрессора — будут показаны пневмоударники CS, расход воздуха которых на уровне моря укладывается в неё.'),
    pressure: pick('Basınç', 'Pressure', 'Давление'),
    capacity: pick('Kompresör kapasitesi (CFM)', 'Compressor capacity (CFM)', 'Производительность компрессора (CFM)'),
    needs: pick('ihtiyaç', 'needs', 'нужно'),
    noFit: pick('Bu kapasiteye sığan çekiç yok.', 'No hammer fits this capacity.', 'Ни один пневмоударник не укладывается в эту производительность.'),
    pipe: pick('Tij dizisi ağırlığı', 'Drill string weight', 'Масса бурильной колонны'),
    pipeHint: pick('API sondaj tijinin ölçüsünü, kalitesini ve boyunu seçin, derinliği yazın; gereken tij sayısı ve dizinin ağırlığı hesaplanır (el kitabındaki 6, 9 ve 12 m tij ağırlıkları).', 'Pick the API drill pipe size, grade and length and type the depth; the number of pipes and the string weight are calculated (handbook weights for 6, 9 and 12 m pipes).', 'Выберите размер, группу прочности и длину бурильной трубы API и введите глубину — будут рассчитаны число труб и масса колонны (масса труб 6, 9 и 12 м по справочнику).'),
    size: pick('Ölçü', 'Size', 'Размер'),
    grade: pick('Kalite', 'Grade', 'Группа прочности'),
    len: pick('Tij boyu', 'Pipe length', 'Длина трубы'),
    depth: pick('Derinlik (m)', 'Depth (m)', 'Глубина (м)'),
    pipes: pick('Tij sayısı', 'Number of pipes', 'Число труб'),
    pipeW: pick('Bir tijin ağırlığı', 'Weight of one pipe', 'Масса одной трубы'),
    stringW: pick('Dizi ağırlığı', 'String weight', 'Масса колонны'),
    pump: pick('Çamur pompası seçimi', 'Mud pump selection', 'Подбор шламового насоса'),
    pumpHint: pick('Kuyu derinliğini ve pompa devrini girin; derinlik basma kapasitesi yeten SP pompaları listelenir. Devir arttıkça pompa basıncı artar.', 'Enter the well depth and pump speed; SP pumps whose depth pumping capacity reaches it are listed. Pump pressure rises with speed.', 'Введите глубину скважины и частоту вращения насоса — будут показаны насосы SP, способные подать на эту глубину. С ростом оборотов давление насоса растёт.'),
    rpm: pick('Devir (dev/dk)', 'Speed (rpm)', 'Обороты (об/мин)'),
    reach: pick('basma kapasitesi', 'pumping capacity', 'глубина подачи'),
    foam: pick('Köpük dozajı', 'Foam dosage', 'Дозировка пены'),
    foamHint: pick('Su miktarını ton olarak yazın (1 ton su ≈ 1 m³). El kitabına göre 1 ton suya kuyu çapı, derinliği ve formasyona göre 2–6 kg köpük katılır.', 'Type the water in tonnes (1 tonne of water ≈ 1 m³). The handbook gives 2–6 kg of foam per tonne of water, depending on hole diameter, depth and formation.', 'Введите количество воды в тоннах (1 т воды ≈ 1 м³). По справочнику на 1 т воды добавляют 2–6 кг пены в зависимости от диаметра, глубины и породы.'),
    water: pick('Su (ton)', 'Water (tonnes)', 'Вода (т)'),
    foamOut: pick('Gereken köpük', 'Foam needed', 'Нужно пены'),
    wear: pick('Buton bit aşınma kontrolü', 'Button bit wear check', 'Проверка износа штыревой коронки'),
    wearHint: pick('Ölçtüğünüz değerleri girin; el kitabındaki kurallara göre matkabın durumu gösterilir.', 'Enter what you measured; the bit is checked against the handbook rules.', 'Введите измеренные значения — коронка будет проверена по правилам справочника.'),
    body: pick('Gövde çapı (mm)', 'Body diameter (mm)', 'Диаметр корпуса (мм)'),
    outer: pick('Butonların dıştan dışa ölçüsü (mm)', 'Outer button to outer button (mm)', 'Размер по наружным штырям (мм)'),
    protr: pick('Buton çıkıntısı (mm)', 'Button protrusion (mm)', 'Выступ штырей (мм)'),
    worn: pick('Yüzey aşınması (%)', 'Face wear (%)', 'Износ поверхности (%)'),
    okGauge: pick('Çap payı yeterli: butonlar gövdeden en az 0,8 mm büyük.', 'Gauge margin is fine: buttons are at least 0.8 mm over the body.', 'Запас по калибру достаточен: штыри больше корпуса не менее чем на 0,8 мм.'),
    badGauge: pick('Çap payı bitti: butonlar gövdeden 0,8 mm büyük olmalı; aşınma artık doğrudan gövdeye gelir.', 'Gauge margin is gone: buttons must be 0.8 mm over the body; wear now goes straight into the body.', 'Запас по калибру исчерпан: штыри должны быть больше корпуса на 0,8 мм; износ идёт прямо на корпус.'),
    okProt: pick('Buton çıkıntısı 9 mm sınırının altında.', 'Button protrusion is under the 9 mm limit.', 'Выступ штырей меньше предела 9 мм.'),
    badProt: pick('Butonlar 9 mm’den fazla çıkmış: matkabı kullanmayın, butonlar kırılır.', 'Buttons protrude more than 9 mm: do not use the bit, the buttons will break.', 'Штыри выступают более 9 мм: не используйте коронку, штыри сломаются.'),
    okWear: pick('Yüzey aşınması %25’in altında.', 'Face wear is under 25%.', 'Износ поверхности меньше 25%.'),
    badWear: pick('Aşınma yüzeyin %25’ine ulaştı: matkabı yeniden bileyin.', 'Wear has reached 25% of the face: regrind the bit.', 'Износ достиг 25% поверхности: перешлифуйте коронку.'),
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
      <p class="gd-inline"><label><span>${esc(C.inch)}</span><input id="gd-in" type="text" inputmode="decimal" placeholder="7 7/8" autocomplete="off" spellcheck="false" /></label> <output id="gd-in-out" class="gd-near"></output></p>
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

  /* Handbook data for the calculators: API drill pipes [size, thread, grade, kg at 6 m, 9 m, 12 m]; SP pumps [model, m at 1400 rpm, m at 1000 rpm, kg, Hp]. */
  const PIPES = [
    ['2 3/8″', 'API 2 3/8 IF', 'E-75', 67, 94, 121], ['2 3/8″', 'API 2 3/8 IF', 'X-95', 67, 94, 121], ['2 3/8″', 'API 2 3/8 IF', 'G-105', 67, 94, 121], ['2 3/8″', 'API 2 3/8 IF', 'S-135', 67, 94, 121],
    ['2 7/8″', 'API 2 7/8 IF', 'E-75', 110, 155, 200], ['2 7/8″', 'API 2 7/8 IF', 'X-95', 113, 158, 203], ['2 7/8″', 'API 2 7/8 IF', 'G-105', 113, 158, 203], ['2 7/8″', 'API 2 7/8 IF', 'S-135', 122, 167, 212],
    ['3 1/2″', 'API 3 1/2 IF', 'E-75', 135, 190, 245], ['3 1/2″', 'API 3 1/2 IF', 'X-95', 144, 198, 252], ['3 1/2″', 'API 3 1/2 IF', 'G-105', 146, 201, 256], ['3 1/2″', 'API 3 1/2 IF', 'S-135', 153, 207, 261],
    ['4″', 'API 4 IF', 'E-75', 169, 226, 283], ['4″', 'API 4 IF', 'X-95', 169, 226, 283], ['4″', 'API 4 IF', 'G-105', 170, 227, 284], ['4″', 'API 4 IF', 'S-135', 172, null, null],
    ['4 1/2″', 'API 4 1/2 IF', 'E-75', 196, 262, 328], ['4 1/2″', 'API 4 1/2 IF', 'X-95', 193, 259, 325], ['4 1/2″', 'API 4 1/2 IF', 'G-105', 187, 253, 319], ['4 1/2″', 'API 4 1/2 IF', 'S-135', 200, 266, 332],
    ['5″', 'API 4 1/2 IF', 'E-75', 213, 293, 373], ['5″', 'API 4 1/2 IF', 'X-95', 223, 303, 383], ['5″', 'API 4 1/2 IF', 'G-105', 220, 300, 380], ['5″', 'API 4 1/2 IF', 'S-135', 220, 300, 380], ['5″', 'API 5 1/2 FH', 'S-135', 250, 330, 410]
  ];
  const PUMPS = [['sp-1-santrifuj-pompa', 'SP-1', 400, 200, 160, 25], ['sp-2-santrifuj-pompa', 'SP-2', 600, 300, 220, 30], ['sp-3-santrifuj-pompa', 'SP-3', 900, 500, 300, 50]];
  const field = (id, label, value, attrs = 'type="number" inputmode="decimal" step="any" min="0"') => `<label><span>${esc(label)}</span><input id="${id}" ${attrs} value="${value}" /></label>`;

  function calcHtml() {
    const pipeOpt = PIPES.map((r, i) => `<option value="${i}">${r[0]} · ${r[1]} · ${r[2]}</option>`).join('');
    return `<section class="gd-block" aria-labelledby="gd-calc"><h2 class="sub" id="gd-calc">${esc(C.calc)}</h2><p class="gd-hint">${esc(C.calcHint)}</p>
      <div class="gd-calcs">
        <div class="gd-calc"><h3>${esc(C.air)}</h3><p class="gd-hint">${esc(C.airHint)}</p>
          <div class="gd-conv"><label><span>${esc(C.pressure)}</span><select id="gd-air-p">${[100, 150, 200, 250, 300, 350].map((v) => `<option value="${v}"${v === 200 ? ' selected' : ''}>${v} psi (${num(convert('pressure', v, 'psi', 'bar'), 1)} bar)</option>`).join('')}</select></label>
          ${field('gd-air-cap', C.capacity, 750)}</div><div id="gd-air-out" class="gd-list" aria-live="polite"></div></div>
        <div class="gd-calc"><h3>${esc(C.pipe)}</h3><p class="gd-hint">${esc(C.pipeHint)}</p>
          <div class="gd-conv"><label><span>${esc(C.size)} · ${esc(C.grade)}</span><select id="gd-pipe">${pipeOpt}</select></label>
          <label><span>${esc(C.len)}</span><select id="gd-pipe-l"><option value="3">6 m</option><option value="4" selected>9 m</option><option value="5">12 m</option></select></label>
          ${field('gd-pipe-d', C.depth, 300)}</div><dl class="gd-out" id="gd-pipe-out" aria-live="polite"></dl></div>
        <div class="gd-calc"><h3>${esc(C.pump)}</h3><p class="gd-hint">${esc(C.pumpHint)}</p>
          <div class="gd-conv">${field('gd-pump-d', C.depth, 350)}<label><span>${esc(C.rpm)}</span><select id="gd-pump-r"><option value="1400">1400</option><option value="1000">1000</option></select></label></div>
          <div id="gd-pump-out" class="gd-list" aria-live="polite"></div></div>
        <div class="gd-calc"><h3>${esc(C.foam)}</h3><p class="gd-hint">${esc(C.foamHint)}</p>
          <div class="gd-conv">${field('gd-foam-w', C.water, 10)}</div><dl class="gd-out" id="gd-foam-out" aria-live="polite"></dl></div>
        <div class="gd-calc"><h3>${esc(C.wear)}</h3><p class="gd-hint">${esc(C.wearHint)}</p>
          <div class="gd-conv">${field('gd-w-body', C.body, 152)}${field('gd-w-outer', C.outer, 153)}${field('gd-w-prot', C.protr, 6)}${field('gd-w-wear', C.worn, 10)}</div>
          <ul id="gd-wear-out" class="gd-checks" aria-live="polite"></ul></div>
      </div></section>`;
  }

  function wireCalcs(root, data) {
    const $ = (id) => root.querySelector(`#${id}`);
    const val = (id) => parseFloat($(id).value);
    const link = (id, label) => `<a href="${href({ u: id })}">${esc(label)}</a>`;
    // CS hammers: air consumption table rows "100 psi (6.8 bar)" -> "270 (6.8)" (CFM, printed m3/min)
    const cs = data.products.filter((p) => p.cat === 'dth-hammer' && p.tables.some((tb) => /CFM/.test(t(tb.title))));
    const airAt = (p, psi) => {
      const row = p.tables.find((tb) => /CFM/.test(t(tb.title))).rows.find((r) => parseInt(t(r[0]), 10) === psi);
      const m = row && String(t(row[1])).match(/([\d.]+)\s*\(([\d.]+)\)/);
      return m ? { cfm: Number(m[1]), m3: Number(m[2]) } : null;
    };
    const air = () => {
      const psi = Number($('gd-air-p').value);
      const cap = val('gd-air-cap');
      const fits = cs.map((p) => ({ p, a: airAt(p, psi) })).filter((x) => x.a && Number.isFinite(cap) && x.a.cfm <= cap).sort((a, b) => b.a.cfm - a.a.cfm);
      $('gd-air-out').innerHTML = fits.length ? `<ul>${fits.map(({ p, a }) => `<li>${link(p.id, t(p.name))} — ${esc(C.needs)} ${num(a.cfm, 1)} CFM (${num(a.m3, 2)} ${pick('m³/dk', 'm³/min', 'м³/мин')})</li>`).join('')}</ul>` : `<p>${esc(C.noFit)}</p>`;
    };
    const pipe = () => {
      const r = PIPES[Number($('gd-pipe').value)];
      const li = Number($('gd-pipe-l').value);
      const m = [0, 0, 0, 6, 9, 12][li];
      const kg = r[li];
      const d = val('gd-pipe-d');
      if (kg == null) { $('gd-pipe-out').innerHTML = `<div><dt>${esc(C.pipeW)}</dt><dd>—</dd></div>`; return; }
      const n = Number.isFinite(d) && d > 0 ? Math.ceil(d / m) : 0;
      $('gd-pipe-out').innerHTML = `<div><dt>${esc(C.pipeW)}</dt><dd>${num(kg, 0)} kg</dd></div><div><dt>${esc(C.pipes)}</dt><dd>${n}</dd></div><div><dt>${esc(C.stringW)}</dt><dd>${num(n * kg, 0)} kg (${num((n * kg) / 1000, 2)} t)</dd></div>`;
    };
    const pump = () => {
      const d = val('gd-pump-d');
      const k = $('gd-pump-r').value === '1400' ? 2 : 3;
      const ok = PUMPS.filter((r) => Number.isFinite(d) && r[k] >= d);
      $('gd-pump-out').innerHTML = ok.length ? `<ul>${ok.map((r) => `<li>${link(r[0], r[1])} — ${esc(C.reach)} ${r[k]} m · ${r[4]} kg · ${r[5]} Hp</li>`).join('')}</ul>` : `<p>${esc(C.none)}</p>`;
    };
    const foam = () => {
      const w = val('gd-foam-w');
      $('gd-foam-out').innerHTML = Number.isFinite(w) && w > 0 ? `<div><dt>${esc(C.foamOut)}</dt><dd>${num(w * 2, 1)} – ${num(w * 6, 1)} kg</dd></div>` : '';
    };
    const wear = () => {
      const out = [];
      const b = val('gd-w-body'); const o = val('gd-w-outer'); const pr = val('gd-w-prot'); const w = val('gd-w-wear');
      if (Number.isFinite(b) && Number.isFinite(o)) out.push(o - b >= 0.8 ? ['ok', C.okGauge] : ['bad', C.badGauge]);
      if (Number.isFinite(pr)) out.push(pr > 9 ? ['bad', C.badProt] : ['ok', C.okProt]);
      if (Number.isFinite(w)) out.push(w >= 25 ? ['bad', C.badWear] : ['ok', C.okWear]);
      $('gd-wear-out').innerHTML = out.map(([k, m]) => `<li class="gd-${k}">${esc(m)}</li>`).join('');
    };
    [['gd-air-p', air], ['gd-air-cap', air], ['gd-pipe', pipe], ['gd-pipe-l', pipe], ['gd-pipe-d', pipe], ['gd-pump-d', pump], ['gd-pump-r', pump], ['gd-foam-w', foam],
      ['gd-w-body', wear], ['gd-w-outer', wear], ['gd-w-prot', wear], ['gd-w-wear', wear]].forEach(([id, fn]) => $(id).addEventListener('input', fn));
    [air, pipe, pump, foam, wear].forEach((fn) => fn());
  }

  function view({ inline = false } = {}) {
    const heading = inline
      ? `<h2 id="rehber-title">${esc(C.title)}</h2>`
      : `<h1 id="ct-title">${esc(C.title)}</h1>`;
    return `${heading}<p class="lede">${esc(C.lede)}</p>
      <nav class="gd-toc" aria-label="${esc(C.title)}"><a href="#gd-conv">${esc(C.conv)}</a><a href="#gd-tables">${esc(C.tables)}</a><a href="#gd-mmin">${esc(C.mmin)}</a><a href="#gd-iadc">IADC</a><a href="#gd-find">${esc(C.finder)}</a><a href="#gd-calc">${esc(C.calc)}</a></nav>
      ${convHtml()}${tablesHtml()}${mmInHtml()}${iadcHtml()}${finderHtml()}${calcHtml()}`;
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

    // inch -> mm: "7 7/8", "8 1/2", "12" or "8.5"
    const inch = root.querySelector('#gd-in');
    const inOut = root.querySelector('#gd-in-out');
    inch.addEventListener('input', () => {
      const m = inch.value.trim().replace(',', '.').match(/^(\d+(?:\.\d+)?)?(?:\s*(\d+)\/(\d+))?\s*(?:″|"|in)?$/);
      const v = m && (m[1] || m[2]) ? Number(m[1] || 0) + (m[2] ? Number(m[2]) / Number(m[3]) : 0) : NaN;
      inOut.textContent = Number.isFinite(v) && v > 0 ? `${inch.value.trim()}″ = ${num(convert('length', v, 'in', 'mm'), 2)} mm` : '';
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
    wireCalcs(root, data);
  }

  return { title: C.title, view, wire };
}
