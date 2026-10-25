# WORKLOG — NMG Sondaj (`nmg-sondaj`)

Bu dosya **AI Handoff Ready** standardında tutulmaktadır.

---

## [2026-10-25 21:25] — NMG Sondaj Platformunun Sıfırdan Modernizasyonu, İnteraktif Mühendislik Simülatörü & Canlıya Dağıtım

### Görev ve Amaç
- Kullanıcının talebi üzerine eski ve teknik yetersizlikler barındıran `https://www.nmgsondaj.com.tr` kurumsal web sitesinin modern dijital mühendislik platformu olarak sıfırdan baştan inşa edilmesi; yüksek performanslı delgi hesaplayıcısı, teknik ekipman kataloğu, interaktif teklif sihirbazı (RFQ), Firebase telemetrisi ve döner kütük SHA-256 yedekleme motoruyla güçlendirilerek canlıya alınması.

### Teknik Kararlar ve Mimari Değişiklikler
1. **Özgün Marka Kimliği & Logo (`assets/images/logo.svg`)**:
   - DTH çekiç tabanca ve karbür buton kesici geometrisi, çift yönlü dönen teknik kılavuz halkaları ve endüstriyel "NMG SONDAJ" tipografisiyle 1:1 vektörel SVG logo tasarlandı; `public/logo.svg`, `public/favicon.svg` ve `public/favicon.ico` ile senkronize edildi.
2. **İnteraktif Sondaj Penetrasyon & Hava Simülatörü (`src/lib/drillingEngine.js`)**:
   - Jeolojik formasyon sertliği (Soft, Medium, Hard, Very Hard), kuyu delgi çapı (mm), kompresör basıncı (Bar) ve derinlik parametreleriyle anlık ROP (m/saat), gereken CFM debisi, tahmini delgi süresi ve tabanca şaft önerisi hesaplayan matematiksel motor yazıldı.
3. **Teknik Ekipman Kataloğu & Anlık Arama**:
   - 4 ana grupta (Kaya Delgi, Su Sondajı, Kuyu Tahliyesi, DTH Tabanca/Bit) teknik çizim ve parametre tablolarıyla zenginleştirilmiş katalog oluşturuldu.
4. **Güvenli RFQ Teklif Motoru & Bot Kalkanı**:
   - Tek kullanımlık kriptografik matematiksel CAPTCHA, honeypot tuzağı ve XSS girdi sanitizasyonu ile korunmuş resmi RFQ teklif sihirbazı kodlandı.
5. **Firebase Telemetrisi & SHA-256 Yedekleme**:
   - `src/telemetry/firebaseLogger.js` ile Cloud Firestore REST entegrasyonu sağlandı.
   - `scripts/backupService.js` ile SHA-256 kriptografik özetli döner kütük yedekleme sistemi devreye alındı.
6. **Sıfır Tarayıcı Depolama (Zero LocalStorage)**:
   - Rule 16 uyarınca hiçbir `localStorage`, `sessionStorage` veya `indexedDB` kullanılmadı.

### Etkilenen Dosyalar ve Bileşenler
- [logo.svg](file:///Users/umut/mycodespaces/nmg-sondaj/assets/images/logo.svg)
- [drillingEngine.js](file:///Users/umut/mycodespaces/nmg-sondaj/src/lib/drillingEngine.js)
- [firebaseLogger.js](file:///Users/umut/mycodespaces/nmg-sondaj/src/telemetry/firebaseLogger.js)
- [backupService.js](file:///Users/umut/mycodespaces/nmg-sondaj/scripts/backupService.js)
- [lintCheck.js](file:///Users/umut/mycodespaces/nmg-sondaj/scripts/lintCheck.js)
- [build.js](file:///Users/umut/mycodespaces/nmg-sondaj/scripts/build.js)
- [serve.js](file:///Users/umut/mycodespaces/nmg-sondaj/scripts/serve.js)
- [index.html](file:///Users/umut/mycodespaces/nmg-sondaj/public/index.html)
- [style.css](file:///Users/umut/mycodespaces/nmg-sondaj/public/style.css)
- [app.js](file:///Users/umut/mycodespaces/nmg-sondaj/public/app.js)
- [nmgSondaj.test.js](file:///Users/umut/mycodespaces/nmg-sondaj/tests/nmgSondaj.test.js)
- [README.md](file:///Users/umut/mycodespaces/nmg-sondaj/README.md)
- [AGENTS.md](file:///Users/umut/mycodespaces/nmg-sondaj/AGENTS.md)
- [CLAUDE.md](file:///Users/umut/mycodespaces/nmg-sondaj/CLAUDE.md)
- [vercel.json](file:///Users/umut/mycodespaces/nmg-sondaj/vercel.json)
- [ci-cd.yml](file:///Users/umut/mycodespaces/nmg-sondaj/.github/workflows/ci-cd.yml)

### Mevcut Durum ve Doğrulama
- Derleme (`npm run build`), statik kalite denetimi (`npm run lint`) ve 10/10 otomatik birim testi (`npm test`) %100 başarıyla geçti.
- GitHub private reposu oluşturuldu ve kodlar pushlandı.
- Vercel dağıtımı `https://nmg-sondaj.vercel.app` alan adında canlıya alındı.

### Sıradaki Adımlar
- Müşteriden gelecek ilave CAD teknik çizimlerinin katalog ürünlerine PDF indirme bağlantısı olarak eklenmesi.
