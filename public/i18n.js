/**
 * Created by 11Hopem
 * Copyright (c) 2026 11Hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

// Turkish copy lives in index.html and is the default. The `tr` table only holds strings
// produced at runtime; `en` covers the full page. Language comes from ?lang= only.

export const SUPPORTED_LANGUAGES = ['tr', 'en'];

const DICTIONARY = {
  tr: {
    'mode.toDark': 'Koyu moda geç',
    'mode.toLight': 'Açık moda geç',
    'unit.mph': 'm/saat',
    'unit.hours': 'Saat',
    'calc.series': 'Serisi',
    'calc.seriesUpper': 'SERİSİ',
    'flush.OPTIMAL': 'OPTİMAL',
    'flush.ADEQUATE': 'YETERLİ',
    'card.shank': 'Şaft / Diş Standardı:',
    'card.hole': 'Önerilen Delgi Çapı:',
    'card.pressure': 'Çalışma Basıncı:',
    'card.air': 'Hava Tüketimi:',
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
    'err.KVKK data processing consent is required.': 'KVKK aydınlatma metnini onaylamanız gerekiyor.',
    'err.Turnstile verification failed.': 'İnsan doğrulaması başarısız oldu. Lütfen tekrar deneyin.',
    'err.Human verification required.': 'Lütfen insan doğrulama adımını tamamlayın.',
    'err.Too many quote requests from your connection. Please wait before trying again.': 'Bağlantınızdan çok fazla talep geldi. Lütfen biraz bekleyip tekrar deneyin.',
    'err.RFQ storage is not configured.': 'Teklif servisi şu an kullanılamıyor. Lütfen bizi arayın ya da e-posta gönderin.',
    'err.RFQ security is not configured.': 'Teklif servisi şu an kullanılamıyor. Lütfen bizi arayın ya da e-posta gönderin.',
    'err.Human verification is temporarily unavailable.': 'İnsan doğrulaması şu an yapılamıyor. Lütfen biraz sonra tekrar deneyin.',
    'err.Verification is temporarily unavailable.': 'Doğrulama şu an yapılamıyor. Lütfen biraz sonra tekrar deneyin.',
    'err.Request payload is too large.': 'Gönderilen bilgi çok uzun. Lütfen mesajı kısaltın.',
    'err.Invalid JSON payload.': 'Form gönderilemedi. Sayfayı yenileyip tekrar deneyin.'
  },

  en: {
    'meta.title': 'NMG Sondaj — Drilling Equipment, Rock Drilling & DTH Technology',
    'meta.description': 'NMG Sondaj — manufacturing and exporting rock drilling and tunnelling tools, water well drill pipe and DTH hammers & bits since 1995.',
    'nav.skip': 'Skip to content',
    'top.aria': 'Quick contact details',
    'top.location': 'ANKARA · SINCE 1995',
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
    'cat.title': 'Three core drilling equipment groups',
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
    'rfq.optCustom': 'Custom project / contract manufacturing',
    'rfq.diameter': 'Planned hole diameter (mm)',
    'rfq.notes': 'Project notes, site geology and quantities',
    'rfq.notesPlaceholder': 'Hole depth, formation hardness, delivery time...',
    'rfq.captcha': 'Security check *',
    'rfq.captchaRefresh': 'New question',
    'rfq.captchaPlaceholder': 'Answer',
    'rfq.kvkk': 'I have read the <button type="button" class="link-btn" data-kvkk-open>KVKK privacy notice</button> and consent to my personal data being processed for this quote.',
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
    'card.topSub': 'Top sub connection:',
    'card.quote': 'Get a quote',
    'card.empty': 'No equipment matches your search. Try changing the filters.',
    'media.view': 'View post',
    'media.empty': 'Nothing has been posted in this category yet.',
    'rfq.prefill': 'Product of interest: {name}. Please send technical details and a price quote.',
    'rfq.captchaFailed': 'Security check failed. Please try again.',
    'err.Full name must be at least 3 characters.': 'Full name must be at least 3 characters.',
    'err.Valid email address is required.': 'Please enter a valid email address.',
    'err.Valid phone number is required (min 10 digits).': 'Please enter a valid phone number (at least 10 digits).',
    'err.Too many failed verification attempts. Please wait.': 'Too many failed attempts. Please wait a moment.',
    'err.CAPTCHA challenge expired or invalid.': 'The security check expired or is invalid.',
    'err.Incorrect CAPTCHA answer.': 'The security check answer is incorrect.',
    'err.Automated bot submission rejected.': 'Automated submission rejected.',
    'err.Turnstile verification failed.': 'Human verification failed. Please try again.',
    'err.Human verification required.': 'Please complete the human verification step.',
    'err.Too many quote requests from your connection. Please wait before trying again.': 'Too many requests from your connection. Please wait and try again.',
    'err.RFQ storage is not configured.': 'Quote service is temporarily unavailable. Please call or email us.',
    'err.KVKK data processing consent is required.': 'Please accept the KVKK privacy notice to continue.',
    'err.RFQ security is not configured.': 'Quote service is temporarily unavailable. Please call or email us.',
    'err.Human verification is temporarily unavailable.': 'Human verification is unavailable right now. Please try again shortly.',
    'err.Verification is temporarily unavailable.': 'Verification is unavailable right now. Please try again shortly.',
    'err.Request payload is too large.': 'The submitted text is too long. Please shorten your message.',
    'err.Invalid JSON payload.': 'The form could not be sent. Please reload the page and try again.'
  }
};

const ENGINE_TEXT = {
  en: {
    'Düz Ayna (Flat Face) & Balistik Buton': 'Flat face & ballistic buttons',
    'Konveks Ayna (Convex) & Yarı Balistik Buton': 'Convex face & semi-ballistic buttons',
    'Konkav Ayna (Concave) & Küresel Buton': 'Concave face & spherical buttons',
    'Ağır Konkav (Heavy Duty Concave) & Güçlendirilmiş Tungsten Karbür': 'Heavy-duty concave & reinforced tungsten carbide'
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
    'nmg-drillpipe-89': { modelName: 'NMG-Pipe 89 mm Friction-Welded Drill Pipe', highlight: 'Vacuum induction-hardened thread body for zero downhole breakage risk' }
  }
};

const MEDIA_TEXT = {
  en: {
    'media-yt-01': { badgeText: 'YOUTUBE • TECHNICAL TRAINING', title: 'Bearing Alignment and DTH Hammer Assembly Mistakes', description: 'The most common bearing alignment mistakes on drilling sites, how to prevent overheating and the assembly principles that extend hammer life.', tag: 'TRAINING & ASSEMBLY', stats: 'Technical guide' },
    'media-ig-01': { badgeText: 'INSTAGRAM • FIELD OPERATION', title: 'DTH Drilling Test in Hard Granite and Andesite', description: 'Live penetration rate (ROP) measurement on an Ankara site with 16 bar high-pressure air and a 6-inch carbide button bit.', tag: 'SITE TEST', stats: 'Live field footage' },
    'media-yt-02': { badgeText: 'YOUTUBE • ENGINEERING', title: 'Balancing Compressor Pressure (bar) and Air Flow (CFM)', description: 'How to calculate the air flow a DTH hammer needs at depth and balance it against hole-cleaning velocity.', tag: 'CALCULATION & OPTIMISATION', stats: 'Engineering guide' },
    'media-ig-02': { badgeText: 'INSTAGRAM • MANUFACTURING', title: 'API Spec 7-1 Friction-Welded Water Well Drill Pipe', description: 'Machining heavy-duty friction-welded drill pipe with maximised torque strength at our İvedikköy plant.', tag: 'MANUFACTURING & QUALITY', stats: 'Plant tour' },
    'media-fb-01': { badgeText: 'FACEBOOK • PROJECT SHIPMENT', title: 'T51 Tooling Shipped for a Dam Grouting Project', description: 'Top-hammer T51 drill rods and retrac bits prepared for dam-body grouting holes in Eastern Anatolia, on their way to site.', tag: 'EXPORT & SHIPPING', stats: 'Industrial shipment' }
  }
};

/**
 * Returns the active language code taken from the ?lang= query parameter.
 * @returns {'tr'|'en'}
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

/**
 * Updates canonical and reciprocal hreflang links for the active page and language (?lang=en vs TR).
 */
export function syncCanonicalAndHreflang() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const lang = getLanguage();
  const origin = window.location.origin;
  const path = window.location.pathname.startsWith('/urunler') ? '/urunler/' : '/';
  const trUrl = `${origin}${path}`;
  const enUrl = `${origin}${path}?lang=en`;
  const canonicalUrl = lang === 'en' ? enUrl : trUrl;

  let canonicalEl = document.querySelector('link[rel="canonical"]');
  if (canonicalEl) canonicalEl.setAttribute('href', canonicalUrl);

  const ensureAlternate = (hreflang, hrefVal) => {
    let el = document.querySelector(`link[rel="alternate"][hreflang="${hreflang}"]`);
    if (!el && document.head) {
      el = document.createElement('link');
      el.rel = 'alternate';
      el.hreflang = hreflang;
      document.head.appendChild(el);
    }
    if (el) el.setAttribute('href', hrefVal);
  };
  ensureAlternate('tr', trUrl);
  ensureAlternate('en', enUrl);
  ensureAlternate('x-default', trUrl);
}
