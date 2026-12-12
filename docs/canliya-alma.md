# NMG Sondaj — Canlıya alma rehberi

Bu belge siteyi gerçek alan adında yayına alırken site sahibinin izleyeceği adımları anlatır. Yapılacak teknik düzeltmelerin listesi için `docs/yayin-oncesi-denetim.md` dosyasına bak.

Kural: Şifre, anahtar ve token değerlerini sohbete, belgeye ya da depoya yazma. Yalnızca Cloudflare panelinde gir.

Proje: Cloudflare Pages (`nmg-sondaj`), veritabanı D1 (`nmg-sondaj-db`), görseller R2 (`nmg-sondaj-media`).

## a) Cloudflare Pages ortam değişkenleri

Yol: Workers & Pages → `nmg-sondaj` → Settings → Environment variables. Production ve Preview için ayrı ayrı gir.

| Değişken | Zorunlu | Açıklama |
|---|---|---|
| `SESSION_SECRET` | Evet | En az 32 rastgele karakter önerilir (kod en az 16 karakter kabul eder). Üretmek için: `openssl rand -base64 48`. Yoksa RFQ ve yönetim girişi kapalı kalır (güvenli başarısızlık). |
| `ADMIN_PASSWORD` | Evet | Yönetim paneli girişi için şifre. Güçlü ve tek kullanımlık bir şifre seç. |
| `TURNSTILE_SITE_KEY` | Evet | Turnstile site anahtarı. Yeni alan adı için ayrı bir widget oluştur. |
| `TURNSTILE_SECRET_KEY` | Evet | Turnstile gizli anahtarı. `TURNSTILE_SITE_KEY` ile birlikte gir; biri eksikse CAPTCHA çalışmaz. |
| `RFQ_WEBHOOK_URL` | Hayır | Teklif talepleri için bildirim adresi. Boşsa bildirim gönderilmez. |

Turnstile widget'ı Cloudflare panelinde Turnstile bölümünden yeni alan adı (ve gerekirse `www`) için oluşturulur.

Değişkenleri değiştirdikten sonra projeyi yeniden dağıt (deployment), yoksa yeni değerler devreye girmez.

## b) Preview ortamı

`wrangler.toml` içindeki `[env.preview]` bölümü şu an production veritabanını (`nmg-sondaj-db`) ve production R2 kovasını (`nmg-sondaj-media`) gösteriyor. Preview'da yapılan bir test production verisini değiştirebilir. Bu nedenle preview için ayrı kaynak aç:

```
npx wrangler d1 create nmg-sondaj-db-preview
npx wrangler r2 bucket create nmg-sondaj-media-preview
npx wrangler d1 migrations apply nmg-sondaj-db-preview --remote
```

Sonra Pages panelinde Settings → Bindings bölümünde Preview için şunları bağla:

- D1: `DB` → `nmg-sondaj-db-preview`
- R2: `MEDIA_BUCKET` → `nmg-sondaj-media-preview`

Panel bağlamaları `wrangler.toml` değerlerinin üstüne çıkar. Yine de `[env.preview]` içindeki kimlikleri yeni kaynaklara göre güncellemek karışıklığı önler; bu değişikliği ayrı bir commit olarak yap.

Preview için `SESSION_SECRET`, `ADMIN_PASSWORD` ve Turnstile değerlerini de ayrı gir.

## c) D1 migrations

Dosyalar sırayla uygulanır:

1. `migrations/0001_catalog_admin.sql`
2. `migrations/0002_site_cms.sql`
3. `migrations/0003_product_videos.sql`
4. `migrations/0004_rfq_audit_security.sql`

Uyarı: `0003_product_videos.sql` `catalog_products` tablosuna `videos_json` sütununu ekler. Çalışma zamanındaki `ensureCmsSchema` da aynı sütunu ekliyor. Production'da bu sütun zaten varsa `0003` tekrar çalışırsa hata verir. Önce kontrol et:

```
npx wrangler d1 execute nmg-sondaj-db --remote --command "PRAGMA table_info(catalog_products);"
npx wrangler d1 migrations list nmg-sondaj-db --remote
```

