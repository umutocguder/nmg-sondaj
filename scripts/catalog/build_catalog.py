# Created by 11Hopem
# Copyright (c) 2026 11Hopem. All rights reserved.
# Licensed under 11Hopem Proprietary License.
# Builds public/data/catalog.json from public/data/tech/*.json. Run: python3 scripts/catalog/build_catalog.py
import json, re, sys
import os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *

# ---------- spec labels ----------
K = {
 'dia': L('Çap', 'Diameter', 'Диаметр'),
 'sizes': L('Ölçüler', 'Sizes', 'Размеры'),
 'range': L('Çap aralığı', 'Size range', 'Диапазон диаметров'),
 'conn': L('Bağlantı', 'Connection', 'Присоединение'),
 'backhead': L('Üst bağlantı (backhead)', 'Backhead connection', 'Верхнее присоединение (backhead)'),
 'chuck': L('Şank / chuck tipi', 'Chuck (shank) configuration', 'Тип патрона (хвостовика)'),
 'bitrange': L('Uygun bit çapı', 'Available bit size', 'Применимый диаметр коронки'),
 'length': L('Boy (bitsiz)', 'Length (without bit)', 'Длина (без коронки)'),
 'od': L('Dış çap', 'Outside diameter', 'Наружный диаметр'),
 'bore': L('Silindir iç çapı', 'Cylinder bore', 'Диаметр цилиндра'),
 'stroke': L('Piston stroku', 'Piston stroke', 'Ход поршня'),
 'net': L('Net ağırlık (bitsiz)', 'Net weight (without bit)', 'Масса нетто (без коронки)'),
 'gross': L('Brüt ağırlık (ahşap sandıkla)', 'Gross weight (wooden box)', 'Масса брутто (в ящике)'),
 'weight': L('Ağırlık', 'Weight', 'Масса'),
 'hammer': L('Uyumlu çekiç', 'Matching hammer', 'Пневмоударник'),
 'hammer_od': L('Çekiç dış çapı', 'Hammer outside diameter', 'Наружный диаметр пневмоударника'),
 'model': L('Model', 'Model', 'Модель'),
 'thread': L('Diş tipi', 'Thread type', 'Тип резьбы'),
 'drg': L('Çizim no.', 'Drawing no.', 'Номер чертежа'),
 'wall': L('Boru et kalınlığı', 'Wall thickness', 'Толщина стенки'),
 'upset': L('Uç kalınlaştırma', 'Upset form', 'Тип высадки'),
 'grade': L('Boru kalitesi', 'Pipe grade', 'Группа прочности'),
 'tj': L('Tooljoint dış çapı', 'Tool joint OD', 'Наружный диаметр замка'),
 'pod': L('Boru dış çapı', 'Pipe OD', 'Наружный диаметр трубы'),
 'len': L('Tij boyu', 'Working length', 'Рабочая длина'),
 'iadc': L('IADC kodu', 'IADC code', 'Код IADC'),
 'type': L('Tip', 'Type', 'Тип'),
 'std': L('Standart', 'Standard', 'Стандарт'),
 'use': L('Kullanım', 'Application', 'Применение'),
 'cap': L('Öne çıkan', 'Key figure', 'Основной показатель'),
 'feat': L('Özellik', 'Feature', 'Особенность'),
 'qty': L('Kalemler', 'Items', 'Позиции'),
}
U = lambda v, u: f'{v} {u}'

CATS = [
 ('dth-hammer', L('Delik dibi (DTH) çekiçler', 'Down-the-hole hammers', 'Пневмоударники DTH'),
  L('Standart tip CS serisi kuyu dibi çekiçleri: bağlantı, bit aralığı, ölçü ve deniz seviyesinde hava tüketimi. Ters sirkülasyon (RC) çekici, Tornado serisi ve parça listeleriyle NMG-DTH yüksek basınç serisi de bu grupta.',
    'Standard type CS series down-the-hole hammers: connection, bit range, dimensions and air consumption at sea level. The reverse circulation (RC) hammer, the Tornado series and the NMG-DTH high pressure series with parts lists are in this group too.',
    'Пневмоударники CS стандартного типа: присоединение, диапазон коронок, размеры и расход воздуха на уровне моря. В группе также пневмоударник обратной циркуляции (RC), серия Tornado и серия высокого давления NMG-DTH с перечнями деталей.'),
  ['code', 'bitrange', 'od', 'conn'], 'tornado'),
 ('dth-bit', L('DTH bitler', 'DTH bits', 'Коронки DTH'),
  L('2 5/8″ ile 43″ arası delik dibi bitleri; her çap için standart çekiç tipi ve çekiç dış çapı. Dört ayna profili ve üç buton tipiyle.',
    'Down-the-hole bits from 2 5/8″ to 43″; standard hammer type and hammer outside diameter for every size. Four face designs and three button types.',
    'Коронки DTH от 2 5/8″ до 43″: стандартный пневмоударник и его наружный диаметр для каждого размера. Четыре профиля торца и три типа штырей.'),
  ['size', 'mm', 'hammer', 'hammer_od'], 'dth-bits-row'),
 ('tricone', L('Üç konili ve tek konili matkaplar', 'Tricone and single-cone bits', 'Шарошечные долота'),
  L('2″ ile 36″ arası çelik dişli ve tungsten karbür geçmeli üç konili kaya matkapları, IADC kod sistemi, diş ve çap koruma seçenekleri.',
    'Steel tooth and tungsten carbide insert three-cone rock bits from 2″ to 36″, the IADC code system, cutting structure and gauge protection options.',
    'Трёхшарошечные долота с фрезерованным и твердосплавным вооружением от 2″ до 36″, система кодов IADC, варианты вооружения и защиты калибра.'),
  ['size', 'iadc', 'conn'], 'tricone'),
 ('pdc', L('PDC ve elmas matkaplar', 'PDC and diamond bits', 'Долота PDC и алмазные'),
  L('PDC kater kesicili matkaplar (4 3/4″–17″), küçük çaplı PDC bitler, çelik gövdeli PDC bitler ve taramalı (bisentrik) elmas bit. 46 mm ile 915 mm arasındaki bütün ara ölçüler sipariş üzerine üretilir.',
    'PDC cutter bits (4 3/4″–17″), small diameter PDC bits, steel body PDC bits and the bicentric diamond bit. Every intermediate size from 46 mm to 915 mm is made to order.',
    'Долота с резцами PDC (4 3/4″–17″), PDC малого диаметра, PDC со стальным корпусом и бицентричное алмазное долото. Все промежуточные размеры от 46 до 915 мм изготавливаются под заказ.'),
  ['size', 'code', 'feat'], 'pdc-a59'),
 ('drag', L('Bıçaklı ve özel matkaplar', 'Drag and special bits', 'Лопастные и специальные долота'),
  L('Üç bıçaklı ve basamaklı drag bitler, jet drag bit, pençeli bit, raybalar, bıçaklar, delik genişletici ve klav kesme başlıkları.',
    'Three-blade and step type drag bits, jet drag bit, claw bit, reamers, blades, hole opener and claw cutting heads.',
    'Трёхлопастные и ступенчатые долота, струйное лопастное долото, когтевое долото, расширители, лопасти, расширитель скважины и режущие головки.'),
  ['size', 'conn'], 'drag-bits'),
 ('core', L('Karot ve elmas sondaj takımları', 'Core and diamond drilling tools', 'Колонковый и алмазный инструмент'),
  L('Emprenye, yüzeyi elmas dizili, tungsten karbür, PDC, TSP ve elektrolitik elmas karot bitleri; karotiyerler, yedekleri, tijler, muhafaza boruları ve yardımcı ekipman.',
    'Impregnated, surface set, tungsten carbide, PDC, TSP and electroplated diamond core bits; core barrels and their spares, rods, casings and accessories.',
    'Импрегнированные, однослойные, твердосплавные, PDC, TSP и гальванические алмазные коронки; колонковые снаряды и запчасти, трубы, обсадные трубы и принадлежности.'),
  ['size', 'type'], 'core-bits'),
 ('pipe', L('Sondaj tijleri ve ağırlıkları', 'Drill pipes and collars', 'Бурильные трубы и УБТ'),
  L('API standartlarında petrol, gaz, jeotermal ve su sondaj tijleri: her çap için diş tipi, kalite, tooljoint ölçüsü ve boy. Sürtünme kaynaklı tijler ve sondaj ağırlıkları.',
    'API drill pipes for oil, gas, geothermal and water wells: thread, grade, tool joint size and length for every size. Friction welded drill pipes and drill collars.',
    'Бурильные трубы по API для нефтяных, газовых, геотермальных и водяных скважин: резьба, группа прочности, замок и длина для каждого размера. Трубы со сваркой трением и УБТ.'),
  ['size', 'thread', 'grade', 'tj', 'len'], 'collars'),
 ('rock', L('Kaya delgi takımları', 'Rock drilling tools', 'Инструмент для бурения скальных пород'),
  L('Kendinden delmeli kaya saplamaları, buton bitler, şank adaptörleri, uzatma çubukları ve konik, integral delgi çubukları.',
    'Self-drilling rock bolts, button bits, shank adapters, extension rods and tapered and integral drill rods.',
    'Самосверлящие анкеры, штыревые коронки, хвостовики, удлинительные штанги, конические и интегральные штанги.'),
  ['type'], 'tapered-rod'),
 ('found', L('Zemin, kazık ve enjeksiyon', 'Foundation, piling and grouting', 'Фундаментное бурение и инъекция'),
  L('Fore kazık kovaları ve burguları, auger takımları, SPT karotiyerleri, jet-grouting ve enjeksiyon ekipmanı, pakerler, merkezleyiciler ve ters sirkülasyon ekipmanı.',
    'Piling buckets and augers, auger tools, SPT samplers, jet-grouting and grouting equipment, packers, stabilizers and reverse circulation equipment.',
    'Буровые ковши и шнеки, шнековый инструмент, пробоотборники SPT, оборудование для jet-grouting и инъекций, пакеры, центраторы и оборудование обратной циркуляции.'),
  ['type'], 'h:bucket-rock'),
 ('handling', L('Tutma ve sıkma ekipmanları', 'Handling tools and wrenches', 'Ключи и спуско-подъёмный инструмент'),
  L('Tong anahtarları, slipler, klampler, elevatörler ve boru, çubuk ve kablolu tüp anahtarları.',
    'Tong keys, slips, clamps, elevators and pipe, rod and wireline tube wrenches.',
    'Машинные ключи, клинья, хомуты, элеваторы, трубные, штанговые и колонковые ключи.'),
  ['size'], 'h:tong'),
 ('machine', L('Makineler ve pompalar', 'Machines and pumps', 'Машины и насосы'),
  L('Zemin etüt makinesi, taşınabilir delici makine, mini kazık makinesi, karot kesme makinesi ve SP serisi santrifüj çamur pompaları.',
    'Ground survey machine, mobile drill rig, mini pile machine, core cutting machine and SP series centrifugal mud pumps.',
    'Установка для инженерных изысканий, мобильная буровая установка, мини-сваебойная установка, кернорезный станок и центробежные шламовые насосы серии SP.'),
  ['cap'], 'ky125'),
 ('chem', L('Köpük ve kimyasallar', 'Foam and chemicals', 'Пена и химреагенты'),
  L('Havalı sondaj için köpük yapıcı, DTH çekiç yağı ve sondaj kimyasalları.',
    'Foaming agent for air drilling, DTH hammer oil and drilling chemicals.',
    'Пенообразователь для бурения с продувкой воздухом, масло для пневмоударников и буровые химреагенты.'),
  ['cap'], 'h:chem-drums'),
]
COLS = {
 'code': L('Model / kod', 'Model / code', 'Модель / код'), 'bitrange': K['bitrange'], 'od': K['od'], 'conn': K['conn'],
 'weight': K['weight'], 'size': K['dia'], 'mm': L('mm', 'mm', 'мм'), 'hammer': K['hammer'], 'hammer_od': K['hammer_od'],
 'iadc': K['iadc'], 'feat': L('Teknolojik özellikler', 'Technological features', 'Технологические особенности'),
 'type': K['type'], 'thread': K['thread'], 'grade': K['grade'], 'tj': K['tj'], 'len': K['len'], 'cap': K['cap'],
}

P = []
def img(name):
    folders = {'h': '/assets/handbook/', 'p': '/assets/products/'}
    if ':' in name:
        f, n = name.split(':', 1); return folders[f] + n
    return '/assets/catalog/' + name
def add(id, cat, name, imgs=(), code='', cols=None, text=(), specs=(), tables=(), feats=(), lists=(), note=None, related=(), caps=None):
    P.append({'id': id, 'cat': cat, 'name': name, 'code': code, 'imgs': [img(i) for i in imgs], 'caps': caps or [], 'cols': cols or {},
              'text': list(text), 'specs': [[K[k] if isinstance(k, str) else k, v] for k, v in specs],
              'tables': list(tables), 'feats': list(feats), 'lists': list(lists), 'note': note, 'related': list(related)})

def inch_mm(s):
    s = s.replace('″', '').replace('"', '').strip()
    m = re.match(r'(\d+)(?:\s+(\d+)/(\d+))?$', s)
    v = int(m.group(1)) + (int(m.group(2)) / int(m.group(3)) if m.group(2) else 0)
    return round(v * 25.4, 1)
def fmt_mm(v): return (f'{v:.1f}'.rstrip('0').rstrip('.'))

# ---------- DTH hammers (CS series) ----------
OWN = L('üreticinin kendi modeli (Kore)', "manufacturer's own model (Korea)", 'собственная модель производителя (Корея)')
def clean(s): return re.sub(r'\s+', ' ', s.replace('\n', ' ')).strip()
def chuck_val(s):
    s = clean(s)
    if 'KOREAN OWN' in s:
        pre = s.replace('KOREAN OWN MODEL', '').strip()
        return {k: (pre + ' · ' if pre else '') + v for k, v in OWN.items()}
    s = re.sub(r',?\s+(A\d|SD\d)', r' · \1', s)
    return s
def length_val(s):
    s = clean(s)
    parts = re.findall(r'(IR|MS)\s?(\d+)', s)
    return ' · '.join(f'{n} mm ({t})' for t, n in parts) if parts else s + ' mm'
def conn_val(s):
    s = clean(s).replace('API ', '').replace(' REG PIN', '')
    return {'tr': f'API {s} REG pin', 'en': f'API {s} REG pin'}
hammers = []
for tb, at in ((block(44, 0), block(45, 1)), (block(44, 1), block(45, 2))):
    models = [clean(c['en']).replace('- ', '-').replace(' (LOW)', ' (LOW)') for c in tb['columns'][1:]]
    rows = {clean(r[0]).upper(): r[1:] for r in tb['rows']}
    get = lambda key: next(v for k, v in rows.items() if k.startswith(key))
    air = [(clean(r[1]), r[2:]) for r in at['rows']]
    for i, m in enumerate(models):
        m = m.replace('CS -', 'CS-').replace('CS- ', 'CS-').replace(' ', ' ')
        m = re.sub(r'CS\s*-\s*', 'CS-', m)
        hammers.append({'model': m, 'conn': get('(BACKHEAD)')[i], 'chuck': get('CHUCK')[i], 'bits': clean(get('AVAILABLE')[i]),
                        'len': get('LENGTH')[i], 'od': get('OUTSIDE')[i], 'bore': get('CYLINDER')[i], 'stroke': get('PISTON')[i],
                        'net': get('NET')[i], 'gross': get('GROSS')[i],
                        'air': [(p, (vals[i] if i < len(vals) else '').strip()) for p, vals in air]})
AIR_FIX = '100PSI (6.8BAR)'
def pressure_label(p):
    p = AIR_FIX + '*' if p.startswith('600') else p
    return re.sub(r'(\d+)\s*PSI\s*\(([\d.]+)\s*BAR\)', r'\1 psi (\2 bar)', p)
