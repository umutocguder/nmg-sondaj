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
- **Telefon & İletişim**: `0312 354 58 24` / `+90 (312) 354 58 24`
- **E-Posta**: `info@nmgsondaj.com.tr`
- **GitHub Deposu**: `https://github.com/umutocguder/nmg-sondaj` (Private)
- **Canlı Dağıtım**: `https://sondaj.11hopem.com` (Cloudflare Pages)
---

## 2. Mimari ve Teknoloji Yığını
- **Frontend**: Vanilla ES Modules, HTML5, CSS3 Modern Flex/Grid (Sıfır harici hantal kütüphane bağımlılığı, ultra hızlı First Contentful Paint).
- **Mühendislik Motoru (`src/lib/drillingEngine.js`)**:
  - Delgi hızı (ROP) ve kompresör hava debisi (CFM) hesaplama algoritmaları.
  - 3 temel kategori ekipman veri modeli ve teknik özellikleri.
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
1. **İki Dilli Standart**:
   - Umut ile iletişim: **Türkçe**.
   - Kodlama katmanı: Değişkenler, fonksiyonlar, yorumlar, loglar, testler ve commit mesajları **istisnasız %100 İngilizce**.
2. **Marka Logosu & Favicon Eşitliği**:
   - `assets/images/logo.svg`, `public/logo.svg`, `public/favicon.svg` ve `public/favicon.ico` birebir 1:1 özdeş ve senkronize tutulur.
3. **Otomatik Testler**:
   - `tests/nmgSondaj.test.js` paketindeki tüm testler `%100` başarıyla geçmeden kod commit edilemez.
4. **Git Dal Modeli**:
   - Geliştirmeler `dev` dalında yapılır, doğrulanır, `master` dalına aktarılır ve otomatik olarak GitHub'a push edilir; Cloudflare Pages `master`'ı yayınlar.
5. **Telif Kalkanı**:
   - Yetkisiz üçüncü taraf içerik, metin veya rakip sitelerden kazınmış materyal barındırılamaz.

---

## 4. Çalıştırma ve Test Komutları
- **Yerel Geliştirme Sunucusu**: `npm start` (http://localhost:3000)
- **Derleme ve Varlık Eşitleme**: `npm run build`
- **Statik Kod Kalite & Güvenlik Denetimi**: `npm run lint`
- **Otomatik Testleri Koşturma**: `npm test`
- **Otonom Yedek Alma**: `npm run backup`
- **Medya (Fotoğraf & Video) Optimizasyonu**: `npm run optimize-media -- <dosya_veya_klasor>`

---

## 5. Medya ve Video Optimizasyon Standardı (Zorunlu Performans Kuralı)
Siteye (ürün kartları, ana sayfa `#videolar` alanı, galeri veya `/yonetim/` R2 deposu) eklenecek **her yeni fotoğraf ve video** performans ve LCP/bandwidth sağlığı için şu standartla küçültülerek yayınlanır:

1. **Fotoğraflar (`WebP`)**:
   - Büyük görsel en fazla `1400 px` (panel yüklemelerinde max `1800 px`) kenar ölçüsüne indirilir, EXIF yönü düzeltilip metadata temizlenir, `WebP` (`quality=82`, `method=6`) olarak kaydedilir.
   - Küçük önizleme (`-t.webp`) en fazla `480 px` (`quality=78`) üretilir. Sayfada liste/ızgara içinde her zaman `-t.webp` + `loading="lazy" decoding="async"` kullanılır.
2. **Videolar (`H.264 MP4 +faststart` + `WebP Poster`)**:
   - Ham telefon/kamera kayıtları (`.mov`, `.mp4`, yüksek bitrate) doğrudan repoya veya R2'ye konmaz; `npm run optimize-media -- <video_yolu>` (`scripts/optimize_media.py`) ile sıkıştırılır:
     - Çözünürlük en fazla `1280 px` genişlik (720p), kare hızı `<= 30 fps`, piksel formatı `yuv420p`.
     - Kodek: `libx264 -profile:v high -crf 26 -preset slow -movflags +faststart` (moov atomu başta — tarayıcı indirmeden anında oynatır/sarar).
     - Ses varsa `AAC 96 kbps`; sessiz saha kliplerinde ses kanalı çıkarılır (`-an`).
     - Cloudflare Pages dosya limiti (25 MiB) ve mobil kota dostu hedef boyut: kısa klipler `1–8 MB`, uzun videolar `< 20 MB`.
   - Her video için otomatik **WebP kapak görseli (`-poster.webp`, `<= 960 px`)** üretilir.
3. **Sıfır Ön-Yükleme (Zero Initial Video Bytes)**:
   - Sayfadaki `<video>` etiketlerinde daima `preload="none"` + `poster="..."` (veya oynat butonuna basılınca video yükleyen hafif kart) kullanılır; böylece kullanıcı oynat tuşuna basana kadar tarayıcı sıfır byte video indirir.
   - R2 akışı (`/api/media/[[key]].js`) HTTP `Range` (`206 Partial Content`, `Accept-Ranges: bytes`) destekler.

## Ortak kurallar
Dil, test, imza, dal, commit, yayın ve güvenlik kuralları bütün projelerde aynıdır: önce `/Users/umut/AGENTS.md` dosyasını oku.
İş `dev` dalında yapılır, `master` yalnız yayınlanan sürümdür: `/Users/umut/ai-context/kurallar/git-ve-yayin.md`.
