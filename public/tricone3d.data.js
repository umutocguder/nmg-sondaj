/**
 * Created by 11Hopem
 * Copyright (c) 2026 11Hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

export const TRICONE_PARTS = [
  {
    id: 'cone_1',
    order: 1,
    specs: ['TCI Cutter #1', 'Intermeshing Teeth', 'Journal Mounted'],
    name: {
      tr: '1. Koni (Döner Kesici Başlık #1)',
      en: 'Cone #1 (Roller Cutter #1)'
    },
    material: {
      tr: 'Sementasyon Çeliği + Tungsten Karbür (TCI)',
      en: 'Case-Hardened Alloy Steel + Tungsten Carbide (TCI)'
    },
    role: {
      tr: 'Kendi rulman yatağı ekseninde dönerek kuyu merkezini ve taban kayasını karbür dişlerle kırar.',
      en: 'Rotates freely on its angled bearing journal to crush bottom-hole and center rock with carbide inserts.'
    }
  },
  {
    id: 'cone_2',
    order: 2,
    specs: ['TCI Cutter #2', 'Staggered Rows', 'Self-Cleaning'],
    name: {
      tr: '2. Koni (Döner Kesici Başlık #2)',
      en: 'Cone #2 (Roller Cutter #2)'
    },
    material: {
      tr: 'Sementasyon Çeliği + Tungsten Karbür (TCI)',
      en: 'Case-Hardened Alloy Steel + Tungsten Carbide (TCI)'
    },
    role: {
      tr: '1. ve 3. konilerin diş sıraları arasına kademeli olarak yerleşir ve sıkışmayı önleyen kendi kendini temizleyen diş geometrisi sunar.',
      en: 'Staggered drive rows intermesh smoothly between Cone #1 and Cone #3 with self-cleaning tooth spacing.'
    }
  },
  {
    id: 'cone_3',
    order: 3,
    specs: ['TCI Cutter #3', 'Gage Heel Row', '60 HRC Surface'],
    name: {
      tr: '3. Koni (Döner Kesici Başlık #3)',
      en: 'Cone #3 (Roller Cutter #3)'
    },
    material: {
      tr: 'Sementasyon Çeliği + Tungsten Karbür (TCI)',
      en: 'Case-Hardened Alloy Steel + Tungsten Carbide (TCI)'
    },
    role: {
      tr: 'Pahlı topuk diş sırasıyla kuyu duvar çapını kalibre eder ve yüksek basınç altında kaya parçalama yükünü paylaşır.',
      en: 'Maintains accurate borehole wall gage via its heel row while sharing bottom-hole rock crushing load.'
    }
  },
  {
    id: 'bit_base',
    order: 4,
    specs: ['API Reg Pin', '3x Angled Journals', '3x Jet Nozzles'],
    name: {
      tr: 'Ana Gövde, API Pin ve 3× Rulman Mili',
      en: 'Bit Body, API Pin & 3x Bearing Journals'
    },
    material: {
      tr: 'Dövme 4145H / 42CrMo4 Alaşımlı Çelik',
      en: 'Forged 4145H / 42CrMo4 Alloy Steel'
    },
    role: {
      tr: 'Konik API dişli bağlantıyı, üç sirkülasyon jet nozul yuvasını ve konilerin oturduğu üç adet açılı rulman milini tek dövme gövdede birleştirir.',
      en: 'Integrates the tapered API pin connection, three circulation jet nozzle bosses, and three angled bearing journals in one forged body.'
    }
  }
];
