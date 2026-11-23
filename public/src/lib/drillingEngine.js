/**
 * Created by 11Hopem
 * Copyright (c) 2026 11Hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

export const COMPANY_PROFILE = {
  name: 'NMG Sondaj Malzemeleri San. ve Tic. Ltd. Şti.',
  brandName: 'NMG Sondaj',
  slogan: 'Endüstriyel Sondaj Ekipmanları, Kaya Delgi & DTH Teknolojileri',
  foundedYear: 1995,
  experienceYears: '30+',
  hqAddress: 'Yuvaköy Mah, İvedikköy, 3703. Sk. No:8, 06370 Yenimahalle / Ankara',
  phoneLandline: '+90 (312) 354 58 24',
  phoneAlt: '+90 (312) 395 69 68',
  callCenter: '444 4 889',
  email: 'info@nmgsondaj.com.tr',
  exportCountriesCount: 42,
  manufacturingAreaSqm: 6500,
  activeProductCount: 140,
  socialLinks: {
    instagram: 'https://www.instagram.com/nmgsondaj/',
    instagramAlt: 'https://www.instagram.com/nmgsondajj/',
    youtube: 'https://www.youtube.com/@nmgsondajankara2888',
    facebook: 'https://www.facebook.com/nmgsondajj/'
  },
  googleMapsEmbedUrl:
    'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3056.198162589987!2d32.742284399999996!3d40.00402100000001!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x14d349914ae9afdb%3A0x9671257715c2fbe8!2sNmg%20Sondaj%20Malzemeleri%20Ltd.%C5%9Eti!5e0!3m2!1str!2str!4v1784535142567!5m2!1str!2str'
};

export const PRODUCT_CATEGORIES = [
  {
    id: 'kaya-delgi-tunel',
    name: 'Kaya Delgi ve Tünel Ekipmanları',
    shortCode: 'ROCK_DRILL',
    icon: 'drill',
    leadSummary:
      'Tünel açma (NATM / TBM), baraj enjeksiyonu, zemin ankrajı ve açık ocak madenciliği için yüksek mukavemetli alaşımlı çelik delgi takımları.',
    features: [
      'Top-Hammer R32, T38, T45 ve T51 diş profilli delgi tijleri',
      'Yüksek tork aktarımlı shank adaptörleri ve coupling manşonları',
      'Kaya çatlaklarında sıkışmayı önleyici Retrac buton bit tasarımları',
      'Sandvik, Epiroc ve Furukawa delgi makineleriyle %100 uyumluluk'
    ]
  },
  {
    id: 'su-sondaj-ekipmanlari',
    name: 'Su Sondaj Ekipmanları',
    shortCode: 'WATER_WELL',
    icon: 'droplet',
    leadSummary:
      'Derin hidrojeolojik su kuyuları, tarımsal sulama ve jeotermal araştırma projeleri için ağır hizmet tipi rotary sondaj ekipmanları.',
    features: [
      'API Spec 7-1 standartlarında sürtünme kaynaklı (friction welded) delgi tijleri',
      'Yüksek torklu ağır baskı tijleri (drill collars) ve dengeleyiciler (stabilizers)',
      '3 konili Tricone rulolu matkaplar (TCI ve frezeli diş seçenekleri)',
      '25 Bar basınca dayanıklı çift contalı yüksek kapasiteli su başlıkları'
    ]
  },
  {
    id: 'kuyu-tahliyesi-ekipmanlari',
    name: 'Kuyu Tahliyesi ve Ekipmanları',
    shortCode: 'WELL_DISCHARGE',
    icon: 'waves',
    leadSummary:
      'Açılan sondaj kuyularında formasyon çamurunun arındırılması, kuyu inkişafı ve akifer debi testleri için ters dolaşımlı airlift tahliye sistemleri.',
    features: [
      'Yüksek debili çift hatlı hava tahliye (airlift discharge) manifoldu',
      'Kuyu cidar çakıllama ve bentonit yıkama aparatları',
      'Manometreli ve kalibre diyaframlı anlık kuyu debi ölçüm istasyonları',
      'Kuyu temizleme pistonları (swabbing mandrels) ve kuyu ağzı flanşları'
    ]
  },
  {
    id: 'kuyu-dibi-tabanca-bit',
    name: 'Kuyu Dibi Tabanca ve Bit Grupları',
    shortCode: 'DTH_HAMMER_BIT',
    icon: 'hammer',
    leadSummary:
      '3 inçten 12 inçe kadar yüksek ve orta basınçlı DTH çekiçler ile en sert kuarsit, granit ve bazalt formasyonlarında aşınmaya dayanıklı karbür butonlu bitler.',
    features: [
      'DHD, Mission, QL ve SD şaft standartlarıyla tam uyumlu valfli ve valfsiz DTH tabancalar',
      'Düşük hava tüketimiyle maksimum darbe frekansı ve yüksek penetrasyon hızı (ROP)',
      'Konkav, konveks ve düz ayna yüzeyli tungsten karbür butonlu matkap uçları',
      'Özel vakumlu ısıl işlem teknolojisi ile 3 kat uzatılmış metalurjik yorulma ömrü'
    ]
  }
];

export const EQUIPMENT_CATALOG = [
  {
    id: 'nmg-dth-400',
    categoryId: 'kuyu-dibi-tabanca-bit',
    modelName: 'NMG-DTH 400 Serisi Ağır Hizmet Tabanca',
    shankType: 'DHD 340 / QL 40',
    sizeInches: '4"',
    recommendedHoleMm: '110 mm – 130 mm',
    operatingPressureBar: '10 – 25 Bar',
    airConsumptionCfm: '350 – 650 CFM',
    weightKg: 38.5,
    topSubThread: '2 3/8" API Reg Pin',
    durabilityScore: 98,
    highlight: 'Kuvarsit ve andezit formasyonlarında sektörün en yüksek penetrasyon oranı'
  },
  {
    id: 'nmg-dth-600',
    categoryId: 'kuyu-dibi-tabanca-bit',
    modelName: 'NMG-DTH 600 Valfsiz Yüksek Basınç Tabanca',
    shankType: 'Mission 60 / QL 60 / SD 6',
    sizeInches: '6"',
    recommendedHoleMm: '152 mm – 178 mm',
    operatingPressureBar: '14 – 28 Bar',
    airConsumptionCfm: '600 – 1100 CFM',
    weightKg: 96.0,
    topSubThread: '3 1/2" API Reg Pin',
    durabilityScore: 99,
    highlight: 'Derin su sondajı ve maden patlatma delgilerinde kesintisiz darbe kararlılığı'
  },
  {
    id: 'nmg-dth-35-dhd',
    categoryId: 'kuyu-dibi-tabanca-bit',
    modelName: 'NMG-DTH 3.5" Ayak Valfli Tabanca',
    shankType: 'DHD 3.5',
    sizeInches: 'Ø82 mm',
    recommendedHoleMm: '90 mm – 110 mm',
    operatingPressureBar: '10 – 17 Bar',
    airConsumptionCfm: '159 – 300 CFM',
    weightKg: 25.0,
    topSubThread: '2 3/8" API Reg Pin',
    highlight: 'Boy 928 mm, önerilen dönüş hızı 30–60 dev/dk, çalışma basıncı 10–17 bar'
  },
  {
    id: 'nmg-dth-35-nd35a',
    categoryId: 'kuyu-dibi-tabanca-bit',
    modelName: 'NMG-DTH 3.5" Tabanca',
    shankType: 'ND 35A',
    sizeInches: 'Ø82 mm',
    recommendedHoleMm: '90 mm – 115 mm',
    operatingPressureBar: '10 – 17 Bar',
    airConsumptionCfm: '141 – 230 CFM',
    weightKg: 24.2,
    topSubThread: '2 3/8" API Reg Pin',
    highlight: 'Boy 886 mm, önerilen dönüş hızı 30–50 dev/dk, çalışma basıncı 10–17 bar'
  },
  {
    id: 'nmg-dth-40-dhd340a',
    categoryId: 'kuyu-dibi-tabanca-bit',
    modelName: 'NMG-DTH 4" Tabanca',
    shankType: 'DHD 340A / ND 45A',
    sizeInches: 'Ø99 mm',
    recommendedHoleMm: '110 mm – 135 mm',
    operatingPressureBar: '10 – 22 Bar',
    airConsumptionCfm: '177 – 318 CFM',
    weightKg: 40.5,
    topSubThread: '2 3/8" API Reg Pin',
    highlight: 'Boy 986 mm, önerilen dönüş hızı 30–60 dev/dk, çalışma basıncı 10–22 bar'
  },
  {
    id: 'nmg-dth-50-dhd350a',
    categoryId: 'kuyu-dibi-tabanca-bit',
    modelName: 'NMG-DTH 5" (2 3/8" Dişli) Tabanca',
    shankType: 'DHD 350A / ND 55A',
    sizeInches: 'Ø126 mm',
    recommendedHoleMm: '136 mm – 155 mm',
    operatingPressureBar: '10 – 25 Bar',
    airConsumptionCfm: '247 – 459 CFM',
    weightKg: 70.0,
    topSubThread: '2 3/8" API Reg Pin',
    highlight: 'Boy 1122 mm, önerilen dönüş hızı 30–60 dev/dk, çalışma basıncı 10–25 bar'
  },
  {
    id: 'nmg-dth-50-nd55s',
    categoryId: 'kuyu-dibi-tabanca-bit',
    modelName: 'NMG-DTH 5" (3 1/2" Dişli) Tabanca',
    shankType: 'ND 55S',
    sizeInches: 'Ø117 mm',
    recommendedHoleMm: '127 mm – 145 mm',
    operatingPressureBar: '10 – 25 Bar',
    airConsumptionCfm: '212 – 424 CFM',
    weightKg: 62.0,
    topSubThread: '3 1/2" API Reg Pin',
    highlight: 'Boy 1119 mm, önerilen dönüş hızı 30–60 dev/dk, çalışma basıncı 10–25 bar'
  },
  {
    id: 'nmg-dth-60-dhd360a',
    categoryId: 'kuyu-dibi-tabanca-bit',
    modelName: 'NMG-DTH 6" (6 1/2" Sınıfı) Tabanca',
    shankType: 'DHD 360A / ND 65A',
    sizeInches: 'Ø148 mm',
    recommendedHoleMm: '158 mm – 190 mm',
    operatingPressureBar: '12 – 25 Bar',
    airConsumptionCfm: '565 – 812 CFM',
    weightKg: 106.0,
    topSubThread: '3 1/2" API Reg Pin',
    highlight: 'Boy 1210 mm, önerilen dönüş hızı 30–60 dev/dk, çalışma basıncı 12–25 bar'
  },
  {
    id: 'nmg-dth-70-nd75a',
    categoryId: 'kuyu-dibi-tabanca-bit',
    modelName: 'NMG-DTH 7" Tabanca',
    shankType: 'ND 75A',
    sizeInches: 'Ø165 mm',
    recommendedHoleMm: '178 mm – 216 mm',
    operatingPressureBar: '15 – 28 Bar',
    airConsumptionCfm: '742 – 989 CFM',
    weightKg: 143.5,
    topSubThread: '3 1/2" API Reg Pin',
    highlight: 'Boy 1225 mm, önerilen dönüş hızı 30–60 dev/dk, çalışma basıncı 15–28 bar'
  },
  {
    id: 'nmg-dth-80-dhd380a',
    categoryId: 'kuyu-dibi-tabanca-bit',
    modelName: 'NMG-DTH 8" Tabanca',
    shankType: 'DHD 380A / ND 85A',
    sizeInches: 'Ø185 mm',
    recommendedHoleMm: '198 mm – 254 mm',
    operatingPressureBar: '15 – 33 Bar',
    airConsumptionCfm: '883 – 1201 CFM',
    weightKg: 193.0,
    topSubThread: '4 1/2" API Reg Pin',
    highlight: 'Boy 1354 mm, önerilen dönüş hızı 30–60 dev/dk, çalışma basıncı 15–33 bar'
  },
  {
    id: 'nmg-dth-100-numa100a',
    categoryId: 'kuyu-dibi-tabanca-bit',
    modelName: 'NMG-DTH 10" Tabanca',
    shankType: 'NUMA 100A',
    sizeInches: 'Ø225 mm',
    recommendedHoleMm: '254 mm – 311 mm',
    operatingPressureBar: '15 – 33 Bar',
    airConsumptionCfm: '1271 – 2048 CFM',
    weightKg: 299.5,
    topSubThread: '5 1/2" API Reg Pin',
    highlight: 'Boy 1475 mm, önerilen dönüş hızı 25–50 dev/dk, çalışma basıncı 15–33 bar'
  },
  {
    id: 'nmg-bit-concave-165',
    categoryId: 'kuyu-dibi-tabanca-bit',
    modelName: 'NMG-Bit 165mm Konkav Karbür Buton Bit',
    shankType: 'DHD 360 / QL 60',
    sizeInches: '6 1/2" (165 mm)',
    recommendedHoleMm: '165 mm',
    operatingPressureBar: '14 – 25 Bar',
    airConsumptionCfm: '750 CFM',
    weightKg: 24.2,
    topSubThread: 'DTH Shank Internal',
    durabilityScore: 97,
    highlight: 'Konkav yüzey sayesinde çatlaklı formasyonda mükemmel kuyu düzgünlüğü'
  },
  {
    id: 'nmg-rod-t51-speed',
    categoryId: 'kaya-delgi-tunel',
    modelName: 'NMG-SpeedRod T51 MF Tünel Tij',
    shankType: 'T51 Round 52mm',
    sizeInches: '2" (52 mm)',
    recommendedHoleMm: '89 mm – 115 mm',
    operatingPressureBar: 'N/A (Top Hammer)',
    airConsumptionCfm: 'N/A',
    weightKg: 44.0,
    topSubThread: 'T51 Male / Female',
    durabilityScore: 96,
    highlight: 'Yüksek frekanslı hidrolik tabancalarda tork kaybını minimuma indiren patentli diş geometrisi'
  },
  {
    id: 'nmg-drillpipe-89',
    categoryId: 'su-sondaj-ekipmanlari',
    modelName: 'NMG-Pipe 89mm Sürtünme Kaynaklı Sondaj Tiji',
    shankType: '2 3/8" API Regular',
    sizeInches: '3 1/2" (89 mm)',
    recommendedHoleMm: '140 mm – 350 mm',
    operatingPressureBar: '30 Bar Test',
    airConsumptionCfm: 'N/A',
    weightKg: 68.0,
    topSubThread: '2 3/8" API Reg Box/Pin',
    durabilityScore: 99,
    highlight: 'Vakumlu indüksiyonla sertleştirilmiş diş gövdesi ile sıfır kuyu içi kopma riski'
  },
  {
    id: 'nmg-airlift-discharge-200',
    categoryId: 'kuyu-tahliyesi-ekipmanlari',
    modelName: 'NMG-AirLift 200 Ters Dolaşım Tahliye Kafası',
    shankType: 'Flanged / API Spool',
    sizeInches: '8" (200 mm)',
    recommendedHoleMm: '200 mm – 450 mm',
    operatingPressureBar: '10 – 35 Bar',
    airConsumptionCfm: '800 – 1400 CFM',
    weightKg: 115.0,
    topSubThread: 'API Companion Flange',
    durabilityScore: 98,
    highlight: 'Kuyu içi silt, kum ve sondaj çamurunu %100 tahliye eden venturi hava nozulu'
  }
];

export const FORMATION_PROFILES = {
  SOFT: {
    label: 'Yumuşak (Kalker, Marn, Killi Şeyl)',
    baseRopMeterPerHour: 18.5,
    toughnessIndex: 1.0,
    recommendedBitType: 'Düz Ayna (Flat Face) & Balistik Buton'
  },
  MEDIUM: {
    label: 'Orta Sert (Kireçtaşı, Kumtaşı, Dolomit)',
    baseRopMeterPerHour: 12.0,
    toughnessIndex: 1.4,
    recommendedBitType: 'Konveks Ayna (Convex) & Yarı Balistik Buton'
  },
  HARD: {
    label: 'Sert (Granit, Andezit, Gnays)',
    baseRopMeterPerHour: 7.5,
    toughnessIndex: 2.1,
    recommendedBitType: 'Konkav Ayna (Concave) & Küresel Buton'
  },
  VERY_HARD: {
    label: 'Çok Sert ve Aşındırıcı (Kuvarsit, Bazalt, Diyabaz)',
    baseRopMeterPerHour: 4.2,
    toughnessIndex: 3.0,
    recommendedBitType: 'Ağır Konkav (Heavy Duty Concave) & Güçlendirilmiş Tungsten Karbür'
  }
};

/**
 * Strips HTML tags and limits string length for safe output.
 * @param {string} value
 * @param {number} maxLen
 */