- `videos_json` sütunu varsa `0003` zaten uygulanmış demektir. Migration'ı çalıştırma; sadece kayıt olarak işaretle:
  ```
  npx wrangler d1 execute nmg-sondaj-db --remote --command "INSERT INTO d1_migrations (name) VALUES ('0003_product_videos.sql');"
  ```
  İşaretlemeden önce `SELECT * FROM d1_migrations;` ile tablo yapısını kontrol et.
- Sütun yoksa normal uygulama:
  ```
  npx wrangler d1 migrations apply nmg-sondaj-db --remote
  ```

Her migration önce preview veritabanında denenir, sonra production'a uygulanır.

## d) Yedekleme

Haftada bir, production'ın tam yedeğini al:

```
npx wrangler d1 export nmg-sondaj-db --remote --output ./yedek/nmg-sondaj-db-YYYY-AA-GG.sql
```

R2 görselleri için haftalık kopya (örnek: `rclone` ile R2 uzak kaynağı tanımlıysa):

```
rclone sync r2:nmg-sondaj-media ./yedek/r2-media
```

Yedekleri Cloudflare dışında bir yerde tut (yerel disk, harici disk veya başka bir bulut hesabı). Cloudflare'de tek kopya bırakma.

Geri yükleme:

1. Yedek dosyasını preview veritabanına yükle ve sonucu kontrol et:
   ```
   npx wrangler d1 execute nmg-sondaj-db-preview --remote --file=./yedek/nmg-sondaj-db-YYYY-AA-GG.sql
   ```
2. Production'a yüklemeden önce mevcut veriyi de yedekle. Export dosyası tabloları ve verileri yeniden oluşturur; dolu bir veritabanına üst üste yüklemek çakışmaya yol açar.
3. R2 kopyasını geri almak için önce preview kovasına dene: `rclone copy ./yedek/r2-media r2:nmg-sondaj-media-preview`. `sync` hedefte yedekte olmayan dosyaları siler, bu yüzden `copy` kullan. Production kovasına ancak preview sonucu tamamsa uygula.

## e) Alan adı geçişi

1. Eski adresin kalan geçişlerini bul:
   ```
   grep -rn "sondaj.11hopem.com" public src functions tests --include=*.html --include=*.xml --include=*.txt --include=*.js
   ```
   Değiştirilecek dosyalar:
   - `public/index.html` (8 yer)
   - `public/urunler/index.html` (7 yer)
   - `public/sitemap.xml` (16 yer)
   - `public/robots.txt` (1 yer; `Sitemap:` satırı zaten var, alan adı sed ile güncellenir)
   - `src/telemetry/firebaseLogger.js` (1 yer)
   - `tests/adminPanel.test.js` (adres beklentisi varsa test de güncellenmeli)

2. Değiştir (macOS `sed` kullanımı; `<alan-adi>` yerine yeni alan adını yaz):
   ```
   sed -i '' 's/sondaj\.11hopem\.com/<alan-adi>/g' public/index.html public/urunler/index.html public/sitemap.xml src/telemetry/firebaseLogger.js
   ```
   `public/robots.txt` için aynı komutu çalıştır. `Sitemap:` satırı yoksa sonuna `Sitemap: https://<alan-adi>/sitemap.xml` satırını ekle.

3. `https://11hopem.com` bağlantısı (alt bilgideki "Created by 11Hopem" kredisi) değişmez. Komutla bu bağlantıya dokunma.

4. Pages → `nmg-sondaj` → Custom domains bölümünde `<alan-adi>` ve `www.<alan-adi>` ekle.

5. Kanonik adresi seç (örneğin `<alan-adi>`). Diğer adresi kanonik adrese 301 ile yönlendir. Bunu Rules → Redirect Rules ile yap.

6. Eski adres `sondaj.11hopem.com` için 301 yönlendirme: 11hopem.com alan adının bulunduğu Cloudflare bölgesinde Redirect Rules ile `sondaj.11hopem.com` isteklerini `https://<alan-adi>${uri.path}` adresine 301 ile yönlendir. Sorgu parametrelerini koru.

7. SSL/TLS → Edge Certificates → "Always Use HTTPS" açık olsun.