for h in hammers:
    lo, hi = re.findall(r'\d+', h['bits'])
    h['lo'], h['hi'] = int(lo), int(hi)
    slug = 'dth-cekic-' + h['model'].lower().replace(' (low)', '-low').replace('cs-', 'cs')
    h['id'] = slug
    air_rows = [[pressure_label(p), v] for p, v in h['air'] if v]
    note = None
    if any(p.startswith('600') for p, v in h['air'] if v):
        note = L('* Basılı tabloda bu satırın basınç etiketi yerine "600 (15.3)" yazılı; sıralamaya göre 100 PSI (6,8 bar) satırı olduğu kabul edildi.',
                 '* The printed table shows "600 (15.3)" instead of the pressure label of this row; by its position it is taken as the 100 PSI (6.8 bar) row.',
                 '* В печатной таблице вместо давления этой строки указано «600 (15.3)»; по порядку строк принято значение 100 PSI (6,8 бар).')
    net = h['net'].strip()
    specs = [('backhead', conn_val(h['conn'])), ('chuck', chuck_val(h['chuck'])), ('bitrange', f"{h['lo']}–{h['hi']} mm"),
             ('length', length_val(h['len'])), ('od', U(h['od'], 'mm')), ('bore', U(h['bore'], 'mm')), ('stroke', U(h['stroke'], 'mm'))]
    add(h['id'], 'dth-hammer', L(f"{h['model']} DTH çekiç", f"{h['model']} DTH hammer", f"Пневмоударник {h['model']}"),
        imgs=['dth-cutaway', 'dth-site'], code=h['model'],
        cols={'code': h['model'], 'bitrange': f"{h['lo']}–{h['hi']} mm", 'od': U(h['od'], 'mm'), 'conn': conn_val(h['conn'])},
        text=[L(f"Standart tip {h['model']} kuyu dibi (DTH) çekici. {h['lo']}–{h['hi']} mm çaplı bitlerle çalışır; dış çapı {h['od']} mm.",
                f"Standard type {h['model']} down-the-hole hammer. Works with {h['lo']}–{h['hi']} mm bits; outside diameter {h['od']} mm.",
                f"Пневмоударник стандартного типа {h['model']}. Работает с коронками {h['lo']}–{h['hi']} мм; наружный диаметр {h['od']} мм.")],
        specs=specs,
        tables=[{'title': L('Hava tüketimi, deniz seviyesinde — CFM (m³/dk)', 'Air consumption at sea level — CFM (m³/min)', 'Расход воздуха на уровне моря — CFM (м³/мин)'),
                 'cols': [L('Basınç', 'Pressure', 'Давление'), L('Hava tüketimi, CFM (m³/dk)', 'Air consumption, CFM (m³/min)', 'Расход воздуха, CFM (м³/мин)')], 'rows': air_rows}] if air_rows else [],
        note=note)
    h['net_v'] = net

add('rc5-ters-sirkulasyon-cekici', 'dth-hammer', L('RC5 ters sirkülasyon çekici', 'RC5 reverse circulation hammer', 'Пневмоударник обратной циркуляции RC5'),
    imgs=['rc5'], code='RC5',
    cols={'code': 'RC5', 'bitrange': '—', 'od': '—', 'conn': '—'},
    text=[L('Ters sirkülasyon (RC) sondajında numunenin çekicin içinden yüzeye taşındığı çekiç. Patlatılmış görünümde 31 parçası numaralı olarak gösterilir.',
            'Hammer for reverse circulation (RC) drilling, where the sample travels up through the hammer. The exploded view shows its 31 numbered parts.',
            'Пневмоударник для бурения с обратной циркуляцией (RC), при котором шлам поднимается через пневмоударник. На покомпонентной схеме показаны 31 пронумерованная деталь.')],
    lists=[{'title': L('Parça listesi', 'Parts list', 'Перечень деталей'), 'items': [N(clean(x['en']), clean(x['en']), clean(x['ru'])) for x in block(23, 0)['items']], 'ordered': True}])
tor = [c for c in block(20, 0)['items'] if '?' not in c['tr']]
add('tornado-dth-cekic-serisi', 'dth-hammer', L('Tornado serisi DTH çekiçler', 'Tornado series DTH hammers', 'Пневмоударники серии Tornado'),
    imgs=['tornado', 'dth-site'], code='Tornado 400 · 450 · 800',
    cols={'code': 'Tornado', 'bitrange': '—', 'od': '—', 'conn': '—'},
    text=[L('Delik dibi çekiç ve delici bit grubunda yer alan Tornado serisi çekiçler. Gövdesi okunabilen modeller: Tornado 400, Tornado 450 ve Tornado 800.',
            'Tornado series hammers from the down-the-hole hammer and bit range. Models legible on the body: Tornado 400, Tornado 450 and Tornado 800.',
            'Пневмоударники серии Tornado из линейки погружных пневмоударников и коронок. Модели, читаемые на корпусе: Tornado 400, Tornado 450 и Tornado 800.')])

# ---------- NMG-DTH high pressure series (supplier brochures in docs/kaynak-belgeler, sold under the NMG name) ----------
PART = {
 'ts': L('Üst bağlantı (top sub)', 'Top sub', 'Верхний переходник'), 'or': L('O-ring', 'O-ring', 'Уплотнительное кольцо'),
 'cv': L('Çek valf', 'Check valve', 'Обратный клапан'), 'sp': L('Yay', 'Spring', 'Пружина'),
 'rb': L('Kauçuk tampon', 'Rubber buffer', 'Резиновый амортизатор'), 'ds': L('Disk yay', 'Disc spring', 'Тарельчатая пружина'),
 'vs': L('Valf yuvası (hava dağıtıcı)', 'Valve seat (air distributor)', 'Седло клапана (воздухораспределитель)'),
 'ic': L('İç silindir', 'Inner cylinder', 'Внутренний цилиндр'), 'pi': L('Piston', 'Piston', 'Поршень'),
 'pc': L('Dış gömlek (dış silindir)', 'Piston case (outer cylinder)', 'Корпус (наружный цилиндр)'),
 'gs': L('Kılavuz burç', 'Guide sleeve', 'Направляющая втулка'), 'cl': L('Segman', 'Circlip', 'Стопорное кольцо'),
 'rr': L('Bit tutucu halka', 'Retainer ring', 'Удерживающее кольцо коронки'), 'st': L('Durdurma halkası', 'Stop ring', 'Упорное кольцо'),
 'dc': L('Tahrik kovanı (drive chuck)', 'Drive chuck', 'Шлицевая букса (патрон)'), 'bit': L('Bit', 'Drill bit', 'Буровая коронка'),
}
FV = L('ayak valfli', 'foot valve', 'с донным клапаном')
NMG_DTH = [  # id, class, qualifier, shank, length, weight, od, thread, hole lo-hi, MPa lo-hi, rpm, air [(MPa, m3/min)], parts [(key, kg)]
 ('nmg-dth-35-ayak-valfli', '3.5″', FV, 'DHD3.5', 928, '25', 82, '2 3/8″', (90, 110), ('1.0', '1.7'), '30–60', [('1.0', '4.5'), ('1.5', '8.5')],
  [('ts', '4.4'), ('or', '0.01'), ('cv', '0.2'), ('sp', '0.02'), ('rb', '0.02'), ('vs', '1.4'), ('ic', '1.7'), ('pi', '5.6'), ('pc', '9.5'), ('st', '0.1'), ('or', '0.01'), ('dc', '2.1'), ('bit', '')]),
 ('nmg-dth-35', '3.5″', None, 'ND35A', 886, '24.2', 82, '2 3/8″', (90, 115), ('1.0', '1.7'), '30–50', [('1.0', '4'), ('1.5', '6.5')],
  [('ts', '4.5'), ('or', '0.01'), ('cv', '0.13'), ('sp', '0.02'), ('vs', '0.76'), ('ic', '1.45'), ('pi', '4.8'), ('pc', '9.5'), ('gs', '0.9'), ('rr', '0.15'), ('or', '0.01'), ('dc', '1.9'), ('bit', '')]),
 ('nmg-dth-40', '4″', None, 'ND45A (DHD340A)', 986, '40.5', 99, '2 3/8″', (110, 135), ('1.0', '2.2'), '30–60', [('1.0', '5'), ('1.8', '9')],
  [('ts', '8.1'), ('or', '0.01'), ('cv', '0.3'), ('sp', '0.04'), ('vs', '1.5'), ('ic', '2.1'), ('pi', '8.4'), ('pc', '15'), ('gs', '1'), ('rr', '0.2'), ('or', '0.01'), ('dc', '3.6'), ('bit', '')]),
 ('nmg-dth-50', '5″', '2 3/8″ REG', 'ND55A (DHD350A)', 1122, '70', 126, '2 3/8″', (136, 155), ('1.0', '2.5'), '30–60', [('1.0', '7'), ('1.5', '13')],
  [('ts', '14'), ('or', '0.01'), ('cv', '0.6'), ('sp', '0.06'), ('vs', '2.15'), ('ic', '3.3'), ('pi', '15.5'), ('pc', '24.2'), ('gs', '2.64'), ('rr', '0.5'), ('or', '0.01'), ('dc', '7'), ('bit', '')]),
 ('nmg-dth-50-3-1-2-reg', '5″', '3 1/2″ REG', 'ND55S', 1119, '62', 117, '3 1/2″', (127, 145), ('1.0', '2.5'), '30–60', [('1.0', '6'), ('1.5', '12')],
  [('ts', '13.5'), ('or', '0.01'), ('cv', '0.6'), ('sp', '0.06'), ('vs', '1.85'), ('ic', '3.1'), ('pi', '11.8'), ('pc', '22.5'), ('gs', '2.3'), ('cl', '0.02'), ('rr', '0.5'), ('or', '0.01'), ('dc', '5.8'), ('bit', '')]),
 ('nmg-dth-60', '6″', None, 'ND65A (DHD360A)', 1210, '106', 148, '3 1/2″', (158, 190), ('1.2', '2.5'), '30–60', [('1.8', '16'), ('2.4', '23')],
  [('ts', '21.5'), ('or', '0.01'), ('ds', '0.34'), ('cv', '0.56'), ('sp', '0.05'), ('vs', '4.3'), ('ic', '4.2'), ('pi', '23'), ('pc', '36.5'), ('gs', '6.3'), ('cl', '0.02'), ('rr', '1'), ('or', '0.01'), ('dc', '8.2'), ('bit', '')]),
 ('nmg-dth-70', '7″', None, 'ND75A', 1225, '143.5', 165, '3 1/2″', (178, 216), ('1.5', '2.8'), '30–60', [('1.8', '21'), ('2.4', '28')],
  [('ts', '31.2'), ('or', '0.01'), ('ds', '0.5'), ('cv', '0.65'), ('sp', '0.09'), ('vs', '5.5'), ('ic', '5.5'), ('pi', '34.5'), ('pc', '47'), ('gs', '5.65'), ('cl', '0.02'), ('rr', '1.3'), ('dc', '11.5'), ('bit', '')]),
 ('nmg-dth-80', '8″', None, 'ND85A (DHD380A)', 1354, '193', 185, '4 1/2″', (198, 254), ('1.5', '3.3'), '30–60', [('1.8', '25'), ('2.4', '34')],
  [('ts', '38.5'), ('or', '0.02'), ('cv', '0.65'), ('sp', '0.1'), ('vs', '6.2'), ('ic', '7.4'), ('pi', '44.5'), ('pc', '69.5'), ('gs', '6.1'), ('rr', '1.2'), ('or', '0.01'), ('dc', '19.3'), ('bit', '')]),
 ('nmg-dth-100', '10″', None, 'NUMA100A', 1475, '299.5', 225, '5 1/2″', (254, 311), ('1.5', '3.3'), '25–50', [('1.8', '36'), ('2.4', '58')],
  [('ts', '62'), ('or', '0.02'), ('cv', '1.5'), ('sp', '0.2'), ('vs', '13.5'), ('ic', '13'), ('pi', '71.5'), ('pc', '98'), ('gs', '11.5'), ('rr', '2.2'), ('or', '0.02'), ('dc', '26'), ('bit', '')]),
]
K.update(pressure=L('Çalışma basıncı', 'Working pressure', 'Рабочее давление'),
         rpm=L('Önerilen dönüş hızı', 'Recommended rotation speed', 'Рекомендуемая частота вращения'),
         holerange=L('Delgi çapı aralığı', 'Hole range', 'Диаметр скважины'))
def rpm(v): return L(f'{v} dev/dk', f'{v} rpm', f'{v} об/мин')
def mpa_bar(v): return f'{v} MPa ({fmt_mm(float(v) * 10)} bar)'
def m3_cfm(v): return L(f'{v} m³/dk ({round(float(v) * 35.3147)} CFM)', f'{v} m³/min ({round(float(v) * 35.3147)} CFM)', f'{v} м³/мин ({round(float(v) * 35.3147)} CFM)')
def parts_table(parts, weights=True):
    cols = [L('No.', 'No.', '№'), L('Parça', 'Part', 'Деталь')] + ([L('Ağırlık', 'Weight', 'Масса')] if weights else [])
    rows = [[f'{i:02d}', PART[k]] + ([U(w, 'kg') if w else '—'] if weights else []) for i, (k, w) in enumerate(parts, 1)]
    return {'title': L('Parça listesi', 'Parts list', 'Перечень деталей'), 'cols': cols, 'rows': rows}
AIR_NOTE = L('Hava tüketimi belirtilen basınçtaki değerdir; CFM karşılığı 1 m³/dk = 35,31 CFM ile hesaplandı. Parça ağırlıkları tek parça içindir.',
             'Air consumption is given at the stated pressure; CFM is converted with 1 m³/min = 35.31 CFM. Part weights are per piece.',
             'Расход воздуха указан при заданном давлении; CFM пересчитан как 1 м³/мин = 35,31 CFM. Масса деталей указана за штуку.')
NMG_DTH_IDS = []
for (id, cls, qual, shank, length, wt, od, thread, (lo, hi), (plo, phi), rot, air, parts) in NMG_DTH:
    q = (lambda lang: f" ({qual if isinstance(qual, str) else qual[lang]})") if qual else (lambda lang: '')
    code = f'NMG-DTH {cls}' + (' FV' if qual is FV else f' · {qual}' if qual else '')
    conn = {'tr': f'API {thread} REG pin', 'en': f'API {thread} REG pin'}
    text = [L(f'{cls} sınıfı yüksek basınçlı NMG-DTH kuyu dibi çekici. {lo}–{hi} mm çaplı deliklerde, {plo}–{phi} MPa basınçla çalışır; dış çapı {od} mm, bitsiz boyu {length} mm.',
              f'{cls} class high pressure NMG-DTH down-the-hole hammer. Drills {lo}–{hi} mm holes at {plo}–{phi} MPa; outside diameter {od} mm, length without bit {length} mm.',
              f'Пневмоударник высокого давления NMG-DTH класса {cls}. Бурит скважины {lo}–{hi} мм при давлении {plo}–{phi} МПа; наружный диаметр {od} мм, длина без коронки {length} мм.')]
    lists = []
    if qual is FV:
        text.append(L('Ayak valfli (naylon borulu) bitlerle çalışan, valfsiz hava dağıtımlı yüksek basınç çekici.',
                      'High pressure hammer with valveless air distribution, working with foot valve (nylon tube) bits.',
                      'Пневмоударник высокого давления с бесклапанным воздухораспределением, работает с коронками с донным клапаном (нейлоновой трубкой).'))
        lists.append({'title': L('Başlıca özellikler', 'Main features', 'Основные особенности'), 'ordered': False, 'items': [
            L('Valfsiz hava dağıtımı; güvenilir çalışma.', 'Valveless air distribution; reliable operation.', 'Бесклапанное воздухораспределение; надёжная работа.'),
            L('Basit piston yapısı; uzun ömür.', 'Simple piston design; long service life.', 'Простая конструкция поршня; долгий срок службы.'),
            L('Verimli enerji aktarımı: daha hızlı delme, daha az hava ve yağ tüketimi.', 'Efficient energy transfer: faster drilling, lower air and oil consumption.', 'Эффективная передача энергии: выше скорость бурения, ниже расход воздуха и масла.'),
            L('Az iç parça ve sade yapı; bütün parçalar ısıl işlemli olduğu için arıza az, ömür uzun, bakım kolay.', 'Few internal parts and a simple structure; all parts are heat treated, so failures are rare, life is long and maintenance is easy.', 'Мало внутренних деталей и простая конструкция; все детали термообработаны, поэтому отказов мало, срок службы долгий, обслуживание простое.'),
            L('Üst bağlantı ve tahrik kovanı dış gövdeye dişle bağlanır; sökmesi kolaydır.', 'The top sub and the drive chuck are threaded to the outer cylinder, so it is easy to dismantle.', 'Верхний переходник и шлицевая букса соединены с наружным цилиндром резьбой, поэтому разборка простая.')]})
    add(id, 'dth-hammer', L(f'NMG-DTH {cls} DTH çekiç' + q('tr'), f'NMG-DTH {cls} DTH hammer' + q('en')),
        imgs=['dth-cutaway', 'dth-site'], code=code,
        cols={'code': code, 'bitrange': f'{lo}–{hi} mm', 'od': U(od, 'mm'), 'conn': conn},
        text=text,
        specs=[('backhead', conn), ('chuck', shank), ('holerange', f'{lo}–{hi} mm'), ('length', U(length, 'mm')), ('od', U(od, 'mm')),
               ('pressure', f'{plo}–{phi} MPa ({fmt_mm(float(plo) * 10)}–{fmt_mm(float(phi) * 10)} bar)'), ('rpm', rpm(rot))],
        tables=[{'title': L('Hava tüketimi', 'Air consumption', 'Расход воздуха'), 'cols': [L('Basınç', 'Pressure', 'Давление'), L('Hava tüketimi', 'Air consumption', 'Расход воздуха')],
                 'rows': [[mpa_bar(p), m3_cfm(v)] for p, v in air]}, parts_table(parts)],
        lists=lists, note=AIR_NOTE)
    NMG_DTH_IDS.append((id, lo, hi))

