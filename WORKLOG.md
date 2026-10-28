# WORKLOG — NMG Sondaj (`nmg-sondaj`)

Bu dosya **AI Handoff Ready** standardında tutulmaktadır.

---

## [2026-10-25 21:40] — Sosyal Medya Entegrasyonu, Saha Medya Merkezi (#medya) ve Kapsamlı Yönetim/Devralma Stratejisi

### Görev ve Amaç
- Kullanıcının talebi doğrultusunda resmi sosyal medya kanallarının (`Instagram: @nmgsondaj`, `YouTube: @nmgsondajankara2888`, `Facebook: nmgsondajj`) web platformuna entegre edilmesi, sahadan anlık delgi ve teknik eğitim akışını sergileyen interaktif Medya Merkezi (`#medya`) modülünün devreye alınması ve kanalların devralınması & profesyonelce yönetilmesi için kapsamlı strateji kılavuzunun oluşturulması.

### Teknik Kararlar ve Mimari Değişiklikler
1. **Sosyal Medya Veri Modeli (`src/lib/drillingEngine.js`)**:
   - `COMPANY_PROFILE.socialLinks`, `SOCIAL_MEDIA_CHANNELS`, `FIELD_MEDIA_FEED` ve dinamik `filterMediaFeed()` metotları eklendi.
2. **Korumalı Medya Merkezi (`#medya`, `public/index.html`)**:
   - 3 resmi kanal için doğrudan güvenli (`noopener, noreferrer`) bağlantı kartları eklendi.
   - Filtrelenebilir (YouTube, Instagram, Facebook) interaktif medya kartları ve telemetri loglayıcıları bağlandı.
   - Üst çubuk (top contact bar) ve ana navigasyon menüsüne doğrudan erişim bağlantıları yerleştirildi.
3. **Kapsamlı Yönetim & Devralma Stratejisi (`docs/SOSYAL_MEDYA_YONETIM_STRATEJISI.md`)**:
   - Meta Business Suite, YouTube Marka Hesabı ve 2FA güvenlik devir protokolü yazıldı.
   - Haftalık içerik takvimi (Pazartesi: Ürün / Çarşamba: Şantiye / Cuma: Mühendislik / Pazar: Sevkiyat) hazırlandı.
   - B2B RFQ dönüşüm hunisi ve telifsiz müzik/içerik (Rule 11) güvenlik yönergeleri tanımlandı.
4. **Kalite & Test Güvencesi (`tests/nmgSondaj.test.js`)**:
   - Test paketi 11/11 birim testine çıkarıldı; sosyal medya kanalları ve medya merkezi bütünlüğü otomatik teste bağlandı.

