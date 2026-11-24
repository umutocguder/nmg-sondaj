/**
 * Created by 11Hopem
 * Copyright (c) 2026 11Hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

// Turkish copy lives in index.html and is the default. The `tr` table only holds strings
// produced at runtime; `en` and `ru` cover the full page. Language comes from ?lang= only.

export const SUPPORTED_LANGUAGES = ['tr', 'en', 'ru'];

const DICTIONARY = {
  tr: {
    'mode.toDark': 'Koyu moda geç',
    'mode.toLight': 'Açık moda geç',
    'unit.mph': 'm/saat',
    'unit.hours': 'Saat',
    'unit.mm': 'mm',
    'unit.bar': 'bar',
    'unit.m': 'm',
    'calc.series': 'Serisi',
    'calc.seriesUpper': 'SERİSİ',
    'flush.OPTIMAL': 'OPTİMAL',
    'flush.ADEQUATE': 'YETERLİ',
    'card.shank': 'Şaft / Diş Standardı:',
    'card.hole': 'Önerilen Delgi Çapı:',
    'card.pressure': 'Çalışma Basıncı:',
    'card.air': 'Hava Tüketimi:',
    'card.weight': 'Net Ağırlık:',
    'card.topSub': 'Bağlantı Pini (Top Sub):',
    'card.quote': 'Teklif Al',
    'card.empty': 'Arama kriterinize uygun ekipman bulunamadı. Filtreleri değiştirip tekrar deneyin.',
    'media.view': 'Kaydı İncele',
    'media.empty': 'Bu kategoride henüz yayınlanmış kayıt yok.',
    'rfq.prefill': 'İlgilenilen ürün: {name}. Teknik detay ve fiyat teklifi talep ediyorum.',
    'rfq.captchaFailed': 'Güvenlik doğrulaması başarısız oldu. Lütfen tekrar deneyin.',
    'err.Too many failed verification attempts. Please wait.': 'Çok fazla hatalı deneme yapıldı. Lütfen biraz bekleyin.',
    'err.CAPTCHA challenge expired or invalid.': 'Doğrulama sorusunun süresi doldu ya da geçersiz.',
    'err.Incorrect CAPTCHA answer.': 'Doğrulama cevabı hatalı.',
    'err.Automated bot submission rejected.': 'Otomatik gönderim reddedildi.',
    'err.Full name must be at least 3 characters.': 'Ad soyad en az 3 karakter olmalı.',
    'err.Valid email address is required.': 'Geçerli bir e-posta adresi girin.',
    'err.Valid phone number is required (min 10 digits).': 'Geçerli bir telefon numarası girin (en az 10 hane).',
    'err.KVKK data processing consent is required.': 'KVKK aydınlatma metnini onaylamanız gerekiyor.'
  },

  en: {
    'meta.title': 'NMG Sondaj — Drilling Equipment, Rock Drilling & DTH Technology',
    'meta.description': 'NMG Sondaj — manufacturing and exporting rock drilling and tunnelling tools, water well drill pipe, well development systems and DTH hammers & bits since 1995.',
    'nav.skip': 'Skip to content',
    'top.aria': 'Quick contact details',
    'top.location': 'ANKARA · SINCE 1995',
    'top.callCenter': 'Call center',
    'top.switchboard': 'Switchboard',
    'top.social': 'Social media channels',
    'nav.home': 'NMG Sondaj home',
    'brand.sub': 'DTH & ROCK DRILLING',
    'nav.aria': 'Main menu',
    'nav.products': 'Products',
    'nav.simulator': 'Simulator',
    'nav.catalog': 'Catalog',
    'nav.factory': 'Factory',
    'nav.field': 'Field',
    'nav.contact': 'Contact',
    'nav.language': 'Language',
    'nav.quote': 'Get a quote',
    'nav.menu': 'Open or close menu',
    'hero.title': 'Drill.<br />Pierce.<br /><em>Endure.</em>',
    'hero.titleSr': 'NMG Sondaj: rock drilling, DTH hammers and drilling equipment',
    'hero.desc': 'NMG Sondaj builds high-strength equipment for mining, tunnelling, deep water wells and geothermal projects, delivering maximum penetration and zero downtime in the toughest geological formations.',
    'hero.ctaCatalog': 'Equipment catalog',
    'hero.ctaSimulator': 'Drilling simulator',
    'hero.statFounded': 'Founded',
    'hero.statRange': 'DTH size range',
    'hero.statStandard': 'Standard',
    'hero.statMade': 'Made in',
    'hero.statMadeValue': 'Ankara, Türkiye',
    'ticker.1': 'DTH HAMMERS',
    'ticker.2': 'CARBIDE BUTTON BITS',
    'ticker.3': 'SHANK ADAPTERS',
    'cat.title': 'Four core drilling equipment groups',
    'cat.desc': 'Heavy-duty drilling tools made from world-standard alloy steel and designed around what you need on site.',
    'cat.1.title': 'Rock Drilling & Tunnelling Equipment',
    'cat.1.desc': 'High-torque drilling tools for tunnelling (NATM / TBM), dam grouting, ground anchoring and open-pit mining.',
    'cat.1.f1': 'R32, T38, T45 and T51 threaded drill rods',
    'cat.1.f2': 'Heavy-duty shank adapters and coupling sleeves',
    'cat.1.f3': 'Retrac carbide button bits that resist jamming',
    'cat.2.title': 'Water Well Drilling Equipment',
    'cat.2.desc': 'Rotary drill pipe and drill collars for deep hydrogeological wells, irrigation and geothermal exploration.',
    'cat.2.f1': 'API Regular friction-welded drill pipe',
    'cat.2.f2': 'Drill collars and stabilisers',
    'cat.2.f3': 'Tricone roller bits and PDC cutters',
    'cat.3.title': 'Well Development & Discharge',
    'cat.3.desc': 'Reverse-circulation airlift systems to clean formation mud from the borehole wall, develop the well and run aquifer yield tests.',
    'cat.3.f1': 'Dual-line high-flow air discharge manifold',
    'cat.3.f2': 'Bentonite flushing and gravel-packing tools',
    'cat.3.f3': 'Calibrated orifice flow and pressure panel',
    'cat.4.title': 'Down-the-Hole Hammers & Bits',
    'cat.4.desc': 'High- and medium-pressure DTH hammers from 3″ to 12″, with high-penetration button bits for hard granite and quartzite.',
    'cat.4.f1': 'Hammers compatible with DHD, Mission, QL and SD shanks',
    'cat.4.f2': 'Concave, convex and flat-face tungsten carbide button bits',
    'cat.4.f3': 'Vacuum heat treatment for 3× longer fatigue life',
    'calc.title': 'Penetration and air simulator',
    'calc.desc': 'Enter your formation, hole diameter and compressor settings to estimate penetration rate (ROP), required air flow (CFM) and the right DTH hammer instantly.',
    'calc.inputs': 'INPUT PARAMETERS',
    'calc.live': 'LIVE',
    'calc.formation': 'Formation hardness',
    'calc.soft': 'Soft (Chalk, Marl, Clay Shale)',
    'calc.medium': 'Medium (Limestone, Sandstone, Dolomite)',
    'calc.hard': 'Hard (Granite, Andesite, Gneiss)',
    'calc.veryHard': 'Very hard & abrasive (Quartzite, Basalt, Diabase)',
    'calc.diameter': 'Target hole diameter',
    'calc.diameterHint': 'STANDARD: 115 mm (4.5″) · 152 mm (6″) · 203 mm (8″)',
    'calc.pressure': 'Compressor working pressure',
    'calc.depth': 'Target total depth',
    'calc.results': 'CALCULATED VALUES',
    'calc.rop': 'ESTIMATED PENETRATION RATE (ROP)',
    'calc.air': 'MINIMUM COMPRESSOR AIR FLOW',
    'calc.hours': 'Estimated total drilling time',
    'calc.hammer': 'Recommended DTH hammer',
    'calc.bit': 'Recommended bit face',
    'calc.flushing': 'Annular cuttings removal',
    'calc.noteTitle': 'ENGINEERING NOTE',
    'calc.note': 'High annular velocity prevents regrinding at the bottom of the hole and extends carbide button life by around 40%.',
    'catalog.title': 'Technical equipment catalog',
    'catalog.desc': 'Search by model, compare operating parameters and request an engineering quote directly.',
    'catalog.filterAria': 'Equipment category',
    'catalog.all': 'All',
    'catalog.dth': 'DTH Hammers & Bits',
    'catalog.rock': 'Rock Drilling & Tunnelling',
    'catalog.water': 'Water Well Pipe',
    'catalog.discharge': 'Well Discharge',
    'catalog.searchLabel': 'Search the catalog',
    'catalog.searchPlaceholder': 'Search model, shank or size...',
    'factory.title': 'Our integrated plant in İvedik, Ankara',
    'factory.desc': 'CNC machining centres, vacuum heat-treatment furnaces and a metallurgy lab across 6,500 m² of covered space give us full quality control at every stage.',
    'factory.1.title': 'Advanced CNC Line',
    'factory.1.desc': 'Five-axis CNC lathes and mills machine API-standard threads to micron tolerances with a flawless surface finish.',
    'factory.2.title': 'Computer-Controlled Heat Treatment',
    'factory.2.desc': 'Controlled-atmosphere furnaces with staged tempering and induction surface hardening keep cracking and breakage at zero even under heavy impact.',
    'factory.3.title': 'Metallurgy & Torque Test Lab',
    'factory.3.desc': 'Every production lot goes through spectrometry, hardness (HRC) and ultrasonic crack testing and ships with an EN 10204 3.1 certificate.',
    'factory.4.title': 'Global Export & Logistics',
    'factory.4.desc': 'Safe sea and road shipping to 42 countries across Central Asia, the Middle East, the Balkans, Africa and Europe, in wooden export crates with moisture barriers.',
    'media.title': 'Straight from the field',
    'media.desc': 'Follow our workshop production, on-site drilling operations and hammer assembly training on our social channels.',
    'media.igDesc': 'Live drilling footage, site deliveries and Reels from the field.',
    'media.igCta': 'Follow',
    'media.ytTitle': 'YouTube Channel',
    'media.ytDesc': 'DTH hammer assembly, bearing alignment fixes and deep-well drilling training.',
    'media.ytCta': 'Subscribe',
    'media.fbDesc': 'Shipments from our İvedik plant to job sites, trade fair news and company updates.',
    'media.fbCta': 'Like the page',
    'media.filterAria': 'Platform filter',
    'media.all': 'All',
    'rfq.title': 'Request a technical quote (RFQ)',
    'rfq.desc': 'Tell us about your site and drilling requirements; our engineers will prepare technical drawings and a proforma quote within 24 hours.',
    'rfq.step1': 'Send your request',
    'rfq.step2': 'Get your official RFQ code',
    'rfq.step3': 'Proforma quote within 24 h',
    'rfq.name': 'Full name *',
    'rfq.company': 'Company',
    'rfq.email': 'Work email *',
    'rfq.emailPlaceholder': 'name@company.com',
    'rfq.phone': 'Phone / WhatsApp *',
    'rfq.category': 'Product group *',
    'rfq.optDth': 'DTH hammers & button bits',
    'rfq.optRock': 'Rock drilling & tunnelling equipment',
    'rfq.optWater': 'Water well drill pipe & drill collars',
    'rfq.optDischarge': 'Well discharge & airlift systems',
    'rfq.optCustom': 'Custom project / contract manufacturing',
    'rfq.diameter': 'Planned hole diameter (mm)',
    'rfq.notes': 'Project notes, site geology and quantities',
    'rfq.notesPlaceholder': 'Hole depth, formation hardness, delivery time...',
    'rfq.captcha': 'Security check *',
    'rfq.captchaRefresh': 'New question',
    'rfq.captchaPlaceholder': 'Answer',
    'rfq.kvkk': 'I have read the <button type="button" class="link-btn" onclick="openKvkkModal()">KVKK privacy notice</button> and consent to my personal data being processed for this quote.',
    'rfq.submit': 'Send quote request',
    'contact.title': 'Headquarters & factory',
    'contact.desc': 'Visit our plant in the İvedikköy industrial zone in Ankara, or contact us directly for technical questions and urgent spare parts.',
    'contact.address': 'ADDRESS',
    'contact.phone': 'PHONE & SWITCHBOARD',
    'contact.email': 'EMAIL',
    'contact.hours': 'OPENING HOURS',
    'contact.hoursText': 'Monday – Friday: 08:00 – 18:30<br />Saturday: 08:30 – 14:00 (dispatch only)',
    'contact.mapTitle': 'NMG Sondaj factory location',
    'footer.about': 'NMG Sondaj Malzemeleri Sanayi İç ve Dış Ticaret Ltd. Şti. — a trusted partner in drilling equipment, rock drilling tools and DTH hammers since 1995.',
    'footer.equipment': 'Equipment',
    'footer.dth': 'DTH Hammers',
    'footer.bits': 'Carbide Button Bits',
    'footer.rods': 'Water Well Drill Pipe',
    'footer.discharge': 'Well Discharge Systems',
    'footer.corporate': 'Company',
    'footer.about2': 'About us',
    'footer.factory': 'Our plant',
    'footer.media': 'Field & media',
    'footer.kvkk': 'Privacy (KVKK)',
    'footer.contact': 'Contact',
    'footer.social': 'Social media',
    'footer.contactTitle': 'Contact',
    'footer.rights': 'All rights reserved.',
    'modal.close': 'Close',
    'modal.successTitle': 'Your quote request is in',
    'modal.successText': 'It has been forwarded to our engineering team.',
    'modal.codeLabel': 'YOUR OFFICIAL RFQ REFERENCE',
    'modal.followUp': 'Our sales engineer will review the specifications and get back to you with a proforma quote and stock status using the contact details you provided.',
    'modal.ok': 'Got it',
    'modal.closeText': 'Close',
    'kvkk.title': 'KVKK privacy notice',
    'kvkk.p1': 'Under Turkish Personal Data Protection Law No. 6698 (“KVKK”), NMG Sondaj Malzemeleri Sanayi İç ve Dış Ticaret Ltd. Şti. acts as the data controller.',
    'kvkk.p2': 'Personal data you share on this website, such as your name, company, email address and phone number, is processed only to prepare technical quotes, track orders and handle business communication.',
    'kvkk.p3': 'Your data is never shared with third parties and is protected with industry-standard security measures. To exercise your rights under Article 11 of the KVKK, write to <a href="mailto:info@nmgsondaj.com.tr">info@nmgsondaj.com.tr</a>.',
    'mode.toDark': 'Switch to dark mode',
    'mode.toLight': 'Switch to light mode',
    'unit.mph': 'm/h',
    'unit.hours': 'hours',
    'calc.series': 'Series',
    'calc.seriesUpper': 'SERIES',
    'flush.OPTIMAL': 'OPTIMAL',
    'flush.ADEQUATE': 'ADEQUATE',
    'card.shank': 'Shank / thread:',
    'card.hole': 'Recommended hole size:',
    'card.pressure': 'Operating pressure:',
    'card.air': 'Air consumption:',
    'card.weight': 'Net weight:',
    'card.topSub': 'Top sub connection:',
    'card.quote': 'Get a quote',
    'card.empty': 'No equipment matches your search. Try changing the filters.',
    'media.view': 'View post',
    'media.empty': 'Nothing has been posted in this category yet.',
    'rfq.prefill': 'Product of interest: {name}. Please send technical details and a price quote.',
    'rfq.captchaFailed': 'Security check failed. Please try again.',
    'err.KVKK data processing consent is required.': 'Please accept the KVKK privacy notice to continue.'
  },

  ru: {
    'meta.title': 'NMG Sondaj — буровое оборудование, бурение горных пород и DTH-технологии',
    'meta.description': 'NMG Sondaj — с 1995 года производство и экспорт оборудования для бурения горных пород и тоннелей, бурильных труб для водяных скважин, систем освоения скважин, пневмоударников и коронок DTH.',
    'nav.skip': 'Перейти к содержанию',
    'top.aria': 'Контакты',
    'top.location': 'АНКАРА · С 1995 ГОДА',
    'top.callCenter': 'Колл-центр',
    'top.switchboard': 'Коммутатор',
    'top.social': 'Социальные сети',
    'nav.home': 'Главная NMG Sondaj',
    'brand.sub': 'DTH И БУРЕНИЕ ПОРОД',
    'nav.aria': 'Главное меню',
    'nav.products': 'Продукция',
    'nav.simulator': 'Симулятор',
    'nav.catalog': 'Каталог',
    'nav.factory': 'Завод',
    'nav.field': 'Объекты',
    'nav.contact': 'Контакты',
    'nav.language': 'Язык',
    'nav.quote': 'Запросить цену',
    'nav.menu': 'Открыть или закрыть меню',
    'hero.title': 'Бурим.<br />Крушим.<br /><em>Вперёд.</em>',
    'hero.titleSr': 'NMG Sondaj: бурение горных пород, пневмоударники DTH и буровое оборудование',
    'hero.desc': 'NMG Sondaj производит высокопрочное оборудование для горнодобычи, проходки тоннелей, глубоких водяных скважин и геотермальных проектов — максимальная скорость проходки и никаких простоев в самых сложных породах.',
    'hero.ctaCatalog': 'Каталог оборудования',
    'hero.ctaSimulator': 'Симулятор бурения',
    'hero.statFounded': 'Основана',
    'hero.statRange': 'Диапазон DTH',
    'hero.statStandard': 'Стандарт',
    'hero.statMade': 'Производство',
    'hero.statMadeValue': 'Анкара, Турция',
    'ticker.1': 'ПНЕВМОУДАРНИКИ DTH',
    'ticker.2': 'ТВЕРДОСПЛАВНЫЕ КОРОНКИ',
    'ticker.3': 'ХВОСТОВИКИ',
    'cat.title': 'Четыре основные группы бурового оборудования',
    'cat.desc': 'Буровой инструмент для тяжёлых условий из легированной стали мирового стандарта, созданный под задачи вашего объекта.',
    'cat.1.title': 'Оборудование для бурения пород и тоннелей',
    'cat.1.desc': 'Буровой инструмент с высокой передачей крутящего момента для проходки тоннелей (NATM / TBM), цементации плотин, анкерного крепления и открытых горных работ.',
    'cat.1.f1': 'Буровые штанги с резьбой R32, T38, T45 и T51',
    'cat.1.f2': 'Хвостовики и соединительные муфты для тяжёлых условий',
    'cat.1.f3': 'Коронки Retrac с твердосплавными штырями против заклинивания',
    'cat.2.title': 'Оборудование для водяных скважин',
    'cat.2.desc': 'Бурильные трубы и утяжелённые бурильные трубы для глубоких гидрогеологических скважин, орошения и геотермальной разведки.',
    'cat.2.f1': 'Бурильные трубы API Regular, сварка трением',
    'cat.2.f2': 'Утяжелённые бурильные трубы и стабилизаторы',
    'cat.2.f3': 'Трёхшарошечные долота и PDC-резцы',
    'cat.3.title': 'Освоение и откачка скважин',
    'cat.3.desc': 'Эрлифтные системы обратной циркуляции для очистки стенок скважины от бурового шлама, освоения скважины и опытных откачек.',
    'cat.3.f1': 'Двухлинейный воздушный коллектор высокой производительности',
    'cat.3.f2': 'Оснастка для промывки бентонита и гравийной обсыпки',
    'cat.3.f3': 'Калиброванная панель измерения дебита и давления',
    'cat.4.title': 'Погружные пневмоударники и коронки',
    'cat.4.desc': 'Пневмоударники DTH высокого и среднего давления от 3″ до 12″ и штыревые коронки для крепких гранитов и кварцитов.',
    'cat.4.f1': 'Пневмоударники под хвостовики DHD, Mission, QL и SD',
    'cat.4.f2': 'Коронки с вогнутым, выпуклым и плоским торцом',
    'cat.4.f3': 'Вакуумная термообработка — в 3 раза выше усталостная прочность',
    'calc.title': 'Симулятор проходки и расхода воздуха',
    'calc.desc': 'Укажите породу, диаметр скважины и параметры компрессора — и сразу получите скорость проходки (ROP), расход воздуха (CFM) и подходящий пневмоударник DTH.',
    'calc.inputs': 'ИСХОДНЫЕ ДАННЫЕ',
    'calc.live': 'ОНЛАЙН',
    'calc.formation': 'Крепость породы',
    'calc.soft': 'Мягкая (мел, мергель, глинистый сланец)',
    'calc.medium': 'Средняя (известняк, песчаник, доломит)',
    'calc.hard': 'Крепкая (гранит, андезит, гнейс)',
    'calc.veryHard': 'Очень крепкая и абразивная (кварцит, базальт, диабаз)',
    'calc.diameter': 'Диаметр скважины',
    'calc.diameterHint': 'СТАНДАРТ: 115 мм (4.5″) · 152 мм (6″) · 203 мм (8″)',
    'calc.pressure': 'Рабочее давление компрессора',
    'calc.depth': 'Проектная глубина',
    'calc.results': 'РАСЧЁТНЫЕ ЗНАЧЕНИЯ',
    'calc.rop': 'ОЖИДАЕМАЯ СКОРОСТЬ ПРОХОДКИ (ROP)',
    'calc.air': 'МИНИМАЛЬНЫЙ РАСХОД ВОЗДУХА',
    'calc.hours': 'Ориентировочное время бурения',
    'calc.hammer': 'Рекомендуемый пневмоударник',
    'calc.bit': 'Рекомендуемый торец коронки',
    'calc.flushing': 'Вынос шлама из затрубья',
    'calc.noteTitle': 'ИНЖЕНЕРНОЕ ПРИМЕЧАНИЕ',
    'calc.note': 'Высокая скорость выноса шлама исключает повторное измельчение на забое и продлевает ресурс твердосплавных штырей в среднем на 40%.',
    'catalog.title': 'Технический каталог оборудования',
    'catalog.desc': 'Найдите нужную модель, сравните рабочие параметры и сразу запросите инженерное предложение.',
    'catalog.filterAria': 'Категория оборудования',
    'catalog.all': 'Все',
    'catalog.dth': 'Пневмоударники и коронки',
    'catalog.rock': 'Бурение пород и тоннели',
    'catalog.water': 'Трубы для водяных скважин',
    'catalog.discharge': 'Откачка скважин',
    'catalog.searchLabel': 'Поиск по каталогу',
    'catalog.searchPlaceholder': 'Модель, хвостовик или диаметр...',
    'factory.title': 'Наш завод полного цикла в Ивидике, Анкара',
    'factory.desc': 'Обрабатывающие центры с ЧПУ, вакуумные печи термообработки и металлургическая лаборатория на 6 500 м² крытой площади обеспечивают контроль качества на каждом этапе.',
    'factory.1.title': 'Парк станков с ЧПУ',
    'factory.1.desc': 'Пятиосевые токарные и фрезерные станки с ЧПУ нарезают резьбу по стандарту API с микронной точностью и безупречной чистотой поверхности.',
    'factory.2.title': 'Термообработка под компьютерным контролем',
    'factory.2.desc': 'Ступенчатый отпуск в печах с контролируемой атмосферой и индукционная поверхностная закалка исключают трещины и поломки даже при сильных ударных нагрузках.',
    'factory.3.title': 'Металлургическая лаборатория и испытания на кручение',
    'factory.3.desc': 'Каждая партия проходит спектральный анализ, контроль твёрдости (HRC) и ультразвуковую дефектоскопию и поставляется с сертификатом EN 10204 3.1.',
    'factory.4.title': 'Экспорт и логистика',
    'factory.4.desc': 'Надёжная морская и автомобильная доставка в 42 страны Центральной Азии, Ближнего Востока, Балкан, Африки и Европы в деревянных экспортных ящиках с влагозащитой.',
    'media.title': 'Прямо с объектов',
    'media.desc': 'Следите за производством в цеху, буровыми работами на объектах и обучением по сборке пневмоударников в наших социальных сетях.',
    'media.igDesc': 'Видео бурения в реальном времени, поставки на объекты и Reels с площадок.',
    'media.igCta': 'Подписаться',
    'media.ytTitle': 'Канал на YouTube',
    'media.ytDesc': 'Сборка пневмоударников DTH, устранение ошибок установки подшипников и обучение бурению глубоких скважин.',
    'media.ytCta': 'Подписаться',
    'media.fbDesc': 'Отгрузки с нашего завода в Ивидике на объекты, новости выставок и компании.',
    'media.fbCta': 'Перейти на страницу',
    'media.filterAria': 'Фильтр по платформе',
    'media.all': 'Все',
    'rfq.title': 'Запрос технического предложения (RFQ)',
    'rfq.desc': 'Опишите объект и требования к бурению — наши инженеры подготовят технические чертежи и проформу в течение 24 часов.',
    'rfq.step1': 'Отправьте запрос',
    'rfq.step2': 'Получите официальный код RFQ',
    'rfq.step3': 'Проформа в течение 24 часов',
    'rfq.name': 'Имя и фамилия *',
    'rfq.company': 'Компания',
    'rfq.email': 'Рабочий e-mail *',
    'rfq.emailPlaceholder': 'name@company.ru',
    'rfq.phone': 'Телефон / WhatsApp *',
    'rfq.category': 'Группа продукции *',
    'rfq.optDth': 'Пневмоударники DTH и штыревые коронки',
    'rfq.optRock': 'Оборудование для бурения пород и тоннелей',
    'rfq.optWater': 'Бурильные и утяжелённые трубы для водяных скважин',
    'rfq.optDischarge': 'Откачка скважин и эрлифтные системы',
    'rfq.optCustom': 'Индивидуальный проект / контрактное производство',
    'rfq.diameter': 'Планируемый диаметр скважины (мм)',
    'rfq.notes': 'Описание проекта, геология и количество',
    'rfq.notesPlaceholder': 'Глубина скважины, крепость породы, сроки поставки...',
    'rfq.captcha': 'Проверка безопасности *',
    'rfq.captchaRefresh': 'Новый вопрос',
    'rfq.captchaPlaceholder': 'Ответ',
    'rfq.kvkk': 'Я ознакомился с <button type="button" class="link-btn" onclick="openKvkkModal()">уведомлением KVKK о конфиденциальности</button> и согласен на обработку моих персональных данных для подготовки предложения.',
    'rfq.submit': 'Отправить запрос',
    'contact.title': 'Главный офис и завод',
    'contact.desc': 'Приезжайте на наш завод в промышленной зоне Ивидиккёй в Анкаре или свяжитесь с нами напрямую по техническим вопросам и срочным запчастям.',
    'contact.address': 'АДРЕС',
    'contact.phone': 'ТЕЛЕФОН И КОММУТАТОР',
    'contact.email': 'E-MAIL',
    'contact.hours': 'ЧАСЫ РАБОТЫ',
    'contact.hoursText': 'Понедельник – пятница: 08:00 – 18:30<br />Суббота: 08:30 – 14:00 (только отгрузка)',
    'contact.mapTitle': 'Расположение завода NMG Sondaj',
    'footer.about': 'NMG Sondaj Malzemeleri Sanayi İç ve Dış Ticaret Ltd. Şti. — надёжный партнёр в буровом оборудовании, инструменте для бурения пород и пневмоударниках DTH с 1995 года.',
    'footer.equipment': 'Оборудование',
    'footer.dth': 'Пневмоударники DTH',
    'footer.bits': 'Твердосплавные коронки',
    'footer.rods': 'Трубы для водяных скважин',
    'footer.discharge': 'Системы откачки',
    'footer.corporate': 'Компания',
    'footer.about2': 'О нас',
    'footer.factory': 'Наш завод',
    'footer.media': 'Объекты и медиа',
    'footer.kvkk': 'Конфиденциальность (KVKK)',
    'footer.contact': 'Контакты',
    'footer.social': 'Соцсети',
    'footer.contactTitle': 'Контакты',
    'footer.rights': 'Все права защищены.',
    'modal.close': 'Закрыть',
    'modal.successTitle': 'Запрос получен',
    'modal.successText': 'Он передан нашему инженерному отделу.',
    'modal.codeLabel': 'ВАШ ОФИЦИАЛЬНЫЙ НОМЕР RFQ',
    'modal.followUp': 'Наш менеджер изучит технические требования и свяжется с вами по указанным контактам, чтобы направить проформу и информацию о наличии.',
    'modal.ok': 'Понятно',
    'modal.closeText': 'Закрыть',
    'kvkk.title': 'Уведомление KVKK о конфиденциальности',
    'kvkk.p1': 'В соответствии с Законом Турции № 6698 о защите персональных данных («KVKK») оператором данных является NMG Sondaj Malzemeleri Sanayi İç ve Dış Ticaret Ltd. Şti.',
    'kvkk.p2': 'Персональные данные, которые вы указываете на сайте (имя, компания, e-mail, телефон), обрабатываются только для подготовки технических предложений, сопровождения заказов и деловой переписки.',
    'kvkk.p3': 'Ваши данные не передаются третьим лицам и защищены отраслевыми мерами безопасности. Для реализации прав по статье 11 KVKK пишите на <a href="mailto:info@nmgsondaj.com.tr">info@nmgsondaj.com.tr</a>.',
    'mode.toDark': 'Включить тёмную тему',
    'mode.toLight': 'Включить светлую тему',
    'unit.mph': 'м/ч',
    'unit.hours': 'ч',
    'unit.mm': 'мм',
    'unit.bar': 'бар',
    'unit.m': 'м',
    'calc.series': 'серия',
    'calc.seriesUpper': 'СЕРИЯ',
    'flush.OPTIMAL': 'ОПТИМАЛЬНО',
    'flush.ADEQUATE': 'ДОСТАТОЧНО',
    'card.shank': 'Хвостовик / резьба:',
    'card.hole': 'Рекомендуемый диаметр:',
    'card.pressure': 'Рабочее давление:',
    'card.air': 'Расход воздуха:',
    'card.weight': 'Масса нетто:',
    'card.topSub': 'Присоединительная резьба:',
    'card.quote': 'Запросить цену',
    'card.empty': 'По вашему запросу ничего не найдено. Измените фильтры.',
    'media.view': 'Смотреть',
    'media.empty': 'В этой категории пока нет публикаций.',
    'rfq.prefill': 'Интересует: {name}. Прошу прислать технические данные и цену.',
    'rfq.captchaFailed': 'Проверка не пройдена. Попробуйте ещё раз.',
    'err.Too many failed verification attempts. Please wait.': 'Слишком много неудачных попыток. Пожалуйста, подождите.',
    'err.CAPTCHA challenge expired or invalid.': 'Срок действия проверки истёк или она недействительна.',
    'err.Incorrect CAPTCHA answer.': 'Неверный ответ на проверку.',
    'err.Automated bot submission rejected.': 'Автоматическая отправка отклонена.',
    'err.Full name must be at least 3 characters.': 'Имя и фамилия должны содержать не менее 3 символов.',
    'err.Valid email address is required.': 'Укажите действительный адрес электронной почты.',
    'err.Valid phone number is required (min 10 digits).': 'Укажите действительный номер телефона (не менее 10 цифр).',
    'err.KVKK data processing consent is required.': 'Необходимо согласие на обработку персональных данных (KVKK).'
  }
};

const ENGINE_TEXT = {
  en: {
    'Düz Ayna (Flat Face) & Balistik Buton': 'Flat face & ballistic buttons',
    'Konveks Ayna (Convex) & Yarı Balistik Buton': 'Convex face & semi-ballistic buttons',
    'Konkav Ayna (Concave) & Küresel Buton': 'Concave face & spherical buttons',
    'Ağır Konkav (Heavy Duty Concave) & Güçlendirilmiş Tungsten Karbür': 'Heavy-duty concave & reinforced tungsten carbide'
  },
  ru: {
    'Düz Ayna (Flat Face) & Balistik Buton': 'Плоский торец и баллистические штыри',
    'Konveks Ayna (Convex) & Yarı Balistik Buton': 'Выпуклый торец и полубаллистические штыри',
    'Konkav Ayna (Concave) & Küresel Buton': 'Вогнутый торец и сферические штыри',
    'Ağır Konkav (Heavy Duty Concave) & Güçlendirilmiş Tungsten Karbür': 'Усиленный вогнутый торец и упрочнённый карбид вольфрама'
  }
};

const CATALOG_TEXT = {
  en: {
    'nmg-dth-400': { modelName: 'NMG-DTH 400 Series Heavy-Duty Hammer', highlight: 'Industry-leading penetration in quartzite and andesite formations' },
    'nmg-dth-600': { modelName: 'NMG-DTH 600 Valveless High-Pressure Hammer', highlight: 'Steady, uninterrupted impact in deep water wells and blast-hole drilling' },
    'nmg-dth-35-dhd': { modelName: 'NMG-DTH 3.5" Foot-Valve Hammer', highlight: 'Length 928 mm, recommended rotation 30–60 rpm, working pressure 10–17 bar' },
    'nmg-dth-35-nd35a': { modelName: 'NMG-DTH 3.5" Hammer', highlight: 'Length 886 mm, recommended rotation 30–50 rpm, working pressure 10–17 bar' },
    'nmg-dth-40-dhd340a': { modelName: 'NMG-DTH 4" Hammer', highlight: 'Length 986 mm, recommended rotation 30–60 rpm, working pressure 10–22 bar' },
    'nmg-dth-50-dhd350a': { modelName: 'NMG-DTH 5" (2 3/8" thread) Hammer', highlight: 'Length 1122 mm, recommended rotation 30–60 rpm, working pressure 10–25 bar' },
    'nmg-dth-50-nd55s': { modelName: 'NMG-DTH 5" (3 1/2" thread) Hammer', highlight: 'Length 1119 mm, recommended rotation 30–60 rpm, working pressure 10–25 bar' },
    'nmg-dth-60-dhd360a': { modelName: 'NMG-DTH 6" (6 1/2" class) Hammer', highlight: 'Length 1210 mm, recommended rotation 30–60 rpm, working pressure 12–25 bar' },
    'nmg-dth-70-nd75a': { modelName: 'NMG-DTH 7" Hammer', highlight: 'Length 1225 mm, recommended rotation 30–60 rpm, working pressure 15–28 bar' },
    'nmg-dth-80-dhd380a': { modelName: 'NMG-DTH 8" Hammer', highlight: 'Length 1354 mm, recommended rotation 30–60 rpm, working pressure 15–33 bar' },
    'nmg-dth-100-numa100a': { modelName: 'NMG-DTH 10" Hammer', highlight: 'Length 1475 mm, recommended rotation 25–50 rpm, working pressure 15–33 bar' },
    'nmg-bit-concave-165': { modelName: 'NMG-Bit 165 mm Concave Carbide Button Bit', highlight: 'Concave face keeps the hole straight in fractured formations' },
    'nmg-rod-t51-speed': { modelName: 'NMG-SpeedRod T51 MF Tunnelling Rod', highlight: 'Patented thread geometry that minimises torque loss on high-frequency hydraulic drifters' },
    'nmg-drillpipe-89': { modelName: 'NMG-Pipe 89 mm Friction-Welded Drill Pipe', highlight: 'Vacuum induction-hardened thread body for zero downhole breakage risk' },
    'nmg-airlift-discharge-200': { modelName: 'NMG-AirLift 200 Reverse-Circulation Discharge Head', highlight: 'Venturi air nozzle that clears 100% of silt, sand and drilling mud' }
  },
  ru: {
    'nmg-dth-400': { modelName: 'NMG-DTH 400 — пневмоударник для тяжёлых условий', highlight: 'Лучшая в отрасли скорость проходки в кварцитах и андезитах' },
    'nmg-dth-600': { modelName: 'NMG-DTH 600 — бесклапанный пневмоударник высокого давления', highlight: 'Стабильный ударный режим в глубоких водяных скважинах и при бурении взрывных скважин' },
    'nmg-dth-35-dhd': { modelName: 'NMG-DTH 3.5" с донным клапаном — пневмоударник', highlight: 'Длина 928 мм, рекомендуемая скорость вращения 30–60 об/мин, рабочее давление 10–17 бар' },
    'nmg-dth-35-nd35a': { modelName: 'NMG-DTH 3.5" — пневмоударник', highlight: 'Длина 886 мм, рекомендуемая скорость вращения 30–50 об/мин, рабочее давление 10–17 бар' },
    'nmg-dth-40-dhd340a': { modelName: 'NMG-DTH 4" — пневмоударник', highlight: 'Длина 986 мм, рекомендуемая скорость вращения 30–60 об/мин, рабочее давление 10–22 бар' },
    'nmg-dth-50-dhd350a': { modelName: 'NMG-DTH 5" (резьба 2 3/8") — пневмоударник', highlight: 'Длина 1122 мм, рекомендуемая скорость вращения 30–60 об/мин, рабочее давление 10–25 бар' },
    'nmg-dth-50-nd55s': { modelName: 'NMG-DTH 5" (резьба 3 1/2") — пневмоударник', highlight: 'Длина 1119 мм, рекомендуемая скорость вращения 30–60 об/мин, рабочее давление 10–25 бар' },
    'nmg-dth-60-dhd360a': { modelName: 'NMG-DTH 6" (класс 6 1/2") — пневмоударник', highlight: 'Длина 1210 мм, рекомендуемая скорость вращения 30–60 об/мин, рабочее давление 12–25 бар' },
    'nmg-dth-70-nd75a': { modelName: 'NMG-DTH 7" — пневмоударник', highlight: 'Длина 1225 мм, рекомендуемая скорость вращения 30–60 об/мин, рабочее давление 15–28 бар' },
    'nmg-dth-80-dhd380a': { modelName: 'NMG-DTH 8" — пневмоударник', highlight: 'Длина 1354 мм, рекомендуемая скорость вращения 30–60 об/мин, рабочее давление 15–33 бар' },
    'nmg-dth-100-numa100a': { modelName: 'NMG-DTH 10" — пневмоударник', highlight: 'Длина 1475 мм, рекомендуемая скорость вращения 25–50 об/мин, рабочее давление 15–33 бар' },
    'nmg-bit-concave-165': { modelName: 'NMG-Bit 165 мм — коронка с вогнутым торцом', highlight: 'Вогнутый торец сохраняет прямолинейность скважины в трещиноватых породах' },
    'nmg-rod-t51-speed': { modelName: 'NMG-SpeedRod T51 MF — тоннельная штанга', highlight: 'Запатентованная геометрия резьбы минимизирует потери момента на высокочастотных гидроперфораторах' },
    'nmg-drillpipe-89': { modelName: 'NMG-Pipe 89 мм — бурильная труба, сварка трением', highlight: 'Резьба с вакуумной индукционной закалкой — нулевой риск обрыва в скважине' },
    'nmg-airlift-discharge-200': { modelName: 'NMG-AirLift 200 — эрлифтная головка обратной циркуляции', highlight: 'Сопло Вентури полностью удаляет ил, песок и буровой раствор' }
  }
};

const MEDIA_TEXT = {
  en: {
    'media-yt-01': { badgeText: 'YOUTUBE • TECHNICAL TRAINING', title: 'Bearing Alignment and DTH Hammer Assembly Mistakes', description: 'The most common bearing alignment mistakes on drilling sites, how to prevent overheating and the assembly principles that extend hammer life.', tag: 'TRAINING & ASSEMBLY', stats: 'Technical guide' },
    'media-ig-01': { badgeText: 'INSTAGRAM • FIELD OPERATION', title: 'DTH Drilling Test in Hard Granite and Andesite', description: 'Live penetration rate (ROP) measurement on an Ankara site with 16 bar high-pressure air and a 6-inch carbide button bit.', tag: 'SITE TEST', stats: 'Live field footage' },
    'media-yt-02': { badgeText: 'YOUTUBE • ENGINEERING', title: 'Balancing Compressor Pressure (bar) and Air Flow (CFM)', description: 'How to calculate the air flow a DTH hammer needs at depth and balance it against hole-cleaning velocity.', tag: 'CALCULATION & OPTIMISATION', stats: 'Engineering guide' },
    'media-ig-02': { badgeText: 'INSTAGRAM • MANUFACTURING', title: 'API Spec 7-1 Friction-Welded Water Well Drill Pipe', description: 'Machining heavy-duty friction-welded drill pipe with maximised torque strength at our İvedikköy plant.', tag: 'MANUFACTURING & QUALITY', stats: 'Plant tour' },
    'media-fb-01': { badgeText: 'FACEBOOK • PROJECT SHIPMENT', title: 'T51 Tooling Shipped for a Dam Grouting Project', description: 'Top-hammer T51 drill rods and retrac bits prepared for dam-body grouting holes in Eastern Anatolia, on their way to site.', tag: 'EXPORT & SHIPPING', stats: 'Industrial shipment' },
    'media-ig-03': { badgeText: 'INSTAGRAM • SITE SUPPORT', title: 'Airlift Well Discharge and Gravel Packing', description: 'Air-lifting water from a deep well, clearing fine sand and packing quartz gravel around the screen.', tag: 'WELL CLEANING', stats: 'From the field' }
  },
  ru: {
    'media-yt-01': { badgeText: 'YOUTUBE • ТЕХНИЧЕСКОЕ ОБУЧЕНИЕ', title: 'Ошибки установки подшипников и сборки пневмоударника DTH', description: 'Самые частые ошибки установки подшипников на буровых, защита от перегрева и принципы сборки, продлевающие ресурс пневмоударника.', tag: 'ОБУЧЕНИЕ И СБОРКА', stats: 'Техническое руководство' },
    'media-ig-01': { badgeText: 'INSTAGRAM • РАБОТА НА ОБЪЕКТЕ', title: 'Испытание DTH-бурения в крепком граните и андезите', description: 'Замер скорости проходки (ROP) на объекте в Анкаре при давлении воздуха 16 бар и 6-дюймовой твердосплавной коронке.', tag: 'ИСПЫТАНИЕ НА ОБЪЕКТЕ', stats: 'Съёмка с объекта' },
    'media-yt-02': { badgeText: 'YOUTUBE • ИНЖЕНЕРИЯ', title: 'Баланс давления компрессора (бар) и расхода воздуха (CFM)', description: 'Как рассчитать расход воздуха для пневмоударника на заданной глубине и сбалансировать его со скоростью очистки скважины.', tag: 'РАСЧЁТ И ОПТИМИЗАЦИЯ', stats: 'Инженерное руководство' },
    'media-ig-02': { badgeText: 'INSTAGRAM • ПРОИЗВОДСТВО', title: 'Бурильные трубы API Spec 7-1 со сваркой трением', description: 'Механическая обработка тяжёлых бурильных труб со сваркой трением и максимальной прочностью на кручение на нашем заводе в Ивидиккёй.', tag: 'ПРОИЗВОДСТВО И КАЧЕСТВО', stats: 'Экскурсия по заводу' },
    'media-fb-01': { badgeText: 'FACEBOOK • ОТГРУЗКА', title: 'Отгрузка инструмента T51 для цементации плотины', description: 'Штанги T51 для перфораторов и коронки retrac для цементационных скважин плотины в Восточной Анатолии отправлены на объект.', tag: 'ЭКСПОРТ И ДОСТАВКА', stats: 'Промышленная отгрузка' },
    'media-ig-03': { badgeText: 'INSTAGRAM • ПОДДЕРЖКА НА ОБЪЕКТЕ', title: 'Эрлифтная откачка и гравийная обсыпка скважины', description: 'Откачка воды сжатым воздухом из глубокой скважины, удаление мелкого песка и обсыпка фильтра кварцевым гравием.', tag: 'ОЧИСТКА СКВАЖИНЫ', stats: 'С объекта' }
  }
};

/**
 * Returns the active language code taken from the ?lang= query parameter.
 * @returns {'tr'|'en'|'ru'}
 */