8. Kontrol:
   ```
   curl -I http://<alan-adi>/yonetim/
   ```
   Yanıt `301` ve `Location: https://...` olmalı.

## f) Önbellek ayarları

Canlı yanıtlar `public/_headers` ile uyuşmuyor. Örneğin `/site.js` yanıtında `max-age=14400` geliyor, videolar `immutable` olarak işaretleniyor. Geçişten önce:

1. Caching → Configuration → Browser Cache TTL bölümünde "Respect existing headers" seçili olsun.
2. Caching → Cache Rules listesini kontrol et; `public/_headers` ile çakışan kural varsa kaldır.
3. Geçişten sonra kontrol et:
   ```
   curl -I https://<alan-adi>/
   curl -I https://<alan-adi>/site.js
   curl -I https://<alan-adi>/assets/products/<dosya>-t.webp
   curl -I https://<alan-adi>/models/tricone-bit.glb
   curl -I https://<alan-adi>/katalog/nmg-el-kitabi-2014.pdf
   ```
   Her yanıtın `Cache-Control` değeri `public/_headers` dosyasındaki kurala uymalı.

## g) Cloudflare Web Analytics

Web Analytics beacon'ı (`static.cloudflareinsights.com`) mevcut CSP tarafından engelleniyor. İki seçenekten birini seç:

- Seçenek 1: Web Analytics'i bu alan adı için kapat. Kod değişikliği gerekmez.
- Seçenek 2: `public/_headers` içindeki CSP'ye ekle: `script-src` için `static.cloudflareinsights.com`, `connect-src` için `cloudflareinsights.com`. Bu değişiklik güvenlik ayarlarını genişletir; site sahibi onayıyla yapılmalı.

## h) WAF rate limit kuralı

Security → WAF → Rate limiting rules bölümünde iki kural oluştur:

- Yol `/api/admin/login`, metot POST: IP başına kısa sürede en fazla birkaç deneme, aşılırsa engelleme (örneğin 10 dakika).
- Yol `/api/rfq`, metot POST: IP başına dakikada sınırlı istek, aşılırsa engelleme.

Sayılar başlangıç değeridir; planınızın izin verdiği periyoda göre ayarla. Kuralı kurduktan sonra yanlış pozitif olup olmadığını yönetim girişi ve teklif formuyla denetle.

## i) Son kontrol listesi

- [ ] `SESSION_SECRET` (32+ karakter), `ADMIN_PASSWORD`, `TURNSTILE_SITE_KEY` ve `TURNSTILE_SECRET_KEY` production için girildi.
- [ ] Aynı değişkenler Preview için ayrı girildi.
- [ ] Preview D1 ve R2 kaynakları oluşturuldu ve Pages'te bağlandı.
- [ ] `PRAGMA table_info(catalog_products)` kontrol edildi; migration durumu `migrations list` ile doğrulandı.
- [ ] Production yedeği (D1 export ve R2 kopyası) alındı ve Cloudflare dışında saklandı.
- [ ] `sondaj.11hopem.com` geçişi tamamlandı; `grep` komutu eski adres için boş sonuç veriyor (test dosyası ve alt bilgi kredisi hariç).
- [ ] `robots.txt` içinde `Sitemap:` satırı var; `sitemap.xml` yeni adresleri gösteriyor.
- [ ] Custom domain eklendi, `www` yönlendirmesi kuruldu, eski adresten 301 yönlendirme çalışıyor.
- [ ] Always Use HTTPS açık; `curl -I http://<alan-adi>/yonetim/` 301 dönüyor.
- [ ] Önbellek başlıkları (`/`, `/site.js`, görseller, `.glb`, PDF) `public/_headers` ile uyumlu.
- [ ] Web Analytics kararı verildi (kapat veya CSP'yi genişlet).
- [ ] WAF rate limit kuralları aktif.
- [ ] Teklif formu (TR ve EN) gönderiliyor, Turnstile doğrulaması çalışıyor, yönetim girişi çalışıyor.
- [ ] `docs/yayin-oncesi-denetim.md` içindeki açık maddeler (`correctness-8`, `ui-9`, `performance-10`) yeni alan adına göre kapatıldı.