add('sd1080-dth-cekic', 'dth-hammer', L('SD1080 10″ DTH çekiç (6 5/8″ REG)', 'SD1080 10″ DTH hammer (6 5/8″ REG)', 'Пневмоударник SD1080 10″ (6 5/8″ REG)'),
    imgs=['dth-cutaway', 'dth-site'], code='SD1080',
    cols={'code': 'SD1080', 'bitrange': '—', 'od': '225 mm', 'conn': {'tr': 'API 6 5/8″ REG pin', 'en': 'API 6 5/8″ REG pin'}},
    text=[L('10″ sınıfı SD1080 kuyu dibi çekici; SD10A şanklı bitlerle çalışır. Kesit çiziminde 13 parçası numaralı olarak gösterilir.',
            '10″ class SD1080 down-the-hole hammer; works with SD10A shank bits. The section drawing shows its 13 numbered parts.',
            'Пневмоударник SD1080 класса 10″; работает с коронками с хвостовиком SD10A. На чертеже в разрезе показаны 13 пронумерованных деталей.'),
          L('Çek valf, çek valf yayı, üst bağlantı O-ringi ve tutucu halka O-ringi NMG-DTH 10″ çekiçle ortaktır.',
            'The check valve, its spring, the top sub O-ring and the retainer ring O-ring are shared with the NMG-DTH 10″ hammer.',
            'Обратный клапан, его пружина, уплотнительное кольцо переходника и кольцо удерживающего кольца общие с пневмоударником NMG-DTH 10″.')],
    specs=[('backhead', {'tr': 'API 6 5/8″ REG pin', 'en': 'API 6 5/8″ REG pin'}), ('chuck', 'SD10A'),
           ('length', '1477 mm'), ('od', '225 mm'), (L('Pin boyu', 'Pin length', 'Длина ниппеля'), '127 mm')],
    tables=[{'title': L('Parça listesi', 'Parts list', 'Перечень деталей'), 'cols': [L('No.', 'No.', '№'), L('Parça', 'Part', 'Деталь'), L('Adet', 'Qty', 'Кол-во')],
             'rows': [[f'{i:02d}', n, '1'] for i, n in enumerate([
                 L('Üst bağlantı (6 5/8″ REG)', 'Top sub (6 5/8″ REG)', 'Верхний переходник (6 5/8″ REG)'),
                 L('Üst bağlantı O-ringi', 'Top sub O-ring', 'Уплотнительное кольцо переходника'), PART['pc'], PART['cv'],
                 L('Çek valf yayı', 'Check valve spring', 'Пружина обратного клапана'), PART['vs'], PART['ic'], PART['pi'], PART['gs'], PART['rr'],
                 L('Tutucu halka O-ringi', 'Retainer ring O-ring', 'Уплотнительное кольцо удерживающего кольца'), PART['dc'],
                 L('Pul', 'Washer ring', 'Шайба')], 1)]}],
    related=['nmg-dth-100'])

# ---------- DTH bits ----------
bt = block(21, 1)
FACES = [(N('İç bükey yumuşak formasyon'), 'concave'), (N('Düz taban sert formasyon'), 'flat'),
         (N('Dıştan ortaya doğru konik taban düz orta sert formasyon'), 'convex'), (N('Dışa çıkıntılı bit tipi'), 'step')]
FACE_NAMES = {'concave': L('İç bükey (concave) ayna', 'Concave face', 'Вогнутый торец'), 'flat': L('Düz (flat) ayna', 'Flat face', 'Плоский торец'),
              'convex': L('Dış bükey (convex) ayna', 'Convex face', 'Выпуклый торец'), 'step': L('Basamaklı (double step) ayna', 'Double step face', 'Двухступенчатый торец')}
p22 = PAGES[22]['blocks']
def tx(b): return {'tr': b['text_tr'], 'en': b['text_en']}
FACE_TXT = [(FACE_NAMES['flat'], tx(p22[2])), (FACE_NAMES['concave'], tx(p22[4])), (FACE_NAMES['convex'], tx(p22[6]))]
INS_TXT = [(L('Balistik buton', 'Ballistic inserts', 'Баллистические штыри'), tx(p22[9])), (L('Küresel (domed) buton', 'Domed inserts', 'Сферические штыри'), tx(p22[11])),
           (L('Yarı balistik buton', 'Semi-ballistic inserts', 'Полубаллистические штыри'), tx(p22[13]))]
bits = []
for r in bt['rows']:
    d, w, ht, hod = [clean(x) for x in r]
    m = re.match(r'(.+?)[”"]?\s*\((\d+)\)', d)
    size, mm = m.group(1).replace('”', '').strip(), int(m.group(2))
    note = None
    if size == '2' and mm == 76:
        size = '3'; note = L('* Basılı tabloda 2″ yazılı; 76 mm, 3″ ölçüsüne karşılık gelir.', '* The printed table shows 2″; 76 mm corresponds to 3″.', '* В печатной таблице указано 2″; 76 мм соответствует 3″.')
    if size == '5 1/2' and mm == 115:
        mm = 140; note = L('* Basılı tabloda 115 mm yazılı; 5 1/2″ yaklaşık 140 mm’dir.', '* The printed table shows 115 mm; 5 1/2″ is about 140 mm.', '* В печатной таблице указано 115 мм; 5 1/2″ — около 140 мм.')
    hm = re.match(r'(\S+)\s+(.+)', ht.replace('”', '″'))
    hmodel, hsize = hm.group(1), hm.group(2).replace(',', '.')
    bits.append(dict(size=size, mm=mm, w=w.replace(',', ''), hmodel=hmodel, hsize=hsize, hod=hod, note=note))
for b in bits:
    b['id'] = f"dth-bit-{b['mm']}-{b['hmodel'].lower()}"
    rel = [h['id'] for h in hammers if h['lo'] <= b['mm'] <= h['hi']]
    b['rel'] = rel
    star = '*' if b['note'] else ''
    add(b['id'], 'dth-bit', L(f"DTH bit {b['size']}″ ({b['mm']} mm)", f"DTH bit {b['size']}″ ({b['mm']} mm)", f"Коронка DTH {b['size']}″ ({b['mm']} мм)"),
        imgs=['dth-bits-row', 'dth-faces', 'h:dth-bit-face', 'h:dth-bit-side'], code=f"{b['hmodel']} · {b['size']}″",
        cols={'size': f"{b['size']}″{star}", 'mm': f"{b['mm']}{star}", 'hammer': f"{b['hmodel']} ({b['hsize']})", 'hammer_od': U(b['hod'], 'mm')},
        text=[L(f"{b['size']}″ ({b['mm']} mm) çaplı delik dibi buton biti. Standart çekiç tipi {b['hmodel']} ({b['hsize']}), çekiç dış çapı {b['hod']} mm.",
                f"{b['size']}″ ({b['mm']} mm) down-the-hole button bit. Standard hammer type {b['hmodel']} ({b['hsize']}), hammer outside diameter {b['hod']} mm.",
                f"Штыревая коронка DTH {b['size']}″ ({b['mm']} мм). Стандартный пневмоударник {b['hmodel']} ({b['hsize']}), наружный диаметр пневмоударника {b['hod']} мм.")],
        specs=[('dia', f"{b['size']}″ ({b['mm']} mm){star}"), ('hammer', f"{b['hmodel']} ({b['hsize']})"), ('hammer_od', U(b['hod'], 'mm'))],
        feats=[FACE_NAMES[k] for k in ('concave', 'flat', 'convex', 'step')],
        lists=[{'ref': 'dth-faces'}, {'ref': 'dth-inserts'}],
        note=b['note'], related=rel)
for h in hammers:
    pr = next(p for p in P if p['id'] == h['id'])
    pr['related'] = [b['id'] for b in bits if h['lo'] <= b['mm'] <= h['hi']]

# Shank-grouped DTH bits (DHD340, DHD350, DHD360, DHD380, SD10, SD12) with studio photos where available
SHANK_DTH_BITS = [
    ('DHD340', '4″', [105, 110, 115, 127, 140, 145]),
    ('DHD350', '5″', [127, 133, 140, 145, 152, 160, 165, 171, 178]),
    ('DHD360', '6″', [152, 160, 165, 171, 178, 190, 203, 216, 220, 225]),
    ('DHD380', '8″', [203, 216, 220, 225, 228, 240, 245, 254, 270, 280, 295, 305]),
    ('SD10', '10″', [254, 270, 280, 295, 305, 311, 330, 340, 350, 375, 381, 393]),
    ('SD12', '12″', [302, 311, 350, 375, 381, 445]),
]
SHANK_DTH_PHOTOS = {
    'dth-bit-220-dhd380': 18,
    'dth-bit-228-dhd380': 19,
    'dth-bit-254-dhd380': 19,
    'dth-bit-270-dhd380': 8,
    'dth-bit-280-dhd380': 11,
    'dth-bit-305-dhd380': 10,
    'dth-bit-280-sd10': 10,
    'dth-bit-330-sd10': 9,
    'dth-bit-340-sd10': 10,
    'dth-bit-393-sd10': 9,
}
K['shank'] = L('Şank tipi', 'Shank type', 'Тип хвостовика')
for shank, cls, diameters in SHANK_DTH_BITS:
    shank_slug = shank.lower()
    for mm in diameters:
        pid = f'dth-bit-{mm}-{shank_slug}'
        rel = [h['id'] for h in hammers if h['lo'] <= mm <= h['hi']]
        pcount = SHANK_DTH_PHOTOS.get(pid, 0)
        pimgs = [f'p:{pid}-{i:02d}.webp' for i in range(1, pcount + 1)]
        add(pid, 'dth-bit',
            L(f'DTH bit {mm} mm ({shank})', f'DTH bit {mm} mm ({shank})', f'Коронка DTH {mm} мм ({shank})'),
            imgs=pimgs, code=f'{shank} · {mm} mm',
            cols={'size': '—', 'mm': str(mm), 'hammer': f'{shank} ({cls})', 'hammer_od': '—'},
            text=[L(f'{mm} mm çaplı {shank} ({cls}) şanklı delik dibi (DTH) buton biti.' + (f' {pcount} adet stüdyo detay fotoğrafı.' if pcount else ''),
                    f'{mm} mm down-the-hole (DTH) button bit with {shank} ({cls}) shank.' + (f' Includes {pcount} studio detail photos.' if pcount else ''),
                    f'Штыревая коронка DTH {mm} мм с хвостовиком {shank} ({cls}).')],
            specs=[('dia', f'{mm} mm'), ('hammer', f'{shank} ({cls})'), ('shank', shank)],
            feats=[FACE_NAMES[k] for k in ('concave', 'flat', 'convex', 'step')],
            lists=[{'ref': 'dth-faces'}, {'ref': 'dth-inserts'}],
            related=rel)

# Studio-photographed DTH hammer lineup and DTH bit series (Dec 2026 shoot)
add('dth-hammer-gt-series', 'dth-hammer',
    L('GT / GTX DTH çekiç serisi (GT30–GT100)', 'GT / GTX DTH hammer series (GT30–GT100)', 'Серия пневмоударников GT / GTX (GT30–GT100)'),
    imgs=[f'p:dth-hammer-gt-series-{i:02d}.webp' for i in range(1, 9)],
    code='GT30–GT100',
    cols={'code': 'GT30–GT100', 'bitrange': '90–393 mm', 'od': '3″–10″', 'conn': 'API REG pin'},
    text=[L('GT30, GT40, GT50, GTX60, GTX80 ve GT100 modellerinden oluşan yüksek performanslı DTH çekiç serisi. 8 adet stüdyo detay fotoğrafı.',
            'High-performance DTH hammer lineup spanning GT30, GT40, GT50, GTX60, GTX80 and GT100 models. Includes 8 studio detail photos.',
            'Линейка высокопроизводительных пневмоударников DTH: GT30, GT40, GT50, GTX60, GTX80 и GT100.')],
    specs=[('model', 'GT30 · GT40 · GT50 · GTX60 · GTX80 · GT100'), ('bitrange', '90–393 mm'), ('conn', 'API REG pin')],
    related=['dth-bit-4-dhd340-series', 'dth-bit-5-dhd350-series', 'dth-bit-6-dhd360-series'])

BATCH_DEC30_DTH_SERIES = [
    ('dth-bit-3-5-hammer', '3,5″', '3.5″', '90–105', '3.5″ DTH', '3.5″',
     '3,5″ DTH hammer biti', '3.5″ DTH hammer bit', 'Коронка DTH 3.5″', 10),
    ('dth-bit-4-dhd340-series', '4″', '4″', '105–145', 'DHD 340 (4″)', 'DHD340',
     '4″ DHD 340 DTH bit serisi', '4″ DHD 340 DTH bit series', 'Серия коронок DTH 4″ DHD 340', 20),
    ('dth-bit-5-dhd350-series', '5″', '5″', '127–178', 'DHD 350 (5″)', 'DHD350',
     '5″ DHD 350 DTH bit serisi', '5″ DHD 350 DTH bit series', 'Серия коронок DTH 5″ DHD 350', 17),
    ('dth-bit-6-dhd360-series', '6″', '6″', '152–225', 'DHD 360 (6″)', 'DHD360',
     '6″ DHD 360 DTH bit serisi', '6″ DHD 360 DTH bit series', 'Серия коронок DTH 6″ DHD 360', 20),
]
for pid, inch_tr, inch_en, mm_rng, hlabel, shank_code, nm_tr, nm_en, nm_ru, count in BATCH_DEC30_DTH_SERIES:
    add(pid, 'dth-bit',
        L(nm_tr, nm_en, nm_ru),
        imgs=[f'p:{pid}-{i:02d}.webp' for i in range(1, count + 1)],
        code=f'{shank_code} · {inch_en}',
        cols={'size': L(inch_tr, inch_en, inch_en), 'mm': mm_rng, 'hammer': hlabel, 'hammer_od': '—'},
        text=[L(f'{nm_tr} ({mm_rng} mm çap aralığı). Yeşil perde arka planı temizlenmiş {count} adet stüdyo detay fotoğrafı.',
                f'{nm_en} ({mm_rng} mm diameter range) with {count} studio-cutout detail photos.',
                f'{nm_ru} (диапазон диаметров {mm_rng} мм), {count} студийных фотографий.')],
        specs=[('range', f'{mm_rng} mm'), ('hammer', hlabel), ('shank', shank_code)],
        feats=[FACE_NAMES[k] for k in ('concave', 'flat', 'convex', 'step')],
        lists=[{'ref': 'dth-faces'}, {'ref': 'dth-inserts'}],
        related=['dth-hammer-gt-series'])