export function getLanguage() {
  const requested = new URLSearchParams(window.location.search).get('lang');
  return SUPPORTED_LANGUAGES.includes(requested) ? requested : 'tr';
}

/**
 * Looks up a UI string for the active language, falling back to Turkish, then to the key.
 * @param {string} key
 * @param {Record<string, string>} [vars]
 * @returns {string}
 */
export function t(key, vars = {}) {
  const lang = getLanguage();
  const template = DICTIONARY[lang]?.[key] ?? DICTIONARY.tr[key] ?? key;
  return template.replace(/\{(\w+)\}/g, (match, name) => (name in vars ? vars[name] : match));
}

/**
 * Translates a raw string produced by the drilling engine (bit geometry, validation errors).
 * @param {string} text
 * @returns {string}
 */
export function translateEngineText(text) {
  if (!text) return text;
  const lang = getLanguage();
  const engineMatch = ENGINE_TEXT[lang]?.[text];
  if (engineMatch) return engineMatch;
  const errorKey = `err.${text}`;
  return DICTIONARY[lang]?.[errorKey] ?? DICTIONARY.tr[errorKey] ?? text;
}

/**
 * Returns a catalog item with its display fields translated.
 * @param {object} item
 */
export function localizeCatalogItem(item) {
  const overlay = CATALOG_TEXT[getLanguage()]?.[item.id];
  return overlay ? { ...item, ...overlay } : item;
}