export function sanitizeInput(value = '', maxLen = 300) {
  return String(value || '')
    .replace(/<[^>]*>/g, '')
    .trim()
    .slice(0, maxLen);
}

/**
 * Calculates industrial drilling engineering estimates (ROP, CFM, Flushing Velocity, Completion Hours).
 * @param {object} params
 * @param {string} params.formationType
 * @param {number} params.holeDiameterMm
 * @param {number} params.compressorPressureBar
 * @param {number} params.targetDepthMeters
 */
export function calculateDrillingPerformance(params = {}) {
  const formationKey = String(params.formationType || 'MEDIUM').toUpperCase();
  const formation = FORMATION_PROFILES[formationKey] || FORMATION_PROFILES.MEDIUM;

  const diameterMm = Math.max(76, Math.min(450, Number(params.holeDiameterMm) || 152));
  const pressureBar = Math.max(7, Math.min(30, Number(params.compressorPressureBar) || 16));
  const depthMeters = Math.max(10, Math.min(1200, Number(params.targetDepthMeters) || 120));

  // Pressure factor: higher air pressure increases hammer cycle frequency and ROP
  const pressureMultiplier = 0.55 + (pressureBar / 20) * 0.45;
  // Diameter factor: larger hole volume requires more energy, decreasing ROP
  const diameterPenalty = Math.pow(152 / diameterMm, 0.65);

  const estimatedRop = Number(
    (formation.baseRopMeterPerHour * pressureMultiplier * diameterPenalty).toFixed(2)
  );

  // Annular velocity calculation: required CFM depends on hole cross-sectional area and target air velocity (~15 m/s)
  const pipeDiameterMm = diameterMm * 0.6;
  const annulusAreaSqM = (Math.PI * (Math.pow(diameterMm / 1000, 2) - Math.pow(pipeDiameterMm / 1000, 2))) / 4;
  const requiredCfm = Math.round(annulusAreaSqM * 18 * 2118.88); // convert m3/s to CFM

  const pureDrillingHours = Number((depthMeters / Math.max(0.5, estimatedRop)).toFixed(1));
  const estimatedTotalHours = Number((pureDrillingHours * 1.35).toFixed(1)); // 35% rod handling and clearing overhead

  let recommendedHammer = 'NMG-DTH 400 Serisi (4")';
  if (diameterMm >= 150 && diameterMm < 220) {
    recommendedHammer = 'NMG-DTH 600 Serisi (6")';
  } else if (diameterMm >= 220) {
    recommendedHammer = 'NMG-DTH 800 / 1000 Serisi (8" - 10")';
  }

  return {
    ok: true,
    formationLabel: formation.label,
    holeDiameterMm: diameterMm,
    compressorPressureBar: pressureBar,
    targetDepthMeters: depthMeters,
    estimatedRopMeterPerHour: estimatedRop,
    requiredAirFlowCfm: Math.max(350, requiredCfm),
    estimatedDrillHours: estimatedTotalHours,
    recommendedHammer,
    recommendedBitGeometry: formation.recommendedBitType,
    annularFlushingStatus: pressureBar >= 14 ? 'OPTIMAL' : 'ADEQUATE'
  };
}