# ---------- Tricone ----------
IADC_TABLES = [
 {'title': L('IADC kodu — 1. hane: matkap tipi', 'IADC code — 1st digit: bit type', 'Код IADC — 1-я цифра: тип долота'),
  'cols': [L('Hane', 'Digit', 'Цифра'), L('Tanım', 'Description', 'Описание')],
  'rows': [['1', L('Yumuşak çelik dişli', 'Soft steel tooth', 'Фрезерованное, мягкие породы')], ['2', L('Orta sert çelik dişli', 'Medium hard steel tooth', 'Фрезерованное, средние породы')],
           ['3', L('Sert çelik dişli', 'Hard steel tooth', 'Фрезерованное, твёрдые породы')], ['4', L('Yumuşak elmas (karbür) dişli', 'Soft insert tooth', 'Твердосплавное, мягкие породы')],
           ['5', L('Orta sert elmas (karbür) dişli', 'Medium hard insert tooth', 'Твердосплавное, средние породы')], ['6', L('Sert elmas (karbür) dişli', 'Hard insert tooth', 'Твердосплавное, твёрдые породы')],
           ['7', L('Çok sert elmas (karbür) dişli', 'Very hard insert tooth', 'Твердосплавное, очень твёрдые породы')], ['8', L('Çok çok sert elmas (karbür) dişli', 'Very very hard insert tooth', 'Твердосплавное, крепчайшие породы')]]},
 {'title': L('2. hane: formasyon sınıfı', '2nd digit: formation class', '2-я цифра: класс породы'),
  'cols': [L('Hane', 'Digit', 'Цифра'), L('Tanım', 'Description', 'Описание')],
  'rows': [['1–4', L('Yumuşaktan serte doğru', 'Soft to hard', 'От мягких к твёрдым')]]},
 {'title': L('3. hane: yatak ve çap koruma', '3rd digit: bearing and gauge', '3-я цифра: опора и калибр'),
  'cols': [L('Hane', 'Digit', 'Цифра'), L('Tanım', 'Description', 'Описание')],
  'rows': [['1', L('Masura rulmanlı, keçesiz', 'Non-sealed roller bearing', 'Негерметизированная роликовая опора')], ['2', L('Havalı soğutmalı masura rulmanlı', 'Air cooled roller bearing', 'Роликовая опора с продувкой воздухом')],
           ['3', L('Masura rulmanlı, çap korumalı', 'Non-sealed roller bearing, gauge protected', 'Негерметизированная роликовая опора с защитой калибра')], ['4', L('Keçeli masura rulmanlı', 'Sealed roller bearing', 'Герметизированная роликовая опора')],
           ['5', L('Keçeli masura rulmanlı, çap korumalı', 'Sealed roller bearing, gauge protected', 'Герметизированная роликовая опора с защитой калибра')], ['6', L('Keçeli kayma yataklı', 'Sealed journal bearing', 'Герметизированная опора скольжения')],
           ['7', L('Keçeli kayma yataklı, çap korumalı', 'Sealed journal bearing, gauge protected', 'Герметизированная опора скольжения с защитой калибра')]]},
]
IADC_EX = [L('Örnek 417: 4 = insört (karbür geçmeli), 1 = yumuşak formasyon, 7 = keçeli kayma yataklı, çap korumalı.', 'Example 417: 4 = insert, 1 = soft formation, 7 = sealed journal bearing with gauge protection.', 'Пример 417: 4 — твердосплавное вооружение, 1 — мягкая порода, 7 — герметизированная опора скольжения с защитой калибра.'),
           L('Örnek 325: 3 = sert çelik dişli, 2 = orta sert diş yapısı, 5 = masura yataklı, çap korumalı.', 'Example 325: 3 = hard steel tooth, 2 = medium hard formation, 5 = roller bearing with gauge protection.', 'Пример 325: 3 — фрезерованное для твёрдых пород, 2 — средняя порода, 5 — роликовая опора с защитой калибра.')]
OPTS = [(L('Tungsten karbür geçmeli stabilizör tip (P)', 'Stabilization pad with tungsten carbide compacts (P)', 'Стабилизирующая площадка с твердосплавными вставками (P)'), None),
        (L('Tungsten karbür elmas geçmeli stabilizör tip (PD)', 'Stabilization pad with diamond compacts (PD)', 'Стабилизирующая площадка с алмазными вставками (PD)'), None),
        (L('Keski elmasları (X)', 'Chisel inserts (X)', 'Клиновидные вставки (X)'), None), (L('Konik insört elmas (Y)', 'Conical inserts (Y)', 'Конические вставки (Y)'), None),
        (L('Diğer insört şekilleri (Z)', 'Other shape inserts (Z)', 'Вставки другой формы (Z)'), None), (L('Gelişmiş kalın diş sert dolgu (T)', 'Enhanced thick teeth hardfacing (T)', 'Усиленная наплавка утолщённых зубьев (T)'), None),
        (L('Tek sıra tungsten karbür geçmeli çap (G)', 'Single gauge of tungsten carbide compacts (G)', 'Один ряд твердосплавных вставок по калибру (G)'), None),
        (L('Çift sıra tungsten karbür geçmeli çap (GG)', 'Double gauge of tungsten carbide compacts (GG)', 'Два ряда твердосплавных вставок по калибру (GG)'), None)]
for id_, nm, code, iadc, im, txt in [
    ('uc-konili-celik-disli-matkap', L('Çelik dişli üç konili matkap', 'Steel tooth tricone bit', 'Трёхшарошечное долото с фрезерованным вооружением'), 'Steel tooth', '1xx–3xx', ['steel-tooth', 'tricone', 'hardfacing'],
     L('Döner başlıklı, frezelenmiş çelik dişli üç konili kaya matkabı. 2″ ile 36″ arasında üretilir; IADC kodunun ilk hanesi 1, 2 veya 3’tür.', 'Three-cone rotary rock bit with milled steel teeth, made from 2″ to 36″; the first digit of its IADC code is 1, 2 or 3.', 'Шарошечное долото с фрезерованными стальными зубьями, размеры от 2″ до 36″; первая цифра кода IADC — 1, 2 или 3.')),
    ('uc-konili-karbur-gecmeli-matkap', L('Tungsten karbür geçmeli (TCI) üç konili matkap', 'Tungsten carbide insert (TCI) tricone bit', 'Трёхшарошечное долото с твердосплавными вставками (TCI)'), 'TCI', '4xx–8xx', ['tci-cutaway', 'tricone', 'insert-shapes', 'gauge-p', 'gauge-pd'],
     L('Konilerine tungsten karbür insört geçirilmiş üç konili kaya matkabı. 2″ ile 36″ arasında üretilir; IADC kodunun ilk hanesi 4 ile 8 arasındadır.', 'Three-cone rock bit with tungsten carbide inserts pressed into the cones, made from 2″ to 36″; the first digit of its IADC code is 4 to 8.', 'Шарошечное долото с запрессованными твердосплавными вставками, размеры от 2″ до 36″; первая цифра кода IADC — от 4 до 8.'))]:
    add(id_, 'tricone', nm, imgs=im, code=code, cols={'size': '2″–36″', 'iadc': iadc, 'conn': 'API REG pin'},
        text=[txt], specs=[('range', '2″–36″ (50,8–914,4 mm)'), ('iadc', iadc)],
        feats=[o for o, _ in OPTS], tables=IADC_TABLES, lists=[{'title': L('IADC kod örnekleri', 'IADC code examples', 'Примеры кодов IADC'), 'items': IADC_EX}])
DGA_FACTS = {
 'dga517gt': [('dia', '15″ (381 mm)'), ('iadc', '517'), (L('Pin bağlantısı', 'Pin connection', 'Резьба ниппеля'), '7 5/8″ API REG'), ('std', 'API Spec 7-1'),
              (L('Üretim tarihi', 'Production date', 'Дата выпуска'), '03-2026'), (L('Ambalaj', 'Pack size', 'Упаковка'), '430 × 480 × 583 mm')],
 'dga537gkt': [('dia', '15″ (381 mm)'), (L('Pin bağlantısı', 'Pin connection', 'Резьба ниппеля'), '7 5/8″ API REG'), ('std', 'API Spec 7-1'), (L('Üretim tarihi', 'Production date', 'Дата выпуска'), '03-2026')]}
DGA_CAPS = {
 'dga517gt': [L('Üç koni, üstten üç çeyrek görünüm', 'Three cones, three-quarter view from above', 'Три шарошки, вид сверху под углом'),
              L('Konilerin üstten görünümü', 'Cones seen from above', 'Шарошки, вид сверху'),
              L('Ön ve yan açıdan görünüm', 'Front and side view', 'Вид спереди и сбоку'),
              L('Yandan görünüm, pin bağlantısı ve konilerdeki insertler', 'Side view with the pin and cone inserts', 'Вид сбоку: ниппель и вставки шарошек'),
              L('Pin yüzü işareti: 7 5/8 REG, 03-2026, 15 DGA517GT', 'Pin-face marking: 7 5/8 REG, 03-2026, 15 DGA517GT', 'Маркировка ниппеля: 7 5/8 REG, 03-2026, 15 DGA517GT'),
              L('Ambalaj etiketi: IADC 517, API Spec 7-1', 'Packing label: IADC 517, API Spec 7-1', 'Упаковочная этикетка: IADC 517, API Spec 7-1')],
 'dga537gkt': [L('Üç koni, önden görünüm', 'Three cones, front view', 'Три шарошки, вид спереди'),
               L('Üç koni, önden yakın görünüm', 'Three cones, close front view', 'Три шарошки, крупный план'),
               L('Üç çeyrek görünüm', 'Three-quarter view', 'Вид под углом'),
               L('Palet üzerinde, boydan görünüm', 'Full view on the pallet', 'Общий вид на поддоне'),
               L('Pin yüzü işareti: 15 DGA537GKT, 7 5/8 REG, 03-2026', 'Pin-face marking: 15 DGA537GKT, 7 5/8 REG, 03-2026', 'Маркировка ниппеля: 15 DGA537GKT, 7 5/8 REG, 03-2026')]}
for code, n, iadc in (('DGA517GT', 17, '517'), ('DGA537GKT', 16, '5x7')):
    k = code.lower()
    caps = list(DGA_CAPS[k])
    while len(caps) < n:
        idx = len(caps) + 1
        caps.append(L(f'Depo stoğu detay görünümü #{idx}', f'In-stock detail view #{idx}', f'Детальный вид со склада #{idx}'))
    add(k, 'tricone', L(f'15″ {code} üç konili matkap', f'15″ {code} tricone rock bit', f'Трёхшарошечное долото 15″ {code}'),
        imgs=[f'p:{k}-{i:02d}.webp' for i in range(1, n + 1)], code=code, cols={'size': '15″ (381 mm)', 'iadc': iadc, 'conn': '7 5/8″ API REG'},
        text=[L('Karbür insertli üç konili kaya matkabı; depomuzdaki ürünün detaylı fotoğrafları. Bilgiler ürün üzerindeki işaretten ve ambalaj etiketinden okunmuştur.',
                'Tungsten carbide insert three-cone rock bit; photos of the unit in stock. Facts are read from the product marking and the packing label.',
                'Трёхшарошечное долото с твердосплавными вставками; фото изделия со склада. Данные взяты из маркировки и упаковочной этикетки.')],
        specs=DGA_FACTS[k], related=['uc-konili-karbur-gecmeli-matkap'], caps=caps)

STOCK_TRICONES = [
    ('tricone-8-5-537', '8 1/2″', '215,9 mm', '215.9 mm', '537', 26),
    ('tricone-9-78-417', '9 7/8″', '250,8 mm', '250.8 mm', '417', 19),
    ('tricone-9-78-437', '9 7/8″', '250,8 mm', '250.8 mm', '437', 23),
    ('tricone-9-78-517', '9 7/8″', '250,8 mm', '250.8 mm', '517', 23),
    ('tricone-9-78-537', '9 7/8″', '250,8 mm', '250.8 mm', '537', 23),
    ('tricone-10-58-417', '10 5/8″', '269,9 mm', '269.9 mm', '417', 38),
    ('tricone-10-58-437', '10 5/8″', '269,9 mm', '269.9 mm', '437', 30),
    ('tricone-10-58-517', '10 5/8″', '269,9 mm', '269.9 mm', '517', 23),
    ('tricone-11-58-517', '11 5/8″', '295,3 mm', '295.3 mm', '517', 21),
    ('tricone-12-14-417', '12 1/4″', '311,2 mm', '311.2 mm', '417', 19),
    ('tricone-12-14-437', '12 1/4″', '311,2 mm', '311.2 mm', '437', 23),
    ('tricone-12-14-517', '12 1/4″', '311,2 mm', '311.2 mm', '517', 23),
    ('tricone-12-14-537', '12 1/4″', '311,2 mm', '311.2 mm', '537', 27),
    ('tricone-13-34-517', '13 3/4″', '349,3 mm', '349.3 mm', '517', 26),
    ('tricone-13-34-537', '13 3/4″', '349,3 mm', '349.3 mm', '537', 19),
    ('tricone-16-437', '16″', '406,4 mm', '406.4 mm', '437', 11),
    ('tricone-16-517', '16″', '406,4 mm', '406.4 mm', '517', 18),
    ('tricone-16-537', '16″', '406,4 mm', '406.4 mm', '537', 12),
    ('tricone-17-5-437', '17 1/2″', '444,5 mm', '444.5 mm', '437', 19),
    ('tricone-17-5-517', '17 1/2″', '444,5 mm', '444.5 mm', '517', 15),
    ('tricone-17-5-537', '17 1/2″', '444,5 mm', '444.5 mm', '537', 32),
]
for pid, inch, mm_tr, mm_en, iadc, count in STOCK_TRICONES:
    add(pid, 'tricone',
        L(f'{inch} IADC {iadc} TCI üç konili matkap', f'{inch} IADC {iadc} TCI tricone rock bit', f'Трёхшарошечное долото TCI {inch} IADC {iadc}'),
        imgs=[f'p:{pid}-{i:02d}.webp' for i in range(1, count + 1)],
        code=f'IADC {iadc}',
        cols={'size': L(f'{inch} ({mm_tr})', f'{inch} ({mm_en})', f'{inch} ({mm_en})'), 'iadc': iadc, 'conn': 'API REG pin'},
        text=[L(f'{inch} ({mm_tr}) çapında, IADC {iadc} kodlu tungsten karbür insertli (TCI) üç konili kaya matkabı. Depomuzdaki ürünün {count} adet yüksek çözünürlüklü detay fotoğrafı.',
                f'{inch} ({mm_en}) tungsten carbide insert (TCI) three-cone rock bit, IADC {iadc}. Includes {count} high-resolution studio photos of the unit in stock.',
                f'Трёхшарошечное долото с твердосплавными вставками (TCI) диаметром {inch} ({mm_en}), код IADC {iadc}. Включает {count} детальных фотографий изделия со склада.')],
        specs=[('dia', L(f'{inch} ({mm_tr})', f'{inch} ({mm_en})', f'{inch} ({mm_en})')), ('iadc', iadc), ('std', 'API Spec 7-1')],
        related=['uc-konili-karbur-gecmeli-matkap'])