/**
 * Returns a media feed item with its display fields translated.
 * @param {object} item
 */
export function localizeMediaItem(item) {
  const overlay = MEDIA_TEXT[getLanguage()]?.[item.id];
  return overlay ? { ...item, ...overlay } : item;
}

/**
 * Applies the active language to every element tagged with data-i18n, data-i18n-html or data-i18n-attr.
 * Only strings from this module are inserted as HTML.
 */
export function applyStaticTranslations() {
  const lang = getLanguage();
  const root = document.documentElement;
  root.setAttribute('lang', lang);

  if (lang !== 'tr') {
    const table = DICTIONARY[lang];

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const value = table[el.dataset.i18n];
      if (value !== undefined) el.textContent = value;
    });

    document.querySelectorAll('[data-i18n-html]').forEach((el) => {
      const value = table[el.dataset.i18nHtml];
      if (value !== undefined) el.innerHTML = value;
    });

    document.querySelectorAll('[data-i18n-attr]').forEach((el) => {
      el.dataset.i18nAttr.split(',').forEach((pair) => {
        const [attr, key] = pair.split('=').map((part) => part.trim());
        const value = table[key];
        if (attr && value !== undefined) el.setAttribute(attr, value);
      });
    });
  }

  root.classList.remove('i18n-pending');
}