/**
 * In-memory CAPTCHA challenges to defend RFQ form from bots.
 */
const activeCaptchaLedger = new Map();
const failedRfqAttempts = new Map();

/**
 * Generates single-use cryptographic CAPTCHA challenge.
 */
export function generateSingleUseCaptcha() {
  const nonce = `NMG-CP-${Date.now()}-${Math.floor(Math.random() * 100000)}`;
  const a = Math.floor(Math.random() * 12) + 3;
  const b = Math.floor(Math.random() * 12) + 2;
  const expectedAnswer = String(a + b);

  activeCaptchaLedger.set(nonce, {
    expectedAnswer,
    expiresAt: Date.now() + 5 * 60 * 1000,
    used: false
  });

  return {
    nonce,
    questionText: `${a} + ${b} = ?`,
    expectedAnswer
  };
}

/**
 * Verifies single-use CAPTCHA challenge with lockout.
 * @param {string} nonce
 * @param {string|number} userAnswer
 * @param {string} actorKey
 */
export function verifySingleUseCaptcha(nonce, userAnswer, actorKey = 'nmg_actor') {
  const lock = failedRfqAttempts.get(actorKey) || { count: 0, lockedUntil: 0 };
  if (lock.lockedUntil > Date.now()) {
    return { ok: false, locked: true, error: 'Too many failed verification attempts. Please wait.' };
  }

  const record = activeCaptchaLedger.get(nonce);
  if (!record || record.used || record.expiresAt < Date.now()) {
    lock.count += 1;
    if (lock.count >= 5) lock.lockedUntil = Date.now() + 15 * 60 * 1000;
    failedRfqAttempts.set(actorKey, lock);
    return { ok: false, locked: false, error: 'CAPTCHA challenge expired or invalid.' };
  }

  record.used = true;
  activeCaptchaLedger.delete(nonce);

  if (String(userAnswer).trim() !== record.expectedAnswer) {
    lock.count += 1;
    if (lock.count >= 5) lock.lockedUntil = Date.now() + 15 * 60 * 1000;
    failedRfqAttempts.set(actorKey, lock);
    return { ok: false, locked: lock.count >= 5, error: 'Incorrect CAPTCHA answer.' };
  }

  failedRfqAttempts.delete(actorKey);
  return { ok: true, locked: false };
}