BATCH_DEC07_TRICONES = [
    ('tricone-3-12-743', '3 1/2″', '88,9 mm', '88.9 mm', '743', '3 1/2″ 743', '3 1/2″ 743 Tricone Rock Bit', 'Трёхшарошечное долото 3 1/2″ 743', 8, []),
    ('tricone-3-78-521', '3 7/8″', '98,4 mm', '98.4 mm', '521', '3 7/8″ 521', '3 7/8″ 521 Tricone Rock Bit', 'Трёхшарошечное долото 3 7/8″ 521', 8, ['p:tricone-3-78-series-01.webp']),
    ('tricone-3-78-521-keci-tirnagi', '3 7/8″', '98,4 mm', '98.4 mm', '521', '3 7/8″ 521 Keçi Tırnağı', '3 7/8″ 521 Chevron Gauge Tricone Bit', 'Трёхшарошечное долото 3 7/8″ 521 (усиленный калибр)', 9, ['p:tricone-3-78-series-01.webp']),
    ('tricone-3-78-623-glinik', '3 7/8″', '98,4 mm', '98.4 mm', '623', '3 7/8″ 623 GLİNİK', '3 7/8″ 623 GLINIK Tricone Rock Bit', 'Трёхшарошечное долото 3 7/8″ 623 GLINIK', 6, ['p:tricone-3-78-series-01.webp']),
    ('tricone-3-78-743-volgaburmash', '3 7/8″', '98,4 mm', '98.4 mm', '743', '3 7/8″ 743 VOLGABURMASH', '3 7/8″ 743 VOLGABURMASH Tricone Bit', 'Трёхшарошечное долото 3 7/8″ 743 VOLGABURMASH', 8, ['p:tricone-3-78-series-01.webp']),
    ('tricone-4-34-521', '4 3/4″', '120,7 mm', '120.7 mm', '521', '4 3/4″ 521', '4 3/4″ 521 Tricone Rock Bit', 'Трёхшарошечное долото 4 3/4″ 521', 19, []),
    ('tricone-4-34-623', '4 3/4″', '120,7 mm', '120.7 mm', '623', '4 3/4″ 623', '4 3/4″ 623 Tricone Rock Bit', 'Трёхшарошечное долото 4 3/4″ 623', 15, []),
    ('tricone-4-78-atlas-copco-f7', '4 7/8″', '123,8 mm', '123.8 mm', 'F7', '4 7/8″ ATLAS COPCO F7', '4 7/8″ ATLAS COPCO F7 Tricone Bit', 'Трёхшарошечное долото 4 7/8″ ATLAS COPCO F7', 18, []),
    ('tricone-4-5-521', '4,5″', '114,3 mm', '114.3 mm', '521', '4,5″ 521', '4.5″ 521 Tricone Rock Bit', 'Трёхшарошечное долото 4.5″ 521', 17, []),
    ('tricone-5-58-523', '5 5/8″', '142,9 mm', '142.9 mm', '523', '5 5/8″ 523', '5 5/8″ 523 Tricone Rock Bit', 'Трёхшарошечное долото 5 5/8″ 523', 15, []),
    ('tricone-5-58-atlas-copco-f7', '5 5/8″', '142,9 mm', '142.9 mm', 'F7', '5 5/8″ ATLAS COPCO F7', '5 5/8″ ATLAS COPCO F7 Tricone Bit', 'Трёхшарошечное долото 5 5/8″ ATLAS COPCO F7', 17, []),
    ('tricone-5-5-527', '5,5″', '139,7 mm', '139.7 mm', '527', '5,5″ 527', '5.5″ 527 Tricone Rock Bit', 'Трёхшарошечное долото 5.5″ 527', 18, []),
    ('tricone-6-617-volgaburmash', '6″', '152,4 mm', '152.4 mm', '617', '6″ 617 VOLGABURMASH', '6″ 617 VOLGABURMASH Tricone Bit', 'Трёхшарошечное долото 6″ 617 VOLGABURMASH', 16, []),
    ('tricone-6-14-622', '6 1/4″', '158,8 mm', '158.8 mm', '622', '6 1/4″ 622', '6 1/4″ 622 Tricone Rock Bit', 'Трёхшарошечное долото 6 1/4″ 622', 29, []),
    ('tricone-6-34-622', '6 3/4″', '171,5 mm', '171.5 mm', '622', '6 3/4″ 622', '6 3/4″ 622 Tricone Rock Bit', 'Трёхшарошечное долото 6 3/4″ 622', 32, []),
    ('tricone-6-34-atlascopco-622', '6 3/4″', '171,5 mm', '171.5 mm', '622', '6 3/4″ ATLASCOPCO 622', '6 3/4″ ATLASCOPCO 622 Tricone Bit', 'Трёхшарошечное долото 6 3/4″ ATLASCOPCO 622', 21, []),
    ('tricone-6-34-great-632', '6 3/4″', '171,5 mm', '171.5 mm', '632', '6 3/4″ GREAT 632', '6 3/4″ GREAT 632 Tricone Bit', 'Трёхшарошечное долото 6 3/4″ GREAT 632', 16, []),
    ('tricone-6-5-522-uralburmash', '6,5″', '165,1 mm', '165.1 mm', '522', '6,5″ 522 Uralburmash', '6.5″ 522 Uralburmash Tricone Bit', 'Трёхшарошечное долото 6.5″ 522 Uralburmash', 27, []),
    ('tricone-7-38-522', '7 3/8″', '187,3 mm', '187.3 mm', '522', '7 3/8″ 522', '7 3/8″ 522 Tricone Rock Bit', 'Трёхшарошечное долото 7 3/8″ 522', 19, []),
    ('tricone-7-78-535', '7 7/8″', '200,0 mm', '200.0 mm', '535', '7 7/8″ 535', '7 7/8″ 535 Tricone Rock Bit', 'Трёхшарошечное долото 7 7/8″ 535', 24, []),
    ('tricone-7-78-625', '7 7/8″', '200,0 mm', '200.0 mm', '625', '7 7/8″ 625', '7 7/8″ 625 Tricone Rock Bit', 'Трёхшарошечное долото 7 7/8″ 625', 18, []),
    ('tricone-7-78-637', '7 7/8″', '200,0 mm', '200.0 mm', '637', '7 7/8″ 637', '7 7/8″ 637 Tricone Rock Bit', 'Трёхшарошечное долото 7 7/8″ 637', 24, []),
    ('tricone-7-havali-517', '7″', '177,8 mm', '177.8 mm', '517', '7″ Havalı 517', '7″ Air-Cooled 517 Tricone Bit', 'Трёхшарошечное долото 7″ 517 (воздушная продувка)', 20, []),
    ('tricone-8-5-517', '8,5″', '215,9 mm', '215.9 mm', '517', '8,5″ 517', '8.5″ 517 Tricone Rock Bit', 'Трёхшарошечное долото 8.5″ 517', 27, []),
    ('tricone-8-5-hj-517g', '8,5″', '215,9 mm', '215.9 mm', '517G', '8,5″ HJ 517G', '8.5″ HJ 517G Tricone Rock Bit', 'Трёхшарошечное долото 8.5″ HJ 517G', 22, []),
    ('tricone-8-5-st-437', '8,5″', '215,9 mm', '215.9 mm', '437', '8,5″ ST 437', '8.5″ ST 437 Tricone Rock Bit', 'Трёхшарошечное долото 8.5″ ST 437', 22, []),
    ('tricone-3-743', '3″', '76,2 mm', '76.2 mm', '743', '3″ 743', '3″ 743 Tricone Rock Bit', 'Трёхшарошечное долото 3″ 743', 13, []),
    ('tricone-3-743-atlas-copco', '3″', '76,2 mm', '76.2 mm', '743', '3″ 743 ATLAS COPCO', '3″ 743 ATLAS COPCO Tricone Bit', 'Трёхшарошечное долото 3″ 743 ATLAS COPCO', 14, []),
    ('tricone-3-12-623', '3 1/2″', '88,9 mm', '88.9 mm', '623', '3 1/2″ 623', '3 1/2″ 623 Tricone Rock Bit', 'Трёхшарошечное долото 3 1/2″ 623', 19, []),
    ('tricone-3-23-623', '3 2/3″', '93,1 mm', '93.1 mm', '623', '3 2/3″ 623', '3 2/3″ 623 Tricone Rock Bit', 'Трёхшарошечное долото 3 2/3″ 623', 10, []),
    ('tricone-3-621-glinik', '3″', '76,2 mm', '76.2 mm', '621', '3″ 621 GLİNİK', '3″ 621 GLINIK Tricone Rock Bit', 'Трёхшарошечное долото 3″ 621 GLINIK', 11, []),
    ('tricone-46-mm', '46 mm', '46 mm', '46 mm', 'TCI', '46 mm mini TCI kaya matkabı', '46 mm mini TCI rock bit', 'Мини-долото TCI 46 мм', 7, []),
]
for pid, inch, mm_tr, mm_en, iadc, nm_tr, nm_en, nm_ru, count, extra_imgs in BATCH_DEC07_TRICONES:
    inch_en = inch.replace(',', '.')
    size_col = '46 mm' if inch == '46 mm' else L(f'{inch} ({mm_tr})', f'{inch_en} ({mm_en})', f'{inch_en} ({mm_en})')
    imgs = [f'p:{pid}-{i:02d}.webp' for i in range(1, count + 1)] + list(extra_imgs)
    total_photos = len(imgs)
    add(pid, 'tricone',
        L(nm_tr, nm_en, nm_ru),
        imgs=imgs,
        code='TCI' if iadc == 'TCI' else f'IADC {iadc}',
        cols={'size': size_col, 'iadc': iadc, 'conn': 'API REG pin'},
        text=[L(f'{nm_tr} ({mm_tr}) TCI kaya matkabı. Yeşil perde arka planı temizlenmiş {total_photos} adet stüdyo detay fotoğrafı.',
                f'{nm_en} ({mm_en}) tungsten carbide insert (TCI) rock bit with {total_photos} studio-cutout detail photos.',
                f'{nm_ru} ({mm_en}) с твердосплавными вставками (TCI), {total_photos} студийных фотографий высокого разрешения.')],
        specs=[('dia', size_col), ('iadc', iadc), ('std', 'API Spec 7-1')],
        related=['uc-konili-karbur-gecmeli-matkap'])
add('tek-konili-matkap', 'tricone', L('Tek kafalı (tek konili) matkap', 'Single bit (single cone)', 'Одношарошечное долото'), imgs=['h:rockbit-single'], code='Single cone',
    cols={'size': '—', 'iadc': '—', 'conn': 'API REG pin'},
    text=[L('Özel ürünler grubundaki tek konili (tek kafalı) kaya matkabı.', 'Single cone rock bit from the special products range.', 'Одношарошечное долото из линейки специальных изделий.')])

# ---------- PDC ----------
PDC_F = {'SPİRAL BIÇAK': L('Spiral bıçak', 'Spiral blade', 'Спиральные лопасти'),
         'PDC KESİCİ ÖZELLİĞİ': L('Çapta PDC kesiciler', 'PDC cutters in gauge', 'Резцы PDC по калибру'),
         'PDC KESİCİ ÇAP ÖLÇÜLERİ': L('Çapta PDC kesiciler', 'PDC cutters in gauge', 'Резцы PDC по калибру'),
         'ARKA KESİCİLER': L('Arka kesiciler', 'Back cutters', 'Обратные резцы'), 'ARKA KESİCLER': L('Arka kesiciler', 'Back cutters', 'Обратные резцы'),
         'BİT TİTREŞİM KONTROL': L('Bit titreşim kontrolü', 'Bit vibration control', 'Контроль вибрации долота'),
         'KESİCİ KIRILMASI ÖNLEME': L('Kesici kırılmasını önleme', 'Cutter breakage prevention', 'Защита резцов от скалывания'),
         'BİT PROFİLİNDE BIÇAK YANLARINDA RULMAN İNSÖRT GEÇMELİ OLANLAR': L('Bit profilinde bıçak yanlarında rulman insört geçmeli', 'Bearing inserts beside the blades on the bit profile (inner cone)', 'Опорные вставки рядом с лопастями на профиле долота (внутренний конус)')}
pdc_models = []
for pg in (30, 31, 32, 33):
    bl = PAGES[pg]['blocks']; last = None
    for i, b in enumerate(bl):
        if b['type'] == 'list' and b.get('title_tr') == 'TEKNOLOJİK ÖZELLİKLER': last = [x['tr'].strip() for x in b['items']]
        if b['type'] == 'caption':
            caps = [c['tr'] for c in b['items']]
            if pg == 30:
                pass
            else:
                pdc_models.append((caps[0], last))
p30_feats = [x['tr'].strip() for x in PAGES[30]['blocks'][1]['items']]
pdc_models = [(c['tr'], p30_feats) for c in PAGES[30]['blocks'][0]['items']] + pdc_models
IMGMAP = {'A32': 'pdc-a32', 'A62': 'pdc-a62', 'A22': 'pdc-a22', 'A16': 'pdc-a16', 'A59': 'pdc-a59', 'A48': 'pdc-a48', 'A60': 'pdc-a60', 'A27M': 'pdc-a27m',
          'A47M': 'pdc-a47m', 'A66': 'pdc-a66', 'A36': 'pdc-a36', 'A64': 'pdc-a64', 'A56': 'pdc-a56', 'A73': 'pdc-a73', 'A65': 'pdc-a65'}
for cap, feats in pdc_models:
    m = re.match(r'([\d /]+)["″]\s+(.+)', cap.replace('”', '"'))
    size, model = m.group(1).strip(), m.group(2).strip()
    mm = fmt_mm(inch_mm(size))
    key = re.search(r'-(A\d+M?)', model).group(1)
    fl = []
    for f in feats:
        lab = PDC_F[f]
        if lab not in fl: fl.append(lab)
    add('pdc-' + model.lower().replace(' ', '-'), 'pdc', L(f'{size}″ {model} PDC matkap', f'{size}″ {model} PDC bit', f'Долото PDC {size}″ {model}'),
        imgs=[IMGMAP[key]], code=model, cols={'size': f'{size}″ ({mm} mm)', 'code': model, 'feat': {lg: ' · '.join(x[lg] for x in fl) for lg in ('tr', 'en')}},
        text=[L(f'PDC kater kesicili elmas matkap, {size}″ ({mm} mm).', f'Diamond bit with PDC cutters, {size}″ ({mm} mm).', f'Алмазное долото с резцами PDC, {size}″ ({mm} мм).')],
        specs=[('dia', f'{size}″ ({mm} mm)'), ('model', model)], feats=fl)
PDC_SIZES = [x['tr'] for x in PAGES[32]['blocks'][7]['items']]
small = PAGES[29]['blocks']
SMALL_N = [L('Düz yüzlü karot almayan PDC bit (yeni dizayn)', 'Flat face PDC non-coring bit (new design)', 'Бескерновое долото PDC с плоским торцом (новая конструкция)'),
           L('Yüzeyden boşaltmalı PDC karot biti', 'PDC face discharge core bit', 'Керновая коронка PDC с торцевой промывкой'),
           L('Çok bıçaklı PDC bit', 'Multi-blade PDC bit', 'Многолопастное долото PDC'),
           L('Yuvarlak profilli PDC bit', 'Round profile PDC bit', 'Долото PDC с круглым профилем')]
for i, (id_, im) in enumerate([('pdc-duz-yuzlu-karotsuz-bit', 'h:pdc-side-a'), ('pdc-yuzeyden-bosaltmali-karot-biti', 'h:pdc-face-b'), ('cok-bicakli-pdc-bit', 'h:pdc-blue'), ('yuvarlak-profil-pdc-bit', 'h:pdc-gold')]):
    t = tx(small[i]); parts = {k: v.split('\n', 1) for k, v in t.items()}
    add(id_, 'pdc', SMALL_N[i], imgs=[im], code=L('Küçük çap', 'Small diameter', 'Малый диаметр'),
        cols={'size': '46–152 mm', 'code': '—', 'feat': '—'},
        text=[{k: re.sub(r'^.*?(Tanımlama|Tanımı|Description|Описание)\s*:\s*', '', (v[-1] if len(v) > 1 else '').replace('\n', ' ').strip()) for k, v in parts.items()}],
        specs=[('range', '46–152 mm'), (L('Sipariş üzerine', 'Made to order', 'Под заказ'), '46–915 mm')],
        lists=[{'title': L('Stok ölçüler', 'Stock sizes', 'Размеры'), 'items': [s.replace(' PDC matkap', '') for s in PDC_SIZES], 'inline': True}])
bic = PAGES[34]['blocks']
add('taramali-elmas-bit', 'pdc', L('Taramalı (bisentrik) elmas bit', 'Bicentric diamond bit', 'Бицентричное алмазное долото'), imgs=['bicentric'], code='Bicentric',
    cols={'size': '—', 'code': 'Bicentric', 'feat': '—'}, text=[tx(bic[0])], related=['pdc-bd-355sm-a04', 'pdc-bd-364m-a14'])
for cap, im in [('124,0 D-363M-A11 (S233)', 'pdc-steel-d'), ('142,9 D-363M-A09 (S133)', 'pdc-steel-d'), ('120,6X142,9 BD-355SM-A04 (S233)', 'pdc-steel-bd'), ('120,6X142,9 BD-364M-A14 (S333)', 'pdc-steel-bd')]:
    m = re.match(r'([\d,X]+)\s+(\S+)\s+\((\S+)\)', cap)
    dim, model, code = m.group(1).replace(',', '.').replace('X', ' × ') + ' mm', m.group(2), m.group(3)
    bd = model.startswith('BD')
    add('pdc-' + model.lower(), 'pdc', L(f'Çelik gövdeli PDC bit {model}', f'Steel body PDC bit {model}', f'Долото PDC со стальным корпусом {model}'), imgs=[im], code=model,
        cols={'size': dim, 'code': model, 'feat': code},
        text=[L(f'Çelik gövdeli PDC bit, {dim}' + (' (pilot × geçiş çapı, taramalı tip)' if bd else '') + f'. IADC sabit kesici kodu {code}.',
                f'Steel body PDC bit, {dim}' + (' (pilot × pass-through diameter, bicentric type)' if bd else '') + f'. IADC fixed cutter code {code}.',
                f'Долото PDC со стальным корпусом, {dim}' + (' (пилот × проходной диаметр, бицентричный тип)' if bd else '') + f'. Код IADC для долот с резцами {code}.')],
        specs=[('dia', dim), ('model', model), ('iadc', code)], related=['taramali-elmas-bit'] if bd else [])

