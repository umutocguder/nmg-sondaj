# Created by 11Hopem
# Copyright (c) 2026 11Hopem. All rights reserved.
# Licensed under 11Hopem Proprietary License.

# NMG Sondaj — Proje Mimarisi, Standartlar ve Geliştirme Kılavuzu

Bu doküman, `nmg-sondaj` projesinin teknik mimarisini, mühendislik kurallarını ve geliştirme standartlarını belirler.

---

## 1. Proje Özeti ve Künyesi
- **Proje Adı**: `nmg-sondaj` (NMG Sondaj Malzemeleri San. ve Tic. Ltd. Şti.)
- **Marka Kimliği**: NMG Sondaj — Endüstriyel Sondaj Ekipmanları, Kaya Delgi & DTH Teknolojileri
- **Kuruluş**: 1995 (30+ Yıllık Tecrübe)
- **Tesis & Adres**: Yuvaköy Mah, İvedikköy, 3703. Sk. No:8, 06370 Yenimahalle / Ankara
- **Telefon & İletişim**: `+90 (312) 354 58 24` (pbx) • `+90 (312) 395 69 68` • Çağrı Merkezi: `444 4 889`
- **E-Posta**: `info@nmgsondaj.com.tr`
- **GitHub Deposu**: `https://github.com/umutocguder/nmg-sondaj` (Private)
- **Canlı Dağıtım**: `https://nmg-sondaj.vercel.app`
- **Telif & İmza**: `Created by 11Hopem` • [https://11hopem.com](https://11hopem.com)

---

## 2. Mimari ve Teknoloji Yığını
- **Frontend**: Vanilla ES Modules, HTML5, CSS3 Modern Flex/Grid (Sıfır harici hantal kütüphane bağımlılığı, ultra hızlı First Contentful Paint).
- **Mühendislik Motoru (`src/lib/drillingEngine.js`)**:
  - Delgi hızı (ROP) ve kompresör hava debisi (CFM) hesaplama algoritmaları.
  - 4 temel kategori ekipman veri modeli ve teknik özellikleri.
  - Tek kullanımlık kriptografik CAPTCHA motoru ve RFQ girdi doğrulayıcısı.
- **Telemetri ve Loglama (`src/telemetry/firebaseLogger.js`)**:
  - `hopem-software-cloud` Cloud Firestore REST API üzerinden gerçek zamanlı olay akışı.
  - Hassas veri maskeleme (PII, kredi kartı, e-posta, TCKN).
  - Kesintisiz çalışma güvencesi (Zero-crash resilience).
- **Otonom Yedekleme (`scripts/backupService.js`)**:
  - SHA-256 kriptografik özetli döner kütük sistemi (`data/backups/`).
- **Veri Saklama Prensibi**:
  - Kesinlikle `localStorage`, `sessionStorage` veya `indexedDB` kullanılmaz. Güvenli hafıza (in-memory) ve sunucu state'i esastır.

---

## 3. Temel Geliştirme ve Kalite Kuralları
1. **İki Dilli Standart (Madde 3)**:
   - Umut ile iletişim: **Türkçe**.
   - Kodlama katmanı: Değişkenler, fonksiyonlar, yorumlar, loglar, testler ve commit mesajları **istisnasız %100 İngilizce**.
2. **Marka Logosu & Favicon Eşitliği (Madde 13)**:
   - `assets/images/logo.svg`, `public/logo.svg`, `public/favicon.svg` ve `public/favicon.ico` birebir 1:1 özdeş ve senkronize tutulur.
3. **Otomatik Testler (Madde 8)**:
   - `tests/nmgSondaj.test.js` paketindeki tüm testler `%100` başarıyla geçmeden kod commit edilemez.
4. **Git Dal Modeli (Madde 21)**:
   - Geliştirmeler `dev` dalında yapılır, doğrulanır, `master` dalına aktarılır ve otomatik olarak GitHub ve Vercel'e pushlanır.
5. **Telif Kalkanı (Madde 26)**:
   - Yetkisiz üçüncü taraf içerik, metin veya rakip sitelerden kazınmış materyal barındırılamaz.

---

## 4. Çalıştırma ve Test Komutları
- **Yerel Geliştirme Sunucusu**: `npm start` (http://localhost:3000)
- **Derleme ve Varlık Eşitleme**: `npm run build`
- **Statik Kod Kalite & Güvenlik Denetimi**: `npm run lint`
- **Otomatik Testleri Koşturma**: `npm test`
- **Otonom Yedek Alma**: `npm run backup`