/**
 * Validates Request For Quotation (RFQ) submissions.
 * @param {object} rawInput
 */
export function validateRfqRequest(rawInput = {}) {
  if (rawInput.honeypot && String(rawInput.honeypot).trim() !== '') {
    return { ok: false, error: 'Automated bot submission rejected.' };
  }

  const fullName = sanitizeInput(rawInput.full_name, 100);
  const companyName = sanitizeInput(rawInput.company_name, 120);
  const email = sanitizeInput(rawInput.email, 120);
  const phone = sanitizeInput(rawInput.phone, 40);
  const productCategory = sanitizeInput(rawInput.product_category || 'DTH_HAMMER_BIT', 60);
  const targetDiameterMm = Math.max(0, Number(rawInput.target_diameter_mm) || 0);
  const targetDepthMeters = Math.max(0, Number(rawInput.target_depth_meters) || 0);
  const projectNotes = sanitizeInput(rawInput.project_notes, 2000);
  const kvkkConsent = Boolean(rawInput.kvkk_consent);

  if (fullName.length < 3) {
    return { ok: false, error: 'Full name must be at least 3 characters.' };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, error: 'Valid email address is required.' };
  }
  if (phone.replace(/\D/g, '').length < 10) {
    return { ok: false, error: 'Valid phone number is required (min 10 digits).' };
  }
  if (!kvkkConsent) {
    return { ok: false, error: 'KVKK data processing consent is required.' };
  }

  const rfqCode = `NMG-RFQ-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;

  return {
    ok: true,
    rfqCode,
    record: {
      rfq_code: rfqCode,
      full_name: fullName,
      company_name: companyName || 'Belirtilmedi',
      email,
      phone,
      product_category: productCategory,
      target_diameter_mm: targetDiameterMm,
      target_depth_meters: targetDepthMeters,
      project_notes: projectNotes,
      status: 'PENDING_ENGINEERING_REVIEW',
      created_at: new Date().toISOString()
    }
  };
}

/**
 * Filters the equipment catalog by category or keyword.
 * @param {Array<object>} catalog
 * @param {object} criteria
 */
export function filterEquipmentCatalog(catalog = EQUIPMENT_CATALOG, criteria = {}) {
  const category = String(criteria.categoryId || 'ALL').trim();
  const search = String(criteria.searchQuery || '').toLowerCase().trim();

  return catalog.filter((item) => {
    const matchesCategory = category === 'ALL' || item.categoryId === category;
    const matchesSearch =
      !search ||
      item.modelName.toLowerCase().includes(search) ||
      item.shankType.toLowerCase().includes(search) ||
      item.highlight.toLowerCase().includes(search);

    return matchesCategory && matchesSearch;
  });
}

/**
 * Official social media profiles and channels.
 */
export const SOCIAL_MEDIA_CHANNELS = {
  instagram: {
    platform: 'Instagram',
    handle: '@nmgsondajj',
    username: 'nmgsondaj',
    primaryUrl: 'https://www.instagram.com/nmgsondaj/',
    altUrl: 'https://www.instagram.com/nmgsondajj/',
    badge: 'Sahadan Kareler & Reels',
    description: 'Şantiyelerden yüksek torklu delgi videoları, ürün teslimatları ve atölye imalat anları.'
  },
  youtube: {
    platform: 'YouTube',
    handle: '@nmgsondajankara2888',
    primaryUrl: 'https://www.youtube.com/@nmgsondajankara2888',
    altUrl: 'https://www.youtube.com/@nmgsondajankara2888',
    badge: 'Teknik Montaj & Eğitim',
    description: 'DTH tabanca montajı, rulman dizilim hatası giderme, kompresör debi testleri ve mühendislik videoları.'
  },
  facebook: {
    platform: 'Facebook',
    handle: 'nmgsondajj',
    primaryUrl: 'https://www.facebook.com/nmgsondajj/',
    altUrl: 'https://www.facebook.com/nmgsondajj/',
    badge: 'Sanayi Sevkiyatları',
    description: 'İvedik ve Ostim sanayi bölgesinden Türkiye geneli ve 40+ ülkeye ihracat sevkiyat duyuruları.'
  }
};

/**
 * Curated field media feed representing company field operations, factory production,
 * and technical workshops across YouTube, Instagram, and Facebook.
 */
export const FIELD_MEDIA_FEED = [
  {
    id: 'media-yt-01',
    platform: 'youtube',
    badgeText: 'YOUTUBE • TEKNİK EĞİTİM',
    title: 'Rulman Dizimi ve DTH Çekiç Montaj Hataları',
    description: 'Sondaj sahalarında en sık rastlanan rulman dizim hataları, aşırı ısınmayı önleme ve tabanca ömrünü artıran montaj prensipleri.',
    targetUrl: 'https://www.youtube.com/@nmgsondajankara2888',
    tag: 'EĞİTİM & MONTAJ',
    stats: 'Teknik Rehber',
    accentColor: '#EF4444'
  },
  {
    id: 'media-ig-01',
    platform: 'instagram',
    badgeText: 'INSTAGRAM • SAHA OPERASYONU',
    title: 'Sert Granit ve Andezit Formasyonunda DTH Delgi Testi',
    description: 'Ankara şantiyesinde 16 Bar yüksek basınçlı hava ve 6 inç karbür buton bit ile anlık penetrasyon hızı (ROP) ölçümü.',
    targetUrl: 'https://www.instagram.com/nmgsondaj/',
    tag: 'ŞANTİYE TESTİ',
    stats: 'Canlı Saha Kaydı',
    accentColor: '#E1306C'
  },
  {
    id: 'media-yt-02',
    platform: 'youtube',
    badgeText: 'YOUTUBE • MÜHENDİSLİK',
    title: 'Kompresör Basıncı (Bar) ve Hava Debisi (CFM) Dengesi',
    description: 'Kuyu derinliğine göre kuyu dibi tabancanın ihtiyaç duyduğu hava debisini hesaplama ve kuyu temizleme hızı dengesi.',
    targetUrl: 'https://www.youtube.com/@nmgsondajankara2888',
    tag: 'HESAPLAMA & OPTİMİZASYON',
    stats: 'Mühendislik Rehberi',
    accentColor: '#EF4444'
  },
  {
    id: 'media-ig-02',
    platform: 'instagram',
    badgeText: 'INSTAGRAM • İMALAT VE TEKNOLOJİ',
    title: 'API Spec 7-1 Sürtünme Kaynaklı Su Sondaj Tijleri',
    description: 'İvedikköy tesislerimizde tork mukavemeti maksimize edilmiş sürtünme kaynaklı (friction welded) ağır hizmet tijlerinin talaşlı imalatı.',
    targetUrl: 'https://www.instagram.com/nmgsondaj/',
    tag: 'İMALAT & KALİTE',
    stats: 'Tesis Turu',
    accentColor: '#E1306C'
  },
  {
    id: 'media-fb-01',
    platform: 'facebook',
    badgeText: 'FACEBOOK • PROJE SEVKİYATI',
    title: 'Baraj Enjeksiyon Projesi İçin T51 Takım Sevkiyatı',
    description: 'Doğu Anadolu baraj gövdesi enjeksiyon kuyuları için hazırlanan Top-Hammer T51 delgi tijleri ve retrac bit kafalarının şantiyeye sevki.',
    targetUrl: 'https://www.facebook.com/nmgsondajj/',
    tag: 'İHRACAT & SEVKİYAT',
    stats: 'Endüstriyel Sevkiyat',
    accentColor: '#1877F2'
  },
  {
    id: 'media-ig-03',
    platform: 'instagram',
    badgeText: 'INSTAGRAM • SAHAYA DESTEK',
    title: 'Airlift Kuyu Tahliyesi ve Çakıllama Operasyonu',
    description: 'Derin su sondaj kuyusunda basınçlı hava ile su tahliyesi, ince kum temizleme ve filtre borusu etrafı kuars çakıl basımı.',
    targetUrl: 'https://www.instagram.com/nmgsondaj/',
    tag: 'KUYU TEMİZLEME',
    stats: 'Sahadan Kareler',
    accentColor: '#E1306C'
  }
];

/**
 * Filters the field media feed by platform category.
 * @param {Array<object>} feed
 * @param {string} platform
 * @returns {Array<object>}
 */
export function filterMediaFeed(feed = FIELD_MEDIA_FEED, platform = 'ALL') {
  if (!platform || platform === 'ALL') {
    return feed;
  }
  return feed.filter((item) => item.platform.toLowerCase() === platform.toLowerCase());
}