# Studio-photographed multi-blade PDC bits (Dec 2026 shoot)
BATCH_DEC30_PDC = [
    ('pdc-3-12-3-kanatli', '3 1/2″', '88,9 mm', '88.9 mm', 3, 11),
    ('pdc-3-34-3-kanatli', '3 3/4″', '95,3 mm', '95.3 mm', 3, 12),
    ('pdc-3-78-3-kanatli', '3 7/8″', '98,4 mm', '98.4 mm', 3, 8),
    ('pdc-4-34-3-kanatli', '4 3/4″', '120,7 mm', '120.7 mm', 3, 10),
    ('pdc-5-58-3-kanatli', '5 5/8″', '142,9 mm', '142.9 mm', 3, 11),
    ('pdc-5-78-3-kanatli', '5 7/8″', '149,2 mm', '149.2 mm', 3, 6),
    ('pdc-6-12-3-kanatli', '6 1/2″', '165,1 mm', '165.1 mm', 3, 10),
    ('pdc-8-12-5-kanatli', '8 1/2″', '215,9 mm', '215.9 mm', 5, 7),
    ('pdc-9-78-6-kanatli', '9 7/8″', '250,8 mm', '250.8 mm', 6, 11),
    ('pdc-12-14-6-kanatli', '12 1/4″', '311,2 mm', '311.2 mm', 6, 13),
]
for pid, inch, mm_tr, mm_en, blades, count in BATCH_DEC30_PDC:
    add(pid, 'pdc',
        L(f'{inch} {blades} Kanatlı PDC Matkap', f'{inch} {blades}-Blade PDC Bit', f'Долото PDC {inch} ({blades} лопастей)'),
        imgs=[f'p:{pid}-{i:02d}.webp' for i in range(1, count + 1)],
        code=f'PDC {inch}',
        cols={
            'size': L(f'{inch} ({mm_tr})', f'{inch} ({mm_en})', f'{inch} ({mm_en})'),
            'code': L(f'{blades} kanatlı PDC', f'{blades}-blade PDC', f'PDC ({blades} лопастей)'),
            'feat': L(f'{blades} kanatlı PDC kesici yapı', f'{blades}-blade PDC cutter layout', f'{blades}-лопастная конструкция PDC'),
        },
        text=[L(f'{inch} ({mm_tr}) çapında {blades} kanatlı PDC elmas kesicili kaya matkabı. Yeşil perde arka planı temizlenmiş {count} adet stüdyo detay fotoğrafı.',
                f'{inch} ({mm_en}) {blades}-blade fixed-cutter PDC rock bit with {count} studio-cutout detail photos.',
                f'{blades}-лопастное долото PDC диаметром {inch} ({mm_en}), {count} студийных фотографий.')],
        specs=[
            ('dia', L(f'{inch} ({mm_tr})', f'{inch} ({mm_en})', f'{inch} ({mm_en})')),
            ('type', L(f'{blades} kanatlı PDC', f'{blades}-blade PDC', f'PDC ({blades} лопастей)')),
            ('std', 'API Spec 7-1'),
        ],
        related=['taramali-elmas-bit'])

# ---------- Drag & special ----------
DRAG_T = {'title': L('Çap ve sap standartları', 'Sizes and standard threads', 'Размеры и стандартные резьбы'),
          'cols': [L('Çap', 'Size', 'Диаметр'), L('Sap standardı', 'Standard thread', 'Резьба')],
          'rows': [[clean(r[0]), clean(r[1]).replace(' / API Reg Pin', '').replace('Reguler Sap', 'REG pin')] for r in block(18, 0)['rows']]}
drag = [('uc-bicakli-drag-bit', L('Üç bıçaklı ve basamaklı drag bit', 'Three-blade and step type drag bit', 'Трёхлопастное и ступенчатое долото'), ['drag-bits', 'drag-step', 'drag-row'], True),
        ('jet-drag-bit', L('Jet drag bit', 'Jet drag bit', 'Струйное лопастное долото'), ['h:drag-jet'], False),
        ('icten-delikli-drag-bit', L('İçten delikli drag bit', 'Lost-in-hole drag bit', 'Лопастное долото с центральным отверстием'), ['drag-lih'], False),
        ('penceli-bit', L('Pençeli bit', 'Claw bit', 'Когтевое долото'), ['h:drag-claw'], False),
        ('rayba', L('Rayba', 'Reamer', 'Расширитель'), ['h:drag-reamer'], False), ('drag-bit-bicagi', L('Drag bit bıçağı', 'Drag bit blade', 'Лопасть долота'), ['drag-blade'], False),
        ('delik-genisletici-matkap', L('Delik genişletici matkap', 'Hole opener', 'Расширитель скважины'), ['hole-opener'], False), ('klav-kesme-basliklari', L('Klav kesme başlıkları', 'Claw cutting heads', 'Режущие головки'), ['h:claw-heads'], False)]
for id_, nm, im, main in drag:
    add(id_, 'drag', nm, imgs=im, cols={'size': '3 1/2″–17 1/2″' if main else '—', 'conn': '2 3/8″–6 5/8″ API REG' if main else '—'},
        text=[L('Bıçaklı (drag) bit grubundan. Ölçüler ve sap standartları için tabloya bakın.', 'From the drag bit range. See the table for sizes and shank threads.', 'Из линейки лопастных долот. Размеры и резьбы — в таблице.')] if main else [],
        tables=[DRAG_T] if main else [], related=[] if main else ['uc-bicakli-drag-bit'])

# ---------- Core & diamond ----------
CORE_STD = ['NQ', 'HQ', 'T-66', 'T-76', 'T-86', 'B-66', 'B-76', 'B-86']
NONCORE = ['46', '56', '60', '65', '93', '98', '102', '114', '120']
core_types = [
 ('emprenye-elmas-karot-biti', L('Emprenye elmas karot biti', 'Impregnated diamond core bit', 'Импрегнированная алмазная коронка'), ['impreg-bits', 'impreg-set', 'h:core-impreg'],
  'T2-101 (F5) · D3K (F9) · HMLC (F) · NQ · HQ · T-66/76/86 · B-66/76/86'),
 ('yuzeyi-elmas-dizili-karot-biti', L('Yüzeyi elmas dizili karot biti', 'Surface set diamond core bit', 'Однослойная алмазная коронка'), ['diamond-bits', 'core-bits'], 'T2-101 · HQ 40/50 SPC (A grade) · NMLC'),
 ('tungsten-karbur-karot-biti', L('Tungsten karbür karot biti', 'Tungsten carbide core bit', 'Твердосплавная коронка'), ['h:core-tc', 'core-bits'], 'T2-101 (TC) · HWF (TC) · Ø80 mm'),
 ('pdc-karot-biti', L('PDC karot biti', 'PDC core bit', 'Коронка PDC'), ['core-bits'], 'WL N'),
 ('tsp-karot-biti', L('TSP (Geocube) karot biti', 'TSP (Geocube) core bit', 'Коронка TSP (Geocube)'), ['h:core-tsp', 'core-bits'], 'WLP'),
 ('elektrolitik-elmas-karot-biti', L('Elektrolitik elmas karot biti', 'Electroplated diamond core bit', 'Гальваническая алмазная коронка'), ['core-bits'], 'Ø110 mm'),
 ('tek-tup-elmas-karot-biti', L('Tek tüp elmas karot biti', 'Single tube diamond core bit', 'Алмазная коронка для одинарного снаряда'), ['core-bits'], 'NQ (TC)'),
]
TYPES6 = [N(x['tr']) for x in block(11, 1)['items']]
for id_, nm, im, sizes in core_types:
    add(id_, 'core', nm, imgs=im, cols={'size': sizes, 'type': L('Karot alan', 'Coring', 'С отбором керна')},
        text=[L('Emprenye elmas bitler grubundan karot biti. Kablolu sondajda overşot gereklidir.', 'Core bit from the impregnated diamond bit range. Wireline drilling needs an overshot.', 'Керновая коронка из линейки импрегнированных алмазных коронок. Для бурения со съёмным керноприёмником нужен овершот.')],
        specs=[('sizes', sizes)], lists=[{'title': L('Karot bit tipleri', 'Core bit types', 'Типы коронок'), 'items': TYPES6, 'inline': True}],
        related=['overshot', 'karotiyerler'])
for id_, nm, im in [('pdc-karot-almayan-matkap', L('PDC karot almayan matkap', 'PDC non-coring bit', 'Бескерновое долото PDC'), 'pdc-noncoring'),
                    ('yuzeyi-elmas-karot-almayan-matkap', L('Yüzeyi elmas dizili karot almayan matkap', 'Surface set diamond non-coring bit', 'Бескерновое однослойное алмазное долото'), 'ss-noncoring')]:
    add(id_, 'core', nm, imgs=[im], cols={'size': '46–120 mm', 'type': L('Karotsuz', 'Non-coring', 'Без керна')},
        specs=[('sizes', ', '.join(NONCORE) + ' mm')], lists=[{'title': L('Mevcut ölçüler', 'Sizes available', 'Доступные размеры'), 'items': [n + ' mm' for n in NONCORE], 'inline': True}])
CB_PARTS = [N(x['tr']) for x in block(39, 5)['items']]
CB_SPARES = [N(x['tr']) for x in block(38, 0)['items']]
add('karotiyerler', 'core', L('Karotiyerler (tek ve çift tüplü)', 'Core barrels (single and double tube)', 'Колонковые снаряды (одинарные и двойные)'), imgs=['core-barrel', 'cb-spares'],
    cols={'size': 'AWL–PWL · Metrik · DCDMA', 'type': L('Karotiyer', 'Core barrel', 'Колонковый снаряд')},
    text=[TX('o Wiewline')], specs=[('std', L('Wireline (AWL–PWL), metrik, DCDMA', 'Wireline (AWL–PWL), metric, DCDMA', 'Wireline (AWL–PWL), метрический, DCDMA')),
                                     ('type', L('Tek ve çift tüplü', 'Single and double tube', 'Одинарный и двойной'))],
    lists=[{'title': L('Karotiyer parçaları', 'Core barrel parts', 'Детали колонкового снаряда'), 'items': list({x['tr']: x for x in CB_PARTS}.values())}], related=['karotiyer-yedekleri', 'overshot'])
add('karotiyer-yedekleri', 'core', L('Karotiyer yedekleri', 'Core barrel spares', 'Запчасти колонковых снарядов'), imgs=['cb-spares', 'corelifter', 'inner-tube-cap'],
    cols={'size': '—', 'type': L('Yedek parça', 'Spare parts', 'Запчасти')},
    lists=[{'title': L('Yedek parçalar', 'Spare parts', 'Запчасти'), 'items': CB_SPARES}], related=['karotiyerler'])
simple_core = [
 ('elmasli-protkorn', N('Elmaslı Protkorn'), ['reaming-shells', 'h:core-shells'], ''), ('vidyeli-zirh-ve-portkron', N('Vidyeli Zırh ve Portkron'), ['h:core-shells'], ''),
 ('segman-sari-bilezik', N('Segman / Sarı Bilezik'), ['corelifter'], ''), ('ic-tup-kepi-basligi', N('İç Tüp Kepi / İç Tüp Başlığı'), ['inner-tube-cap'], ''),
 ('overshot', L('Overşot', 'Overshot', 'Овершот'), ['overshot'], ''), ('varlain-tijler', N('Varlain Tijler'), ['wl-rods'], 'NWG · HQ · NQ · BWG'),
 ('karot-tijleri', N('Tijler', 'Drill rods', 'Бурильные штанги'), ['drill-rods'], 'HQ · NQ · BWG'), ('muhafaza-borulari', N('Muhafaza Boruları'), ['casings'], '89 mm (NWG)'),
 ('su-ve-manevra-basliklari', N('Su ve Manevra Başlıkları'), ['h:swivel'], ''), ('karot-sandiklari', N('Karot Sandıkları'), ['h:tray'], ''),
 ('tahlisiyeler', N('Tahlisiyeler'), ['fishing'], ''), ('adaptorler-ve-reduksiyonlar', N('Adaptörler ve Redüksiyonlar'), ['h:core-adapters'], ''),
]
for id_, nm, im, sz in simple_core:
    t = []
    if id_ == 'overshot': t = [L('Kablolu (wireline) sondajda iç tüpü kuyudan çekmek için overşot gereklidir.', 'An overshot is needed in wireline drilling to retrieve the inner tube.', 'При бурении со съёмным керноприёмником для извлечения внутренней трубы нужен овершот.')]
    add(id_, 'core', nm, imgs=im, cols={'size': sz or '—', 'type': L('Aksesuar', 'Accessory', 'Принадлежность')}, text=t,
        specs=[('sizes', sz)] if sz else [], related=['karotiyerler'] if id_ != 'overshot' else ['karotiyerler', 'varlain-tijler'])
add('karot-kesme-makinasi', 'machine', N('Karot Kesme Makinası'), imgs=['core-cutter'], cols={'cap': L('Karot ikiye bölme', 'Core halving', 'Распиловка керна')},
    text=[L('Karot numunelerini ikiye bölmek (kesmek) için kullanılan makine.', 'Machine for cutting (halving) core samples.', 'Станок для распиловки керна пополам.')])

# ---------- Drill pipes ----------
pipe_rows = [[clean(x) for x in r] for r in block(24, 1)['rows'] + block(25, 2)['rows']]
groups = {}
for r in pipe_rows:
    size, thr, drg, wall, ups, grade, tj, pod, ln, kg = r
    thr = re.sub(r'API\s*(\d)', r'API \1', thr).replace('IF', ' IF').replace('If', ' IF').replace('41/2', '4 1/2')
    thr = re.sub(r'\s+', ' ', thr).strip()
    if thr == 'API 4 1/2': thr = 'API 4 1/2 IF'
    wall = {'935': '9.35'}.get(wall, wall.replace(',', '.'))
    groups.setdefault((size.replace('"', '″'), thr), []).append([grade, drg, tj.replace(',', '.'), pod, ln.replace(',', ''), kg, wall, ups])
for (size, thr), rows in groups.items():
    pod = rows[0][3]; wall = rows[0][6]
    grades = sorted({r[0] for r in rows}, key=lambda g: ['E-75', 'X-95', 'G-105', 'S-135'].index(g))
    tjs = sorted({float(r[2]) for r in rows}); lens = sorted({int(r[4]) for r in rows})
    tjv = ' / '.join(f'{v:g}' for v in tjs) + ' mm'
    lenv = ' / '.join(f'{v // 1000}' for v in lens) + ' m'
    ups = sorted({r[7] for r in rows})
    slug = 'api-tij-' + size.replace('″', '').replace(' ', '-').replace('/', '') + ('-fh' if 'FH' in thr else '')
    add(slug, 'pipe', L(f'API sondaj tiji {size} ({thr})', f'API drill pipe {size} ({thr})', f'Бурильная труба API {size} ({thr})'), imgs=['pipes-stack', 'h:friction-weld'], code=thr,
        cols={'size': f'{size} ({pod} mm)', 'thread': thr, 'grade': ' · '.join(grades), 'tj': tjv, 'len': lenv},
        text=[L(f'API spesifikasyonuna göre petrol, gaz, jeotermal ve su sondajı için {size} sondaj tiji. Tooljointler sürtünme kaynağı ile birleştirilir.',
                f'{size} drill pipe to API specification for oil, gas, geothermal and water drilling. Tool joints are joined by friction welding.',
                f'Бурильная труба {size} по спецификации API для нефтяного, газового, геотермального и водяного бурения. Замки присоединяются сваркой трением.')],
        specs=[('pod', f'{pod} mm'), ('wall', f'{wall} mm'), ('thread', thr), ('upset', ' / '.join(ups)), ('grade', ', '.join(grades)), ('tj', tjv), ('len', lenv)],
        tables=[{'title': L('Kalite ve boy', 'Grade and length', 'Группа прочности и длина'),
                 'cols': [K['grade'], K['drg'], L('Tooljoint dış çapı, mm', 'Tool joint OD, mm', 'Наружный диаметр замка, мм'), L('Boy, mm', 'Length, mm', 'Длина, мм')],
                 'rows': [[r[0], r[1], r[2], r[4]] for r in rows]}],
        note=L('* 3 1/2″ S-135 6 m satırında et kalınlığı basılı tabloda "935" yazılı; 9.35 mm olarak alındı.', '* The printed wall thickness of the 3 1/2″ S-135 6 m row reads "935"; taken as 9.35 mm.', '* В строке 3 1/2″ S-135 6 м толщина стенки напечатана как «935»; принято 9,35 мм.') if size == '3 1/2″' else None,
        related=['surtunme-kaynakli-tijler', 'sondaj-agirliklari'])
FW = [x['tr'] for x in block(27, 1)['items']]
add('surtunme-kaynakli-tijler', 'pipe', L('Sürtünme kaynaklı sondaj tijleri', 'Friction welded drill pipes', 'Бурильные трубы со сваркой трением'), imgs=['h:friction-weld', 'pipes-stack'],
    cols={'size': '2 7/8″–5 1/2″', 'thread': '—', 'grade': '—', 'tj': '—', 'len': '6.10 / 7.62 / 9.60 m'},
    text=[TX('TÜRKİYE DE SÜRTÜNME'), TX('Sondaj tijleri; Tamrock'), TX('ESKİ TİJLERİNİZ')],
    lists=[{'title': L('Üretilen tijler', 'Pipes produced', 'Выпускаемые трубы'), 'items': [N(x) for x in FW]}])
