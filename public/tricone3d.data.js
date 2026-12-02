/**
 * Created by 11Hopem
 * Copyright (c) 2026 11Hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

export const TRICONE_PARTS = [
  {
    id: 'cone_1',
    order: 1,
    weightKg: 6.4,
    specs: ['IADC 537 Profile', 'Spearpoint Nose', '22x TCI Buttons'],
    name: {
      tr: '1. Koni (Merkez Burunlu Koni)',
      en: 'Cone #1 (Spearpoint Center Cone)',
      ru: 'Шарошка №1 (с центральным конусом)'
    },
    material: {
      tr: 'Sementasyon Çeliği + Tungsten Karbür (TCI)',
      en: 'Case-Hardened Alloy Steel + Tungsten Carbide (TCI)',
      ru: 'Цементируемая сталь + твёрдый сплав (TCI)'
    },
    role: {
      tr: 'Merkez burun (spearpoint) dişleriyle kuyu eksenini kırar ve dış sıra butonlarıyla çap kalibrasyonuna katılır.',
      en: 'Breaks the borehole center axis with its spearpoint nose inserts while contributing to outer gage cutting.',
      ru: 'Разрушает центр забоя вершинной вставкой и участвует в калибровке диаметра скважины.'
    }
  },
  {
    id: 'cone_2',
    order: 2,
    weightKg: 6.2,
    specs: ['Intermeshing Rows', 'Conical TCI', 'Self-Cleaning'],
    name: {
      tr: '2. Koni (Orta Kesici Koni)',
      en: 'Cone #2 (Intermediate Cutter Cone)',
      ru: 'Шарошка №2 (промежуточная)'
    },
    material: {
      tr: 'Sementasyon Çeliği + Tungsten Karbür (TCI)',
      en: 'Case-Hardened Alloy Steel + Tungsten Carbide (TCI)',
      ru: 'Цементируемая сталь + твёрдый сплав (TCI)'
    },
    role: {
      tr: '1. ve 3. konilerin diş sıraları arasına çarpmadan geçecek şekilde kademeli yerleştirilmiş orta kırma konisidir.',
      en: 'Staggered intermediate drive rows intermesh cleanly between Cone #1 and Cone #3 without tooth interference.',
      ru: 'Смещённые средние венцы входят в зацепление между шарошками №1 и №3 без взаимного касания.'
    }
  },
  {
    id: 'cone_3',
    order: 3,
    weightKg: 6.3,
    specs: ['Beveled Gage Heel', '60 HRC Cone Shell', '20x TCI Buttons'],
    name: {
      tr: '3. Koni (Dış Çap ve Ara Koni)',
      en: 'Cone #3 (Gage & Drive Cone)',
      ru: 'Шарошка №3 (калибрующая и приводная)'
    },
    material: {
      tr: 'Sementasyon Çeliği + Tungsten Karbür (TCI)',
      en: 'Case-Hardened Alloy Steel + Tungsten Carbide (TCI)',
      ru: 'Цементируемая сталь + твёрдый сплав (TCI)'
    },
    role: {
      tr: 'Pahlı topuk sırasıyla 215,9 mm (8 1/2″) kuyu duvar çapını sabit tutar ve taban kayasını parçalar.',
      en: 'Maintains exact 215.9 mm (8 1/2″) borehole gage with its beveled heel row while crushing bottom-hole rock.',
      ru: 'Поддерживает точный диаметр скважины 215,9 мм (8 1/2″) калибрующим венцом и дробит забой.'
    }
  },
  {
    id: 'bearing_journals',
    order: 4,
    weightKg: 5.4,
    specs: ['3x Stepped Spindle', 'HNBR O-Ring Seal', 'Pilot Nose'],
    name: {
      tr: '3× Rulman Yatağı Mili ve Keçe',
      en: '3x Bearing Journals & O-Ring Seals',
      ru: '3× Цапфы подшипников и уплотнения'
    },
    material: {
      tr: 'Krom-Molibden Alaşımlı Çelik + HNBR O-Ring',
      en: 'Cr-Mo Alloy Steel + HNBR Elastomer O-Ring',
      ru: 'Хромомолибденовая сталь + уплотнение HNBR'
    },
    role: {
      tr: 'Her ayağın ucunda 32° açılı kademeli mil, keçe kanalı ve kılavuz burun bulunur; konilerin yüksek yük altında dönmesini sağlar.',
      en: 'Angled stepped spindles protruding from each bit leg with seal grooves and pilot noses to support high-load cone rotation.',
      ru: 'Ступенчатые цапфы под углом на каждой лапе с канавками под сальник и упорным носком для вращения шарошек.'
    }
  },
  {
    id: 'bearing_rollers',
    order: 5,
    weightKg: 2.6,
    specs: ['Roller + Ball Lock', 'Grease Compensated', '58-62 HRC'],
    name: {
      tr: 'Rulman Makaraları ve Kilit Bilyaları',
      en: 'Roller Bearings & Retention Balls',
      ru: 'Роликовые подшипники и замковые шарики'
    },
    material: {
      tr: 'Sertleştirilmiş Rulman Çeliği (100Cr6)',
      en: 'Hardened Bearing Steel (100Cr6)',
      ru: 'Закалённая подшипниковая сталь (100Cr6)'
    },
    role: {
      tr: 'Silindirik makaralar radyal delgi yükünü taşırken kilit bilya sırası koniyi mil üzerinde eksenel olarak sabitler.',
      en: 'Cylindrical rollers carry heavy radial bit weight while the ball race locks each cone axially onto its journal.',
      ru: 'Цилиндрические ролики воспринимают радиальную нагрузку, а шарики фиксируют шарошку от схода с цапфы.'
    }
  },
  {
    id: 'jet_nozzles',
    order: 6,
    weightKg: 1.8,
    specs: ['3x Carbide Jet', 'Snap-Ring Lock', 'High-Velocity Flush'],
    name: {
      tr: '3× Sirkülasyon Nozulu ve Akış Kanalı',
      en: '3x Jet Nozzles & Internal Airways',
      ru: '3× Промывочные насадки и каналы'
    },
    material: {
      tr: 'Sinterlenmiş Tungsten Karbür + Çelik Segman',
      en: 'Sintered Tungsten Carbide + Retaining Circlip',
      ru: 'Спечённый твёрдый сплав + стопорное кольцо'
    },
    role: {
      tr: 'Matkap ayakları arasındaki üç cebin içine yerleşir; basınçlı hava veya sondaj çamurunu koni dişlerine yönlendirerek kırıntıyı tahliye eder.',
      en: 'Seated between the three bit legs to direct high-velocity air or drilling mud onto cone teeth and sweep cuttings upward.',
      ru: 'Установлены в карманах между лапами; направляют поток воздуха или раствора для очистки зубьев и выноса шлама.'
    }
  },
  {
    id: 'bit_head_legs',
    order: 7,
    weightKg: 21.4,
    specs: ['3x Forged Legs (120°)', 'Shirttail Carbide', 'Grease Reservoir'],
    name: {
      tr: 'Üç Ayaklı Matkap Gövdesi',
      en: 'Forged 3-Leg Bit Body & Shirttails',
      ru: 'Трёхсекционный корпус с лапами'
    },
    material: {
      tr: 'Dövme 4145H / 42CrMo4 Çelik + Karbür Koruma',
      en: 'Forged 4145H / 42CrMo4 Steel + Carbide Wear Buttons',
      ru: 'Кованая сталь 4145H / 42CrMo4 + твёрдосплавная защита'
    },
    role: {
      tr: '120° aralıklı üç dövme ayaktan oluşur; etek yüzeyindeki gömme karbür butonlar ve gres dengeleme tapası aşınmayı önler.',
      en: 'Three symmetric forged legs spaced 120° apart with flush shirttail carbide wear buttons and lubricant compensator caps.',
      ru: 'Три симметричные кованые лапы под 120° с твёрдосплавной защитой спинок и компенсатором смазки.'
    }
  },
  {
    id: 'api_pin_shank',
    order: 8,
    weightKg: 9.8,
    specs: ['4 1/2″ API Reg Pin', 'API Spec 7-1', 'Breaker Slots'],
    name: {
      tr: 'API Konik Dişli Pin (Üst Bağlantı)',
      en: 'API Regular Tapered Pin Shank',
      ru: 'Конический ниппель API Regular'
    },
    material: {
      tr: 'Isıl İşlemli Alaşımlı Çelik (32-36 HRC)',
      en: 'Heat-Treated Alloy Steel (32-36 HRC)',
      ru: 'Термообработанная легированная сталь (32-36 HRC)'
    },
    role: {
      tr: 'Matkabı API Spec 7-1 konik dişliyle ağır baskı tijine (drill collar) bağlar ve anahtarla sıkma oluklarını taşır.',
      en: 'Connects the tricone bit to the drill collar string via API Spec 7-1 tapered pin threads and bit-breaker shoulders.',
      ru: 'Соединяет долото с бурильной колонной конической резьбой API Spec 7-1 и имеет пазы под отворотный ключ.'
    }
  }
];
