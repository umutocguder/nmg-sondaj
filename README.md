<!-- Created by 11Hopem -->
# NMG Sondaj — Tanıtım Sitesi

NMG Sondaj Malzemeleri (Ankara) için ürün kataloğu, sondaj hızı ve hava ihtiyacı hesaplayıcısı ve teklif formu. Türkçe, İngilizce ve Rusça.

- **Taslak:** https://sondaj.11hopem.com
- **Firmanın bugünkü sitesi:** https://www.nmgsondaj.com.tr
- **Teknoloji:** HTML, CSS, sade JavaScript modülleri.

## Çalıştırma

```bash
npm start        # derler ve yerelde açar
npm run lint
npm test
npm run build
npm run backup   # data/backups/
```

## Nerede ne var

| Dosya | İş |
|---|---|
| `public/index.html`, `public/site.js` | Sayfa, katalog, hesaplayıcı, form |
| `public/site.i18n.js`, `public/i18n.js` | Üç dildeki metinler |
| `public/theme.js` | Açık/koyu görünüm ve dil (`?mod=`, `?lang=`) |
| `src/lib/drillingEngine.js` | Hesaplar, teklif numarası, form doğrulama |

## Notlar

- Tarayıcıda kalıcı veri tutulmaz (`localStorage` kullanılmaz).
- Hesaplayıcı tahmin verir; kesin değer için firmanın teknik ekibi esastır.

---
<a href="https://11hopem.com"><picture><source media="(prefers-color-scheme: dark)" srcset="public/assets/11hopem-on-dark.svg"><img src="public/assets/11hopem-on-light.svg" alt="Created by 11Hopem" width="194"></picture></a>

Copyright (c) 2026 11Hopem. Tüm hakları saklıdır.