add('sondaj-agirliklari', 'pipe', N('SONDAJ AĞIRLIKLARI', 'Drill collars', 'Утяжелённые бурильные трубы (УБТ)'), imgs=['collars', 'collars-spiral'],
    cols={'size': '140–203 mm', 'thread': '—', 'grade': '—', 'tj': '—', 'len': '6.10–9.60 m'},
    text=[L('140 mm’den 203 mm’ye kadar her çapta sondaj ağırlığı; düz ve spiral tip.', 'Drill collars in every size from 140 mm to 203 mm; plain and spiral type.', 'УБТ всех размеров от 140 до 203 мм; гладкие и спиральные.')],
    specs=[('range', '140–203 mm'), ('len', L('140 mm çapta 6.10 m’den 203 mm çapta 9.60 m’ye', '6.10 m at 140 mm to 9.60 m at 203 mm', 'от 6,10 м (140 мм) до 9,60 м (203 мм)'))])

# ---------- Rock drilling ----------
for id_, tr, im in [('kendinden-delmeli-kaya-saplamasi', 'Kendinden Delme Kaya Saplaması', 'rock-bolt'), ('kaya-saplamasi-aksesuarlari', 'Kendinde Delme Kaya Saplaması Aksesuarları', 'rock-bolt-acc'),
                    ('dugmeli-bit', 'Düğmeli Bit', 'h:button-bit'), ('icten-delikli-bitler', 'İçten Delikli Bitler', 'h:taphole-bit'), ('sap-adaptoru', 'Sap Adaptörü', 'shank-adapter'),
                    ('el-sipliteri', 'El Sipliteri', 'hand-splitter'), ('uzatma-cubugu', 'Uzatma Çubuğu', 'h:ext-rod'), ('delik-rotu', 'Delik Rotu (Çubuk)', 'plug-rod'),
                    ('kesici-celik', 'Kesici Çelik', 'breaker-steel'), ('integral-matkap-cubuk', 'İntegral Matkap Çubuk (Rot)', 'integral-rod'), ('konik-matkap-cubuk-ve-bit', 'Konik Matkap Çubuk ve Bit', 'tapered-rod')]:
    nm = N(tr)
    if id_ == 'kaya-saplamasi-aksesuarlari': nm['tr'] = 'Kendinden delmeli kaya saplaması aksesuarları'
    if id_ == 'kendinden-delmeli-kaya-saplamasi': nm['tr'] = 'Kendinden delmeli kaya saplaması'
    if id_ == 'dugmeli-bit': nm['tr'] = 'Düğmeli (buton) bit'
    add(id_, 'rock', nm, imgs=[im], cols={'type': L('Kaya delgi', 'Rock drilling', 'Бурение скальных пород')},
        text=[L('Zemin etüt ve kaya delgi takımları grubundan.', 'From the ground survey and rock drilling tools range.', 'Из линейки инструмента для изысканий и бурения скальных пород.')])

# ---------- Foundation / grouting ----------
PK = block(39, 0); PKD = block(39, 2)
found = [
 ('kil-kovasi', N('Kil Kovası'), ['h:bucket-clay'], None), ('kaya-kovasi', N('Kaya Kovası'), ['h:bucket-rock'], None), ('kovalar-adaptor', L('Adaptör (casing driver)', 'Casing driver', 'Забивной адаптер (casing driver)'), ['h:casing-driver'], None),
 ('kil-burgusu', N('Kil Burgusu'), ['auger-clay'], None), ('kaya-burgusu', N('Kaya Burgusu'), ['auger-rock'], None),
 ('augerler', N('Augerler'), ['augers'], None), ('auger-matkaplari', N('Auger Matkapları'), ['auger-heads'], None), ('spt-karotiyer-ve-cariklari', N('SPT Karotiyer ve Çarıkları'), ['spt'], None),
 ('jet-grouting-ekipmanlari', N('Jet-Grouting Ekipmanları'), ['jet-grouting', 'h:drag-jet'], None), ('enjeksiyon-delgi-tijleri', N('Enjeksiyon Delgi Tijleri'), ['grout-rods'], None),
]
for id_, nm, im, _ in found:
    add(id_, 'found', nm, imgs=im, cols={'type': L('Zemin / kazık', 'Foundation / piling', 'Фундамент / сваи')})
add('sondaj-ve-enjeksiyon-pakerleri', 'found', L('Sondaj ve enjeksiyon pakerleri', 'Drilling and injection packers', 'Буровые и инъекционные пакеры'), imgs=['packers', 'packer-diagram'],
    cols={'type': L('Paker', 'Packer', 'Пакер')},
    text=[L('Su testi (basınçlı su) ve enjeksiyon çalışmalarında kullanılan şişirilebilir pakerler. Delikli ara boru, tapa ve manşonlarla birlikte bağlanır.',
            'Inflatable packers for water (pressure) tests and grouting work, connected with a perforated spacer pipe, plug and sleeves.',
            'Надувные пакеры для гидравлических испытаний и инъекционных работ; соединяются с перфорированной промежуточной трубой, заглушкой и муфтами.')],
    specs=[(L('Ara boru çapı ϕ', 'Spacer pipe diameter ϕ', 'Диаметр промежуточной трубы ϕ'), '42–170 mm'), (L('Ara boru boyu L', 'Spacer pipe length L', 'Длина промежуточной трубы L'), '500–1000 mm')],
    lists=[{'title': N('Kullanım Alanlar', 'Applications', 'Области применения'), 'items': [N(x['tr']) for x in PK['items']]},
           {'title': L('Su testi pakeri parçaları', 'Water test packer parts', 'Детали пакера для гидроиспытаний'), 'items': [N(x) for x in ['Şişirme Rekoru', 'Delikli ara boru', 'Manşon', 'Tapa', 'Şişirilebilir Paker']]}])
ST = PAGES[41]['blocks']
add('merkezleyiciler-stabilizorler', 'found', N('MERKEZLEYİCİLER (STABİLİZÖRLER)', 'Stabilizers', 'Центраторы (стабилизаторы)'), imgs=['stabilizers', 'lasercarb'],
    cols={'type': L('Merkezleyici', 'Stabilizer', 'Центратор')},
    text=[L('Tungsten karbür eklentili merkezleyiciler (stabilizörler); bıçak yüzeyleri Lasercarb lazer kaplama ile sertleştirilir.',
            'Stabilizers with tungsten carbide inserts; blade surfaces are hardened with Lasercarb laser cladding.',
            'Центраторы с твердосплавными вставками; рабочие поверхности упрочняются лазерной наплавкой Lasercarb.'), TX('Lasercarb , Technogenia')],
    lists=[{'title': L('Parçalar', 'Parts', 'Детали'), 'items': list({x['tr']: x for x in [N(i['tr'].strip('() ').replace('itme', 'İtme')) if False else L(i['tr'].strip('() '), i['en'].strip('() '), i['ru'].strip('() ')) for i in ST[0]['items'] + ST[1]['items']]}.values())}])
RC = block(46, 0)
add('ters-sirkulasyon-sondaj-sistemi', 'found', L('Ters sirkülasyon sondaj sistemi ve ekipmanları', 'Reverse circulation drilling system and equipment', 'Система и оборудование для бурения с обратной циркуляцией'), imgs=['rc5'],
    cols={'type': L('Ters sirkülasyon', 'Reverse circulation', 'Обратная циркуляция')},
    text=[L('Yüzey ekipmanından kuyu dibindeki matkaba kadar ters sirkülasyon sondaj dizisini oluşturan ekipman.', 'Equipment that makes up the reverse circulation string, from the surface units down to the bit.', 'Оборудование компоновки обратной циркуляции — от наземных агрегатов до долота.')],
    lists=[{'title': L('Sistem bileşenleri', 'System components', 'Компоненты системы'), 'items': [L(x['tr'] or x['en'], x['en'], x['ru']) for x in RC['items']]}], related=['rc5-ters-sirkulasyon-cekici'])

# ---------- Handling ----------
WR = [N(x) for x in ['İç dış kablolu tüp anahtarı.', 'Boru Anahtarı', 'Genelge Anahtarı', 'Çubuk Anahtarı']]
RG = [N(x['tr']) for x in block(35, 0)['items']]
for id_, nm, im, sz, extra in [
    ('tong-anahtarlari', N('Tong Anahtarları'), ['h:tong'], '2 7/8″–5 1/2″', {}), ('slipler', N('Slipler'), ['slips'], '2 7/8″–5 1/2″', {}),
    ('klampler', L('Klamp', 'Clamp', 'Хомут'), ['h:clamp'], '2 7/8″–5 1/2″', {}), ('elevatorler', N('Elevatör'), ['elevator'], '2 7/8″ · 3 1/2″ · 4 1/2″ · 5″ · 5 1/2″', {}),
    ('anahtarlar', L('Sondaj anahtarları', 'Drilling wrenches', 'Буровые ключи'), ['wrenches', 'wrench-set'], '—',
     {'text': [TX('Tüpleri gevşetmek')], 'lists': [{'title': L('Mevcut ölçüler', 'Sizes available', 'Доступные размеры'), 'items': WR}]}),
    ('ridgid-boru-anahtari', L('RIDGID boru anahtarı', 'RIDGID pipe wrench', 'Трубный ключ RIDGID'), ['ridgid', 'wrench-set'], '—',
     {'lists': [{'title': L('Özellikler', 'Features', 'Особенности'), 'items': RG}], 'text': [L('Gövdesi kırılır veya şekil değiştirirse üretici tarafından ücretsiz değiştirilen (ömür boyu garanti) boru anahtarı.', 'Pipe wrench with a lifetime warranty: the housing is replaced free of charge by the maker if it ever breaks or distorts.', 'Трубный ключ с пожизненной гарантией: корпус бесплатно заменяется производителем при поломке или деформации.')]})]:
    add(id_, 'handling', nm, imgs=im, cols={'size': sz}, specs=[('sizes', sz)] if sz != '—' else [], **extra)

# ---------- Machines & pumps ----------
add('zemin-etud-makinesi', 'machine', N('ZEMİN ETÜD MAKİNESİ', 'Ground survey machine', 'Установка для инженерных изысканий'), imgs=['survey-machine'], cols={'cap': L('Zemin etüdü', 'Ground survey', 'Инженерные изыскания')},
    related=['kendinden-delmeli-kaya-saplamasi', 'dugmeli-bit', 'sap-adaptoru'])
add('ky125-delici-makine', 'machine', L('KY125 taşınabilir delici makine', 'KY125 mobile drill rig', 'Мобильная буровая установка KY125'), imgs=['ky125'], code='KY125',
    cols={'cap': L('90–115 mm delik', '90–115 mm hole', 'Скважины 90–115 мм')},
    text=[L('Orta ölçekli madencilik için 90–115 mm delik çaplı paletli delici makine; patlatma deliği delgisi ve granit, agrega ocakları.', 'Crawler drill rig for 90–115 mm holes in middle scale mining: blasthole drilling, granite and aggregate quarries.', 'Гусеничная буровая установка для скважин 90–115 мм в карьерах среднего масштаба: взрывные скважины, гранит, щебень.')],
    specs=[(L('Delik çapı', 'Hole diameter', 'Диаметр скважины'), '90–115 mm'), ('use', L('Patlatma deliği, granit ve agrega ocağı', 'Blasthole drilling, granite and aggregate mining', 'Взрывные скважины, гранитные и щебёночные карьеры'))],
    related=['dth-bit-95-ace35', 'dth-bit-105-ace40', 'dth-bit-115-ace40'])
add('mini-kazik-makinasi', 'machine', L('Mini kazık makinesi', 'Mini pile machine', 'Мини-сваебойная установка'), imgs=['mini-pile'], cols={'cap': L('Kazık delgisi', 'Pile drilling', 'Бурение под сваи')})
sp_imgs = {'SP-1': 'sp1', 'SP-2': 'sp2', 'SP-3': 'sp3'}
bl = PAGES[43]['blocks']; cur = None; pumps = []
for b in bl:
    if b['type'] == 'caption': cur = {'model': b['items'][0]['tr'], 'text': [], 'kv': [], 'list': []}; pumps.append(cur)
    elif cur is None: continue
    elif b['type'] == 'text': cur['text'].append(tx(b))
    elif b['type'] == 'keyvalue': cur['kv'] += b['items']
    elif b['type'] == 'list': cur['list'] += b['items']
for pm in pumps:
    m = pm['model']; desc = pm['text'][1]
    desc = {k: re.sub(r'^\S+\s*:\s*', '', v).strip() for k, v in desc.items()}
    specs = []
    for it in pm['kv']:
        lab = L(it['tr'], it['en'], it['ru']); v = it['value'].replace('Metre', 'm').replace('Devirle', 'dev/dk').replace('Devir )', 'dev/dk)').replace('Devir', 'dev/dk')
        v = re.sub(r'\s+\)', ')', v)
        vv = L(v, v.replace('dev/dk', 'rpm'), v.replace('dev/dk', 'об/мин').replace(' m ', ' м '))
        specs.append((lab, vv))
    cap = specs[0][1]
    add(f'{m.lower()}-santrifuj-pompa', 'machine', L(f'{m} santrifüj çamur pompası', f'{m} centrifugal mud pump', f'Центробежный шламовый насос {m}'), imgs=[sp_imgs[m]], code=m,
        cols={'cap': cap}, text=[desc, pm['text'][-1]] + ([L(*[ ' '.join(x[k] for x in pm['list']) for k in ('tr', 'en')])] if pm['list'] else []), specs=specs)

# ---------- Chemicals ----------
FOAM_SPECS = [
 (L('Aktif madde', 'Active matter', 'Активное вещество'), '40–50 %'),
 (L('pH (%50’lik çözelti)', 'pH (50% solution)', 'pH (50%-ный раствор)'), L('6,5–7,5 (nötr)', '6.5–7.5 (neutral)', '6,5–7,5 (нейтральный)')),
 (L('Viskozite, 20 °C', 'Viscosity, 20 °C', 'Вязкость, 20 °C'), L('yaklaşık 50 mPa·s', 'about 50 mPa·s', 'около 50 мПа·с')),
 (L('Alev alma noktası', 'Flash point', 'Температура вспышки'), L('en az 100 °C', 'min. 100 °C', 'не ниже 100 °C')),
 (L('Yapısı', 'Composition', 'Состав'), L('Alkil eter sülfat', 'Alkyl ether sulphate', 'Алкилэфирсульфат')),
 (L('Görünüm', 'Appearance', 'Внешний вид'), L('Berrak, akıcı sıvı', 'Clear, free-flowing liquid', 'Прозрачная текучая жидкость')),
 (L('Dozaj', 'Dosage', 'Дозировка'), L('Kuyu çapı, derinlik ve formasyona göre 1 ton suya 2–6 kg', '2–6 kg per tonne of water, depending on hole size, depth and formation', '2–6 кг на 1 т воды в зависимости от диаметра, глубины и породы')),
 (L('Depolama', 'Storage', 'Хранение'), L('Orijinal ambalajında, dondan korunarak', 'In the original packing, protected from frost', 'В оригинальной упаковке, беречь от мороза')),
]
add('sondaj-kopugu', 'chem', L('Sondaj köpüğü', 'Drilling foam', 'Буровая пена'), imgs=['h:chem-drums'],
    cols={'cap': L('1 ton suya 2–6 kg', '2–6 kg per tonne of water', '2–6 кг на 1 т воды')},
    text=[L('Havalı sondaj için köpük yapıcı. Kırıntıları kaldırma özelliği nedeniyle sondajda kullanılır.', 'Foaming agent for air drilling, used for its ability to lift cuttings.', 'Пенообразователь для бурения с продувкой воздухом; применяется для выноса шлама.')],
    specs=FOAM_SPECS)
add('dth-cekic-yagi', 'chem', N('DTH Çekiç Yağı'), imgs=['dth-oil'], cols={'cap': L('RC ve düz DTH çekiçler', 'RC and standard DTH hammers', 'Для RC и обычных пневмоударников')})
add('sondaj-kimyasallari', 'chem', L('Sondaj kimyasalları', 'Drilling chemicals', 'Буровые химреагенты'), imgs=['chemicals'], cols={'cap': L('9 ürün grubu', '9 product groups', '9 групп продуктов')},
    lists=[{'title': L('Ürün grupları', 'Product groups', 'Группы продуктов'), 'items': [N(x['tr']) for x in block(40, 2)['items']]}], related=['sondaj-kopugu', 'dth-cekic-yagi'])


# ---------- additions from the page-by-page audit ----------
def upd(pid): return next(p for p in P if p['id'] == pid)
# standard TD / ACE hammer types from the DTH bit table, with their bit sizes
std = {}
for b in bits:
    std.setdefault(b['hmodel'], {'size': b['hsize'], 'od': b['hod'], 'bits': []})['bits'].append(b)
