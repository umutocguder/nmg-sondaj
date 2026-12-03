/**
 * Created by 11Hopem
 * Copyright (c) 2026 11Hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

export const HAMMER_PARTS = [
  {
    id: 'top_sub',
    order: 1,
    explodeOffset: 4.8,
    assembledY: 4.55,
    weightKg: 8.4,
    specs: ['API 3-1/2" Reg Pin', '48-52 HRC', 'Wrench Flats 95mm'],
    name: {
      tr: 'Üst Başlık (Top Sub)',
      en: 'Top Sub (Backhead)'
    },
    material: {
      tr: '42CrMo4 Isıl İşlemli Alaşımlı Çelik',
      en: '42CrMo4 Heat-Treated Alloy Steel'
    },
    role: {
      tr: 'Çekici tij dizisine konik API Reg dişli bağlantı ile bağlar ve basınçlı hava girişini sağlar.',
      en: 'Connects the hammer to the drill string via tapered API Reg pin threads and houses the air inlet port.'
    }
  },
  {
    id: 'check_valve_assembly',
    order: 2,
    explodeOffset: 3.7,
    assembledY: 3.55,
    weightKg: 0.9,
    specs: ['Cracking 0.4 bar', 'Helical Return Spring', 'Viton / NBR Seal'],
    name: {
      tr: 'Çek Valf ve Yay Grubu',
      en: 'Check Valve & Spring Assembly'
    },
    material: {
      tr: 'Sertleştirilmiş Pirinç + Yay Çeliği + NBR Conta',
      en: 'Hardened Brass + Spring Steel + NBR Seal'
    },
    role: {
      tr: 'Hava kesildiğinde yeraltı suyu ve kırıntıların çekiç içine geri kaçmasını önleyen tek yönlü valf.',
      en: 'One-way valve that prevents groundwater, mud, and cuttings from back-flowing into the hammer when air is shut off.'
    }
  },
  {
    id: 'air_distributor',
    order: 3,
    explodeOffset: 2.6,
    assembledY: 2.85,
    weightKg: 2.1,
    specs: ['Valveless Cycle', 'Radial Porting', '10-25 bar Rated'],
    name: {
      tr: 'Hava Dağıtıcı (Kontrol Tüpü)',
      en: 'Air Distributor (Control Tube)'
    },
    material: {
      tr: 'CuSn12 Fosfor Bronz / Alaşımlı Çelik',
      en: 'CuSn12 Phosphor Bronze / Alloy Steel'
    },
    role: {
      tr: 'Basınçlı havayı pistonun üst ve alt odalarına sırayla yönlendirerek darbe çevrimini yönetir.',
      en: 'Directs compressed air alternately to the upper and lower chambers to drive the piston reciprocation cycle.'
    }
  },
  {
    id: 'wear_sleeve',
    order: 4,
    explodeOffset: 1.3,
    assembledY: 0.45,
    weightKg: 24.5,
    specs: ['OD 126 mm (5" Class)', '58-62 HRC Case', 'Reversible Threads'],
    name: {
      tr: 'Dış Gövde (Aşınma Kovanı)',
      en: 'Outer Cylinder (Wear Sleeve)'
    },
    material: {
      tr: 'Sementasyon Çeliği (18CrNiMo7-6)',
      en: 'Case-Hardened 18CrNiMo7-6 Steel'
    },
    role: {
      tr: 'Kuyu içi aşınmaya direnen ve tüm iç mekanizmayı eksende tutan ana dış silindir gövde.',
      en: 'Primary structural housing that resists abrasive borehole rock wear and aligns all internal hammer components.'
    }
  },
  {
    id: 'inner_cylinder',
    order: 5,
    explodeOffset: 0.2,
    assembledY: 0.95,
    weightKg: 6.8,
    specs: ['H7 Tolerance Bore', 'Multi-Port Exhaust', 'Mirror Honed ID'],
    name: {
      tr: 'İç Silindir (Piston Gömleği)',
      en: 'Inner Cylinder (Piston Liner)'
    },
    material: {
      tr: 'Hassas Honlanmış Rulman Çeliği',
      en: 'Precision-Honed Bearing Steel'
    },
    role: {
      tr: 'Yüksek frekanslı piston hareketine kılavuzluk eden kalibre edilmiş hava portlu hassas gömlek.',
      en: 'Precision-honed sleeve guiding the high-frequency piston stroke with calibrated exhaust and intake ports.'
    }
  },
  {
    id: 'piston',
    order: 6,
    explodeOffset: -1.1,
    assembledY: 0.55,
    weightKg: 11.2,
    specs: ['1,850 BPM Nominal', 'Stepped Air Groove', '60-62 HRC'],
    name: {
      tr: 'Darbe Pistonu',
      en: 'Striking Piston'
    },
    material: {
      tr: 'Kriyojenik İşlemli Takım Çeliği (60 HRC)',
      en: 'Cryo-Treated Tool Steel (60 HRC)'
    },
    role: {
      tr: 'Dakikada 1.500-2.200 darbe frekansıyla çalışarak kinetik enerjiyi doğrudan matkap sapına iletir.',
      en: 'Reciprocates at 1,500-2,200 BPM to transfer kinetic impact energy directly onto the DTH bit shank.'
    }
  },
  {
    id: 'bit_retaining_ring',
    order: 7,
    explodeOffset: -2.4,
    assembledY: -1.95,
    weightKg: 0.7,
    specs: ['Split 2-Piece Lock', 'Axial Float 25 mm', 'O-Ring Damped'],
    name: {
      tr: 'Matkap Tutucu Segman',
      en: 'Bit Retaining Ring'
    },
    material: {
      tr: 'Yay Çeliği + Elastomer O-Ring',
      en: 'Spring Alloy Steel + Elastomer O-Ring'
    },
    role: {
      tr: 'Matkap ucunun chuck içinden düşmesini önlerken üfleme sırasında eksenel harekete izin verir.',
      en: 'Split retention ring that locks the DTH bit inside the chuck while allowing axial bit travel during flushing.'
    }
  },
  {
    id: 'drive_chuck',
    order: 8,
    explodeOffset: -3.5,
    assembledY: -2.85,
    weightKg: 5.9,
    specs: ['12-Spline Drive', 'Hard-Faced Shoulder', '6-Flat Wrenching'],
    name: {
      tr: 'Tahrik Aynası (Drive Chuck)',
      en: 'Drive Chuck'
    },
    material: {
      tr: '42CrMo4 + Nitrasyon Yüzey Sertleştirme',
      en: '42CrMo4 + Nitride Surface Hardening'
    },
    role: {
      tr: 'Dış gövdeden gelen dönme torkunu iç kamalar (spline) üzerinden matkaba ileten alt bağlantı parçası.',
      en: 'Transmits rotational torque from the outer cylinder to the bit via internal splines and absorbs side loads.'
    }
  },
  {
    id: 'dth_bit',
    order: 9,
    explodeOffset: -4.9,
    assembledY: -4.15,
    weightKg: 14.6,
    specs: ['140 mm (5.5") Face', '24x Carbide Buttons', '2x Flushing Nozzles'],
    name: {
      tr: 'DTH Matkap Ucu (Karbür Bit)',
      en: 'DTH Drill Bit (Carbide Button Bit)'
    },
    material: {
      tr: 'Nikel Alaşımlı Gövde + Tungsten Karbür Düğmeler',
      en: 'Nickel-Alloy Body + Tungsten Carbide Buttons'
    },
    role: {
      tr: 'Sert kayaçları tungsten karbür düğmelerle kırar ve egzoz havasıyla kırıntıları kuyudan tahliye eder.',
      en: 'Crushes hard rock formations using tungsten carbide buttons while flushing cuttings with exhaust air.'
    }
  }
];