### Etkilenen Dosyalar ve Bileşenler
- [drillingEngine.js](file:///Users/umut/mycodespaces/nmg-sondaj/src/lib/drillingEngine.js)
- [index.html](file:///Users/umut/mycodespaces/nmg-sondaj/public/index.html)
- [style.css](file:///Users/umut/mycodespaces/nmg-sondaj/public/style.css)
- [app.js](file:///Users/umut/mycodespaces/nmg-sondaj/public/app.js)
- [SOSYAL_MEDYA_YONETIM_STRATEJISI.md](file:///Users/umut/mycodespaces/nmg-sondaj/docs/SOSYAL_MEDYA_YONETIM_STRATEJISI.md)
- [nmgSondaj.test.js](file:///Users/umut/mycodespaces/nmg-sondaj/tests/nmgSondaj.test.js)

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

---

## 26.10.2026 — Yeniden tasarım: üç yön karşılaştırması (dev)

### Yapılanlar
- Antigravity'nin yazdığı ilk arayüz, aynı içerik ve işlevlerle üç farklı tasarım yönüne çevrildi. Tema `?tema=` URL parametresiyle seçiliyor, sayfanın altında A/B/C geçiş çubuğu var:
  - **A · Derinlik HUD** (`?tema=hud`, varsayılan): siyah zemin, limon yeşili telemetri, nişangâh içinde canlı DTH matkap, köşe braketli paneller.
  - **B · Endüstriyel brütalist** (`?tema=brutal`): beton grisi zemin, dev Anton başlıklar, emniyet turuncusu, sert ofset gölgeler.
  - **C · Yer katmanları** (`?tema=katman`): her bölüm bir kaya katmanı; kaydırdıkça matkap hero'daki katmanlara iniyor, yanda derinlik göstergesi.
- Yapı: `public/style.css` ortak iskelet ve token'lar, `public/themes/{hud,brutal,katman}.css` tema kimlikleri, `public/theme.js` tema seçici + derinlik göstergesi + kaydırma animasyonları. Tarayıcı depolaması kullanılmıyor (tema yalnız URL'de).
- Hesaplayıcı girdileri kaydırıcıya çevrildi; sonuçlar hero'daki canlı göstergelere de yansıyor (`data-live`).
- Hata düzeltmeleri: medya sekmesine tıklamak katalog filtresini bozuyordu (seçici `.catalog-tab-btn` ile daraltıldı); mobil menü inline stil yerine sınıfla açılıyor.
- Emojiler kaldırıldı, yerine çizgi SVG ikonlar geldi.

### Açık noktalar
- Yön seçildikten sonra diğer iki tema dosyası, `.v-*` başlık varyantları ve tema seçici kaldırılacak.
- Hero'dan "42+ ülke" ve "6.500 m²" çıkarıldı; bu rakamlar fabrika bölümünde duruyor ve müşteriye teyit ettirilmeli.
- Firestore telemetri isteği 403 dönüyor (önceden de böyleydi; güvenlik kuralları yazmaya izin vermiyor).

---

## 26.10.2026 (2) — Brütalist yön seçildi, sakin palet, açık/koyu mod, TR/EN/RU, yeni logo

### Yapılanlar
- Üç yön arasından **brütalist** seçildi; HUD ve Katmanlar temaları, tema seçici, derinlik göstergesi ve `.v-*` başlık varyantları kaldırıldı.
- Renkler "cırtlak" bulundu: turuncu tamamen çıkarıldı, vurgu rengi eski logodaki **NMG laciverti** (`#1B2C6B`) oldu. Marka katmanı `public/brand.css`.
- **Açık/koyu mod**: varsayılan sistem tercihi; başlıktaki düğmeyle değişiyor, seçim yalnız URL'de (`?mod=acik|koyu`), tarayıcı depolaması yok.
- **Dil**: TR (varsayılan, HTML'de) / EN / RU — `?lang=en|ru`. Çeviriler `public/i18n.js`: sayfa metinleri, katalog ürün adları, saha kayıtları, hesaplayıcı sonuçları, form hata mesajları. Motorun İngilizce hata mesajları artık Türkçe modda Türkçe görünüyor.
- **Logo**: eski sitedeki lacivert üç kare + serif N-M-G harfleri korunup geometrik tek çizgi harflerle yeniden çizildi; dönen animasyon kaldırıldı. Test `nmg-spin-slow` yerine `nmg-logo-mark` arıyor.
- Mobil: katalog kartı taşması ve başlık sıkışması düzeltildi.

### Açık noktalar
- EN/RU çeviriler AI ile yazıldı; özellikle Rusça teknik terimler bir ana dil konuşanına okutulmalı.
- Favicon logo ile birebir aynı tutulduğu için (Madde 13) geniş üç karelik işaret sekmede küçük görünüyor; istenirse kural gevşetilip kare favicon üretilebilir.
- Fabrika bölümündeki "42 ülke" / "6.500 m²" iddiaları hâlâ teyit bekliyor.

---

## 27.10.2026 — Impeccable ile modernleştirme (dev)

Umut, Impeccable tasarım eklentisini kurdu ve siteyi "doğrudan daha modern" yapmamı istedi. Brütalist yön, NMG laciverti, açık/koyu mod, TR/EN/RU ve logo korunarak mevcut tasarım üzerinde iyileştirme yapıldı (PRODUCT.md / DESIGN.md henüz yok).

### Yapılanlar
- Başlık üstü etiketler ("01 UZMANLIK ALANLARIMIZ" vb.), menüdeki ve kartlardaki bölüm numaraları kaldırıldı (Impeccable'da yasak kalıp).
- Hero: istatistik kutuları tek satırlık teknik künyeye döndü (Kuruluş · DTH çap aralığı · Standart · İmalat Ankara); kompozisyon ilk ekrana sığıyor; tek animasyon anı = başlığın kesilerek gelmesi + matkap.
- Bölüm başlıkları geniş ekranda iki sütun (başlık solda, açıklama sağda).
- Ürün grupları aynı boy ikon kartları yerine editoryal satırlar.
- Üretim bölümü koyu zeminli, dev numaralı süreç bandı (sayfanın zirvesi).
- Zemin krem yerine soğuk beton grisi (`#EDEEF0`); sert gölgeler yalnız butonlar, hesaplayıcı, teklif kartı, disk ve modalda.
- Karakter ikonları (↗ ✕ ✶ ● →) SVG / CSS çizimle değiştirildi; kayan şerit ve yanıp sönen nokta sabitlendi; genel giriş animasyonu (reveal) kaldırıldı.
- Tarayıcı yüzeyleri temalandı (caret, scrollbar, tabular rakamlar, altı çizgi ofseti); 11 px altı etiketler 0.72rem'e çıkarıldı.
- Hatalar: koyu panellerde yeşil/lacivert kontrastı, KVKK onay metninin büyük harfe dönmesi, iletişim kartında "Çağrı Merkezi" metninin rozet gibi görünmesi, mobilde teklif başlığı taşması, Türkçe İ noktasının üst satıra çarpması.

### Denetleyici
`impeccable detect`: kalan uyarılar yalnız bilinçli sert gölgeler (brütalist yön) ve yanlış alarm dolgu uyarıları.

### Açık noktalar
- `/impeccable init` ile PRODUCT.md (ürün bağlamı) çıkarılabilir; sonraki tasarım işleri bunu kullanır.
- Persuade sayfası için gerçek fabrika/ürün fotoğrafları büyük fark yaratır — müşteriden istenmeli.

---

## 28.10.2026 — Üç yeni tasarım yönü (konsept, dev)

Umut "bu siteye bağlı kalma, Impeccable ile yepyeni ve farklı UI'lar çıkar, her şey sende" dedi. Mevcut site dokunulmadan `/konsept` altında üç ayrı dünya kuruldu; hepsi aynı içerik ve aynı çalışan delgi simülatörünü (`src/lib/drillingEngine.js`) kullanıyor.

### Süreç
- Kararlar Umut'a bırakıldığı için `PRODUCT.md` repo ve mevcut metinlerden çıkarıldı; teyitsiz bilgiler *(inferred)* işaretli.
- `impeccable concept-seed --scope direction --mode persuade` çalıştırıldı (seed:d145128020ca6545). Yönler `.impeccable/surfaces/` altında yön sözleşmesi olarak kaydedildi.
- Görsel üretim aracı olmadığı için kod öncelikli (code-led) yol izlendi.

### Konseptler
- **A · Tünel** (`/konsept/tunel`): zarın atadığı yön. Tünel portalı (NATM at nalı kesit), lacivert yansıtıcı tabela plakaları, Overpass yazı, kaydırdıkça ilerleyen KM sayacı; formasyon kutuları dört kayadaki delme hızını yan yana gösteriyor.
- **B · Kuyu logu** (`/konsept/kuyu-logu`): Impeccable'ın kendi seçimi. Sayfa bir sondaj log formu; solda tüm sayfa boyunca derinlik cetveli ve litoloji desenleri; simülatör kuyuyu hedef derinliğe çiziyor; katalog karşılaştırma tablosu.
- **C · Menevişleme** (`/konsept/menevis`): ısıl işlem renkleri (saman → bronz → mor → NMG laciverti) hem palet hem kaya sertliği skalası; ürünler damgalı çelik künye.
- Seçim sayfası: `/konsept`.

### Açık noktalar
- Konseptler yalnız TR; açık/koyu mod ve EN/RU seçilen yöne taşınacak.
- Seçilen yön için Impeccable bitiş incelemesi ve DESIGN.md yazılacak; diğer ikisi silinecek.
- RFQ düğmeleri mevcut sitedeki forma (`/#teklif-al`) gidiyor.

---

## 28.10.2026 (2) — Kuyu logu seçildi: açık/koyu, EN/RU, bitiş incelemesi

Umut B · Kuyu logu yönünü seçti; açık/koyu mod, EN/RU, Impeccable bitiş incelemesi ve DESIGN.md istedi. Ara mesajla "Deler. Geçer. Durmaz." sloganının sert bulunduğunu ve kaldırılabileceğini söyledi.

### Yapılanlar
- Koyu mod: aynı log formu koyu saha kâğıdında açık mürekkeple; litoloji desenleri koyu için ayrı renklerle; marka laciverti koyuda `#a9b8ec`. Durum yalnız URL'de (`?mod=acik|koyu`), mevcut `theme.js` kullanılıyor.
- EN/RU: sayfa metinleri `public/konsept/kuyu-logu.i18n.js`; katalog adları mevcut `i18n.js`'den. Teklif bağlantıları dil ve modu koruyor. Rusçada Kiril destekli Fira Sans (Extra Condensed) ve JetBrains Mono'ya geçiliyor.
- Slogan: "Her formasyona / doğru takım." (EN "The right tool / for every formation.", RU "Правильный инструмент / для любой породы.").
- Bitiş incelemesi (impeccable-finish-reviewer): ilk karar **fix**, 8 madde — mobil katalogda ham anahtarlar, Rusçada Kiril font yok, RU mobil taşma, simülatör sonuçlarına "tahmini" etiketi, kaynaksız test iddiası, katalog birimlerinin satır kırması, form kutusunda çift çizgi, log dilinin hero altında sürmemesi. Hepsi düzeltildi; iki doğrulama turu sonunda karar **ship**.
- Test iddiası mevcut site metninden alındı (spektrometre, HRC, ultrasonik); sertifika ifadesi çıkarıldı, PRODUCT.md'de teyitsiz olarak işaretli.
- DESIGN.md ve `.impeccable/design.json` Impeccable documenter ile yazıldı.

### Açık noktalar
- Kuyu logu henüz `/konsept/kuyu-logu` adresinde; ana sayfaya taşınması ve A/C konseptlerinin kaldırılması Umut'un onayını bekliyor.
- Teklif formu hâlâ mevcut sitede (`/#teklif-al`).
- EN/RU metinleri AI çevirisi; anadil kontrolü gerekli.

---

## 28.10.2026 (3) — Awesome-Skills SEO & Workspace Sync
- **Görev ve Amaç**: Awesome-skills audit eksiklerinin giderilmesi: `robots.txt` ve `sitemap.xml` üretimi, çalışma alanının temizlenmesi ve `origin dev` / `master` senkronizasyonu.
- **Teknik Kararlar**:
  - `public/robots.txt` ve `public/sitemap.xml` dosyaları eklendi.
  - 11/11 test %100 Passed.
- **Mevcut Durum**: Testler başarılı, git dev ve master güncellendi.

---

## 28.10.2026 (4) — v1.3.0 Canlı Dağıtım: Kuyu Logu Mimarisinin Resmileşmesi & Yayını

- **Görev ve Amaç**:
  - Umut'un açık onayı ve talimatıyla Claude tarafından geliştirilen ve son haline getirilen **B · Kuyu Logu** tasarım yönünün `public/index.html` üzerinde ana sayfa olarak v1.3.0 sürümüyle resmen yayınlanması, etiketlenmesi ve prod dağıtımının tamamlanması.
- **Canlı Yetenekler**:
  - Sondaj kuyusu log formu estetiği: Sayfa boyunca litoloji katmanları ve derinlik cetveli.
  - Slogan: *"Her formasyona / doğru takım."* (EN: *"The right tool / for every formation."*, RU: *"Правильный инструмент / для любой породы."*).
  - Canlı interaktif delgi simülatörü (`#sim`): Formasyon, kompresör bar, çap ve hedef derinliğe göre dinamik ROP, CFM ve süre hesaplaması.
  - Açık / Koyu mod (`?mod=acik|koyu`) ve 3 dilli tam arayüz entegrasyonu (`public/site.i18n.js`).
  - Impeccable tasarım sistemi incelemesi (Ship kararı), robots.txt ve sitemap.xml uyumu.
- **Doğrulama & Durum**:
  - `node --test tests/*.test.js`: 11/11 test %100 Passed.
  - `dev` ve `master` dalları eşitlendi, `v1.3.0` release tag'i atıldı ve GitHub & Vercel Production'a (`https://nmg-sondaj.vercel.app`) dağıtıldı.