SEEN = {'ACE40', 'TD50'}
for hm, v in std.items():
    lo = min(b['mm'] for b in v['bits']); hi = max(b['mm'] for b in v['bits'])
    hid = 'standart-cekic-' + hm.lower()
    text = [L(f'{hm} standart kuyu dibi (DTH) çekici, {v["size"]} sınıfı; dış çapı {v["od"]} mm. {lo}–{hi} mm çaplı DTH bitlerle kullanılır.',
              f'{hm} standard down-the-hole hammer, {v["size"]} class; outside diameter {v["od"]} mm. Used with {lo}–{hi} mm DTH bits.',
              f'Стандартный погружной пневмоударник {hm}, класс {v["size"]}; наружный диаметр {v["od"]} мм. Работает с коронками DTH {lo}–{hi} мм.')]
    if hm in SEEN:
        text.append(L('Depomuzdaki stokta TOP DRILL etiketli gövdeleriyle bulunur; kutularında "World Best in DTH Drilling" yazar.',
                      'Kept in our stock with TOP DRILL labelled bodies; the boxes read "World Best in DTH Drilling".',
                      'Есть на нашем складе — корпуса с маркировкой TOP DRILL; на коробках надпись «World Best in DTH Drilling».'))
    add(hid, 'dth-hammer', L(f'{hm} standart DTH çekiç ({v["size"]})', f'{hm} standard DTH hammer ({v["size"]})', f'Стандартный пневмоударник {hm} ({v["size"]})'),
        imgs=['td-hammers', 'dth-cutaway'] if hm in SEEN else ['dth-cutaway', 'td-hammers'], code=hm,
        cols={'code': hm, 'bitrange': f'{lo}–{hi} mm', 'od': U(v['od'], 'mm'), 'conn': '—'},
        text=text, specs=[(L('Çekiç sınıfı', 'Hammer class', 'Класс пневмоударника'), v['size']), ('od', U(v['od'], 'mm')), ('bitrange', f'{lo}–{hi} mm')],
        tables=[{'title': L('Uyumlu DTH bitler', 'Matching DTH bits', 'Подходящие коронки DTH'),
                 'cols': [L('Bit çapı', 'Bit diameter', 'Диаметр коронки')],
                 'rows': [[f"{b['size']}″ ({b['mm']} mm)"] for b in v['bits']]}],
        related=[b['id'] for b in v['bits']])
    for b in v['bits']: upd(b['id'])['related'].insert(0, hid)
add('kumeli-delici-bit', 'dth-bit', L('Kümeli (cluster) delici bit', 'Cluster drill bit', 'Кластерное буровое долото'), imgs=['dth-cluster'], code='Cluster',
    cols={'size': '—', 'mm': '—', 'hammer': '—', 'hammer_od': '—'},
    text=[L('Delik dibi çekiç ve delici bitler grubunda gösterilen, ortada bir ve çevresinde beş buton başlıktan oluşan kümeli delici bit. Büyük çaplı delikler içindir; ölçü sipariş üzerine belirlenir.',
            'Cluster drill bit shown in the down-the-hole hammer and bit range: one central and five outer button heads. For large diameter holes; the size is set to order.',
            'Кластерное долото из линейки погружных пневмоударников и коронок: одна центральная и пять наружных штыревых головок. Для скважин большого диаметра; размер — под заказ.')])
add('bit-tutucu-halkalar', 'dth-bit', L('Bit tutucu halkalar', 'Bit retaining rings', 'Стопорные кольца коронки'), imgs=['retaining-rings'], code=L('Yedek parça', 'Spare part', 'Запчасть'),
    cols={'size': '—', 'mm': '—', 'hammer': '—', 'hammer_od': '—'},
    text=[L('DTH bitin çekiçten düşmesini önleyen tutucu halkalar (çekiç yedek parçası). RC5 çekicinin parça listesinde 26 numaralı parçadır.',
            'Retaining rings that keep the DTH bit in the hammer (hammer spare part). Item 26 in the RC5 hammer parts list.',
            'Стопорные кольца, удерживающие коронку в пневмоударнике (запчасть). Позиция 26 в перечне деталей RC5.')],
    related=['rc5-ters-sirkulasyon-cekici'])
add('ters-sirkulasyon-matkaplari', 'found', L('Ters sirkülasyon (RC) matkapları ve ekipmanı', 'Reverse circulation (RC) bits and tools', 'Долота и оборудование обратной циркуляции (RC)'), imgs=['rc-bits', 'rc-tools'],
    cols={'type': L('Ters sirkülasyon', 'Reverse circulation', 'Обратная циркуляция')},
    text=[L('Ters sirkülasyon sondaj sisteminde kullanılan büyük çaplı matkap uçları, kesme başlıkları ve dizi elemanları.',
            'Large diameter bits, cutting heads and string components used in the reverse circulation drilling system.',
            'Долота большого диаметра, режущие головки и элементы колонны для бурения с обратной циркуляцией.')],
    related=['ters-sirkulasyon-sondaj-sistemi', 'rc5-ters-sirkulasyon-cekici'])
for pid, tr, en, ru, img_ in [
    ('zincirli-anahtar', 'Zincirli anahtar ve zincirli tong', 'Chain wrench and chain tong', 'Цепной ключ и цепной трубный ключ', 'wrench-set'),
    ('kayisli-anahtar', 'Kayışlı anahtar', 'Strap wrench', 'Ременный ключ', 'wrench-set'),
    ('ayarlanabilir-anahtar', 'Ayarlanabilir (kurbağacık) anahtar', 'Adjustable wrench', 'Разводной ключ', 'wrench-set'),
    ('aluminyum-boru-anahtari', 'Alüminyum gövdeli boru anahtarı', 'Aluminium pipe wrench', 'Алюминиевый трубный ключ', 'wrench-set')]:
    add(pid, 'handling', L(tr, en, ru), imgs=[img_], cols={'size': '—'},
        text=[L('Anahtarlar sayfasındaki el aleti seçkisinden; boru ve tij işlerinde kullanılır.', 'From the hand tool range on the wrenches page; used for pipe and rod work.', 'Из ассортимента ручного инструмента на странице ключей; для работы с трубами и штангами.')],
        related=['ridgid-boru-anahtari', 'anahtarlar'])
r = upd('ridgid-boru-anahtari'); r['specs'].insert(0, [K['sizes'], '18″ (457 mm)']); r['name'] = L('RIDGID 18″ boru anahtarı', 'RIDGID 18″ pipe wrench', 'Трубный ключ RIDGID 18″')
r = upd('sondaj-agirliklari'); r['feats'] = [L('Tam spiral', 'Full spiral', 'Полностью спиральная'), L('Yarı spiral', 'Half spiral', 'Наполовину спиральная'), L('Düz gövde', 'Plain body', 'Гладкий корпус')]
r = upd('augerler'); r['specs'].append([K['len'], L('1,5–3 m', '1.5–3 m', '1,5–3 м')]); r['imgs'].append('/assets/handbook/stock-07')
r = upd('vidyeli-zirh-ve-portkron'); r['name'] = L('Vidyeli zırh ve portkron', 'TC locking coupling and reaming shell', 'Твердосплавная замковая муфта и расширитель')
r = upd('rc5-ters-sirkulasyon-cekici'); r['text'].append(L('Gövde etiketinde TEREX markası ve RC5 yazar.', 'The body label shows the TEREX brand and RC5.', 'На этикетке корпуса — марка TEREX и надпись RC5.'))
r = upd('pdc-yuzeyden-bosaltmali-karot-biti'); r['text'].insert(0, L('Yüzey tahliyeleri karşı karşıya olan PDC karot bitler.', 'PDC core bits with face discharge ports facing each other.', 'Керновые коронки PDC с расположенными друг напротив друга торцевыми промывочными каналами.'))
r = upd('elmasli-protkorn'); r['lists'].append({'title': L('Rayba (protkorn) tipleri', 'Reaming shell types', 'Типы расширителей'), 'items': [
    L('Yüzeyi elmas dizgili tip', 'Surface set diamond type', 'С поверхностными алмазами'), L('Tungsten karbür tip', 'Tungsten carbide type', 'Твердосплавный'),
    L('PCD tip', 'PCD type', 'PCD'), L('Elektrolitik elmas tip', 'Electroplated diamond type', 'Гальванический алмазный')], 'inline': True})
r = upd('sondaj-kimyasallari'); r['lists'].append({'title': L('Stoktaki ürün etiketleri', 'Product labels in stock', 'Маркировка продукции на складе'),
    'items': ['AMC PAC Low Viscosity', 'AMC PAC Medium Viscosity']})
r = upd('dth-cekic-yagi'); r['lists'].append({'title': L('Stoktaki ürün etiketleri', 'Product labels in stock', 'Маркировка продукции на складе'),
    'items': ['AMC Biodegradable Hammer Oil', "KOV'R-KOTE"]})
for pid in [p['id'] for p in P if p['id'].startswith('api-tij-')]:
    r = upd(pid); tb = r['tables'][0]
    tb['cols'].append(K['upset'])
    key = [(row[0], row[1], row[3]) for row in tb['rows']]
    src = {(g[0], g[1], g[4]): g[7] for (_, _), gr in groups.items() for g in gr}
    for row in tb['rows']: row.append(src.get((row[0], row[1], row[3]), '—'))

# ---------- post-processing ----------
KEEP = {'API','PDC','TSP','SPT','DTH','RC','IADC','NQ','HQ','HWF','WLF','NMLC','HMLC','NWG','BWG','TCI','RIDGID','KY125','IF','FH','REG','SP-1','SP-2','SP-3','CS','TC','PCD','WL','AWL','PWL','DCDMA','(TCI)','(DTH)','(RC)','(PDC)','(TSP)'}
PROPER = {'Lasercarb','Geocube','Tamrock','Tamrok','Speedstar','Ingersol','Ingersoll','Tornado','Overşot','(Geocube)'}
def trlower(w): return w.replace('I', 'ı').replace('İ', 'i').lower()
def sc(s, lang):
    if not isinstance(s, str) or not s: return s
    ws = s.split(' ')
    letters = [w for w in ws if re.search(r'[A-Za-zÀ-ÿА-Яа-яĞğİıŞşÇçÖöÜü]', w)]
    if len(letters) < 2: return s
    upper = s.upper() == s
    caps = sum(1 for w in letters if w[:1].isupper())
    if not upper and caps < 2: return s
    out = []
    for i, w in enumerate(ws):
        core = w.strip('()/.,')
        if core.upper() in KEEP or w in KEEP or w in PROPER or re.search(r'\d', w) or (not upper and len(core) > 1 and core.isupper()):
            out.append(w); continue
        lw = trlower(w) if lang == 'tr' else w.lower()
        out.append(lw)
    r = ' '.join(out)
    for i, ch in enumerate(r):
        if ch.isalpha():
            r = r[:i] + (ch.replace('i', 'İ') if lang == 'tr' and ch == 'i' else ch.upper()) + r[i + 1:]; break
    return r
def fixL(d):
    return {k: sc(v, k) for k, v in d.items()} if isinstance(d, dict) else d
TYPO = {'Reamig': 'Reaming', 'Ingersol ': 'Ingersoll ', 'Tamrok ': 'Tamrock ', 'tüp anahtarı.': 'tüp anahtarı', 'Elektirolitik': 'Elektrolitik', 'Kopmresör': 'Kompresör'}
def typo(x):
    if isinstance(x, dict):
        items = ((k, typo(v)) for k, v in x.items() if not (k == 'ru' and 'tr' in x and 'en' in x))
        return dict(items)
    if isinstance(x, list): return [typo(v) for v in x]
    if isinstance(x, str):
        for a, b in TYPO.items(): x = x.replace(a, b)
    return x
for p in P:
    p['name'] = fixL(p['name'])
    p['specs'] = [[fixL(a), b] for a, b in p['specs']]
    p['feats'] = [fixL(f) for f in p['feats']]
    for l in p['lists']:
        if 'title' in l: l['title'] = fixL(l['title'])
        if 'items' in l: l['items'] = [fixL(i) if isinstance(i, dict) and max(len(v.split()) for v in i.values()) <= 8 else i for i in l['items']]
# NMG-DTH hammers link to the DTH bits that fall inside their hole range (bit ids carry the diameter in mm).
bits = [(int(p['id'].split('-')[2]), p['id']) for p in P if re.match(r'dth-bit-\d+-', p['id'])]
for hid, lo, hi in NMG_DTH_IDS:
    upd(hid)['related'] = [b for mm, b in sorted(bits) if lo <= mm <= hi][:4] + ['sd1080-dth-cekic' if hid == 'nmg-dth-100' else 'dth-cekic-yagi']
# Every other product and visual of the handbook (page-by-page inventory): new products, extra images on existing
# products and the full image gallery. Source: scripts/catalog/extra.json.
EXTRA = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'extra.json')))
for x in EXTRA['products']:
    keys = next(c[3] for c in CATS if c[0] == x['cat'])
    cols = {k: '—' for k in keys}; cols.update({k: v for k, v in (x.get('cols') or {}).items() if k in keys})
    add(x['id'], x['cat'], x['name'], imgs=x.get('imgs', []), code=x.get('code', ''), cols=cols,
        text=x.get('text', []), specs=[(lab, val) for lab, val in x.get('specs', [])], tables=x.get('tables', []), lists=x.get('lists', []),
        related=x.get('related', []), caps=x.get('caps'))
for pid, extra_imgs in EXTRA['attach'].items():
    p = upd(pid)
    have = set(p['imgs'])
    caps = list(p['caps']) + [''] * (len(p['imgs']) - len(p['caps']))
    for e in extra_imgs:
        if img(e['img']) in have: continue
        p['imgs'].append(img(e['img'])); caps.append(e['cap']); have.add(img(e['img']))
    p['caps'] = caps if any(caps) else []
# Facts of the handbook that an existing product page lacked (product-by-product comparison with the PDF).
for pid, add_ in EXTRA.get('patch', {}).items():
    p = upd(pid)
    p['text'] += add_.get('text', [])
    p['specs'] += [[sp['label'], sp['value']] for sp in add_.get('specs', [])]
    p['tables'] += add_.get('tables', [])
    p['lists'] += [{'title': l['title'], 'items': l['items'], 'ordered': False} for l in add_.get('lists', [])]
# Per-product review of photos and descriptions: final image list and captions, rewritten description, corrected name.
for pid, o in EXTRA.get('pages', {}).items():
    p = upd(pid)
    if 'imgs' in o: p['imgs'] = [img(n) for n in o['imgs']]; p['caps'] = o.get('caps') or []
    if o.get('text'): p['text'] = o['text']
    if o.get('name'): p['name'] = o['name']
FIGURES = [{'img': img(f['img']), 'cap': f['cap'], 'topic': f['topic'], 'products': f.get('products', [])} for f in EXTRA['figures']]
ids = {p['id'] for p in P}
assert len(ids) == len(P), 'duplicate ids'
for p in P:
    bad = [r for r in p['related'] if r not in ids]
    assert not bad, (p['id'], bad)
import os
for p in P:
    for im in p['imgs']:
        f = os.path.join(ROOT, 'public') + im + ('' if im.endswith('.webp') else '.webp')
        assert os.path.exists(f), (p['id'], f)
for c in CATS:
    assert os.path.exists(os.path.join(ROOT, 'public') + img(c[4]) + '.webp'), c[0]
cats = [{'id': c[0], 'name': c[1], 'intro': c[2], 'cols': [{'key': k, 'label': COLS[k]} for k in c[3]], 'img': img(c[4]), 'count': sum(1 for p in P if p['cat'] == c[0])} for c in CATS]
SHARED = {'dth-faces': {'title': L('Ayna profilleri', 'Face designs', 'Профили торца'), 'pairs': FACE_TXT},
          'dth-inserts': {'title': L('Buton (insört) tipleri', 'Insert types', 'Типы штырей'), 'pairs': INS_TXT}}
# gallery links follow the final product pages: a figure links to every product that shows it
for f in FIGURES:
    f['products'] = [p['id'] for p in P if f['img'] in p['imgs']]
for f in FIGURES:
    assert os.path.exists(os.path.join(ROOT, 'public') + f['img'] + ('' if f['img'].endswith('.webp') else '.webp')), f['img']
    assert all(r in ids for r in f['products']), f
    assert f['topic'] in {c[0] for c in CATS} | {'tech', 'company', 'stock'}, f
out = typo({'cats': cats, 'shared': SHARED, 'products': P, 'figures': FIGURES})
json.dump(out, open(os.environ.get('CATALOG_OUT') or os.path.join(ROOT, 'public', 'data', 'catalog.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
print('products', len(P), 'missing', MISSING)
