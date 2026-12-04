# Yayın öncesi denetim — doğrulanmış bulgular (04.12.2026)

57 doğrulanmış bulgu, 10 reddedildi. Düzeltilenler: 3D modeller ve görsel yükleme (commit 7d52b7b).

## [critical] correctness-1: Quote (RFQ) form never sends the request to any server
- Dosya: `/Users/umut/mycodespaces/nmg-sondaj/public/site.js`
- Düzeltme: Add functions/api/rfq.js (POST, reuse the same validateRfqRequest logic on the server, and do not trust the client captcha or honeypot result). Add a migration migrations/0003_rfq.sql creating an rfq_requests table with the drillingEngine record fields, and bind D1 in wrangler.toml if not already bound. Optionally send a notification to sales from the handler. In site.js, make the submit handler async, await fetch('/api/rfq', {method:'POST', headers JSON, body: result.record}), and only on res.ok set $('rfqCode') from the server response, reset the form and show the receipt. On failure, show an error via showError, keep the form data, and do not reset. Keep the telemetry call as-is. Add a no

## [high] security-2: RFQ quote form discards every submitted lead; no server endpoint exists
- Dosya: `public/site.js`:192
- Düzeltme: 1) Add migrations/0003_rfq.sql: CREATE TABLE rfq_requests (id INTEGER PRIMARY KEY AUTOINCREMENT, rfq_code TEXT UNIQUE NOT NULL, full_name, company_name, email, phone, product_category, target_diameter_mm REAL, target_depth_meters REAL, project_notes, kvkk_consent INTEGER NOT NULL CHECK (kvkk_consent = 1), status TEXT NOT NULL DEFAULT 'PENDING_ENGINEERING_REVIEW', created_at TEXT NOT NULL, ip_hash TEXT). 2) Add functions/api/rfq.js (POST only): re-run the same validation server-side (move validateRfqRequest into functions/_lib so both sides share it), reject a non-empty honeypot, verify a Cloudflare Turnstile token against the secret via siteverify (the captcha in the browser is not a control

## [high] security-4: Visitor telemetry, RFQ company names and admin audit logs go, unauthenticated, to a hardcoded third-party Firebase project
- Dosya: `src/telemetry/firebaseLogger.js`:7
- Düzeltme: Minimal correct fix. (a) Remove client telemetry from the public bundle: delete the logTelemetryEvent imports and calls in public/site.js (line 14 and 192-196), public/dth3d.js and public/tricone3d.js (line 14 and all calls); delete public/src/telemetry/firebaseLogger.js and drop it from scripts/backupService.js and scripts/lintCheck.js lists. If analytics is wanted later, add it first-party with a consent gate. (b) Make the admin audit trustworthy: add a D1 migration for an admin_audit_log table and write it with await inside the handler before the response (login.js, products.js, media.js, categories.js, site-config.js); remove logCloudAudit from adminUtils.js and stop sending audit data t

## [high] correctness-2: Saving a product in admin erases English text, specs, captions, columns and related links
- Dosya: `/Users/umut/mycodespaces/nmg-sondaj/public/yonetim/admin.js`
- Düzeltme: Two-part minimal fix. (a) functions/api/admin/products.js: when body.related is not an array, reuse the existing row's related_json (SELECT it first) instead of writing []. (b) public/yonetim/admin.js submit: send text, specs, cols and caps as {tr, en} objects, taking en from the loaded product by index when the TR string is unchanged, and pass product.related through in the payload. The server already accepts object entries (products.js lines 158-190). Add a node --test case that saves an edit and checks EN values and related survive.

## [high] correctness-3: Hard-deleting a custom category silently removes its products from the public catalog
- Dosya: `/Users/umut/mycodespaces/nmg-sondaj/functions/api/admin/categories.js`
- Düzeltme: In functions/api/admin/categories.js, inside the `if (hard && !baseCat)` branch and before the DELETE, count products in that category using the already loaded merged data: const n = merged.products.filter((p) => p.cat === id).length; if (n > 0) return jsonResponse({ ok: false, error: `Bu kategoride ${n} ürün var; önce ürünleri başka kategoriye taşıyın.` }, 409). This matches the docstring. Optionally add the product count to the cms-admin.js confirm text. The UI already shows the server error via showToast in the catch block.

## [high] correctness-4: catalog_products and media_assets exist only in a migration nothing applies; failures are silent on the public site
- Dosya: `/Users/umut/mycodespaces/nmg-sondaj/functions/_lib/cmsUtils.js`
- Düzeltme: Before go-live, run `npx wrangler d1 migrations apply nmg-sondaj-db --remote` against production (migrations_dir is already set in wrangler.toml) and add the same command as a gated deploy step in CI, with CLOUDFLARE_API_TOKEN as a secret. Add a runbook line in README for this. Optional code hardening: in functions/api/catalog.js catch, log the error with console.error so the fallback is visible. Consider making media.js and the products upsert fail loudly with a clear 503 when the table is missing. Do not copy the DDL into ensureCmsSchema unless you also want a second source of truth to maintain, since migrations/0001 is already the canonical schema.

## [high] correctness-5: Visitor, RFQ and admin events are POSTed unauthenticated to a Firestore project with a different id
- Dosya: `/Users/umut/mycodespaces/nmg-sondaj/public/src/telemetry/firebaseLogger.js`
- Düzeltme: Minimal correct fix: delete the browser telemetry calls (site.js:192-196 and the logTelemetryEvent calls in dth3d.js and tricone3d.js), delete the import of firebaseLogger.js there, and replace logCloudAudit in functions/api/admin/* and functions/_lib/adminUtils.js with a D1 insert or a console-free no-op so nothing goes to hopem-software-cloud. Remove the unused firebaseLogger.js and its entries in scripts/backupService.js and scripts/lintCheck.js. If analytics is wanted later, use an operator-owned project and disclose it in the KVKK text. Re-check with grep for "hopem" and "firestore.googleapis" before go-live.

## [medium] security-3: Admin login has no rate limiting or lockout (brute force of the single admin password)
- Dosya: `functions/api/admin/login.js`:35
- Düzeltme: Add a Cloudflare Rate Limiting rule for path /api/admin/login (for example 5 requests per minute per IP, with a block or managed challenge on exceed), which needs no code change. Optionally add a per-IP failure counter in D1 or KV with exponential backoff. Do not add a hard server-side password length check at login, because it would lock out the existing password. Instead, document the 20+ character random password requirement in the deploy notes. Also set SESSION_SECRET separately from ADMIN_PASSWORD so a password leak does not also allow session forgery. Keep the timingSafeEqual compare.

## [medium] security-6: Stored XSS: product and category image URLs are interpolated into src attributes without escaping
- Dosya: `public/catalog.js`:261
- Düzeltme: Minimal correct fix in one place: make thumb() and full() return HTML-escaped values, since every caller uses them only inside src="..." attributes: `const thumb = (src) => esc(...)` equivalent, i.e. wrap each return with esc(), or apply esc() at each src interpolation (catalog.js lines 120, 129, 144, 155, 203, 241, 262, 264; handbook.js lines 116, 121, 130 and the same helper in any other host). esc() escapes & < > " which is sufficient for a double-quoted attribute. Add server-side defense in depth in products.js sanitizeImageList and categories.js sanitizeCategoryImage: parse with new URL(val), require protocol https: (or a relative path starting with / and not //), and reject values cont

## [medium] security-7: Admin text overrides are stored as raw HTML and inserted with innerHTML on the public site
- Dosya: `functions/_lib/cmsUtils.js`:182
- Düzeltme: Minimal correct fix, in two parts. (1) Server side, in normalizeTextOverrides, keep only a whitelist of markup: strip everything except b, i, em, strong, br, and a[href] limited to https:, mailto:, tel:, or / (drop all other attributes, including on* handlers and style). Do the same for span, which may carry no attributes. Do this sanitization for hero.title as well, and reject raw "<span" passthrough when the string has attributes. (2) Client side, in site.i18n.js:436-438 and site-cms.js:94-107, run the value through a DOMParser-based sanitizer with the same whitelist before innerHTML, so content already stored before the fix is also neutralized. Where a key is plain text (no markup needed)

## [medium] security-16: Dev server reads files outside public/ via unnormalized paths (dev-only)
- Dosya: `scripts/serve.js`:35
- Düzeltme: In scripts/serve.js, replace lines 36-37 with: const filePath = path.resolve(PUBLIC_DIR, relPath); then add directly after: if (filePath !== PUBLIC_DIR && !filePath.startsWith(PUBLIC_DIR + path.sep)) { res.writeHead(404, { 'Content-Type': 'text/plain' }); return res.end('Not Found'); }. Change line 62 to server.listen(PORT, '127.0.0.1', () => ...). Optionally decodeURIComponent the path inside a try/catch that returns 400 on malformed input. Add a node --test case that requests /../scripts/serve.js with curl --path-as-is and expects 404 (or the index fallback, not the file body).

## [medium] correctness-6: Deleting an image leaves dangling references in category and custom-section images
- Dosya: `/Users/umut/mycodespaces/nmg-sondaj/functions/api/admin/media.js`
- Düzeltme: In onRequestDelete, before the R2 delete, look up references and refuse with 409 listing where the image is used, instead of deleting. Check: `SELECT id FROM catalog_categories WHERE img = ?` with targetUrl, and `SELECT value_json FROM site_settings WHERE key = 'layout' AND value_json LIKE ?` with `%${targetUrl}%`. If any match, return jsonResponse({ ok:false, error:'Fotoğraf kategori/özel bölümde kullanılıyor: ...' }, 409). Optionally also clear those references the same way the product loop does. Add a short test for the 409 path. Shortcut to note in code: LIKE scan is substring-based, same as the existing product check.

## [medium] correctness-8: Production domain is hard-coded in 17 places and must be changed for the real domain
- Dosya: `/Users/umut/mycodespaces/nmg-sondaj/public/index.html`
- Düzeltme: Before launch, replace the string https://sondaj.11hopem.com with the real domain in exactly these four files (14 occurrences): public/index.html, public/urunler/index.html, public/robots.txt and public/sitemap.xml. Leave the footer credit link https://11hopem.com untouched. Then grep the public/ folder for 11hopem to confirm only the credit link remains, and fetch /robots.txt and /sitemap.xml to check the new host. Optional follow-up: have scripts/build.js read one SITE_URL value and substitute it, so the domain is set in one place. A plain search-and-replace is enough for this launch.

## [medium] correctness-10: 3D viewer stays on the loading text forever if WebGL is unavailable
- Dosya: `/Users/umut/mycodespaces/nmg-sondaj/public/dth3d.js`
- Düzeltme: In public/dth3d.js, make the viewer binding a `let` and guard construction: `let viewer; try { viewer = new DthHammerViewer(canvas, {...same callbacks...}); } catch (err) { console.error(err); if (loadingEl) loadingEl.textContent = t.error; return; }`. Apply the same change to the `new TriconeBitViewer` call in public/tricone3d.js (around line 492). The `return` keeps the later handlers from referencing an uninitialized `viewer` (TDZ ReferenceError on click). Optional: rely on this catch alone rather than a separate WebGL probe, since the throw is the signal. Add a one-line comment saying WebGL can be unavailable.

## [medium] correctness-12: Admin login has no rate limit and session tokens cannot be revoked
- Dosya: `/Users/umut/mycodespaces/nmg-sondaj/functions/api/admin/login.js`
- Düzeltme: Minimal correct fix, in order: (a) adminUtils.js:172-174 change getSessionSecret to return only String(env?.SESSION_SECRET || ''), and make login.js and requireAdmin return 503 when it is empty (login.js already does this via the !secret check). Update tests/adminPanel.test.js lines 79 and 90 to include SESSION_SECRET, and set SESSION_SECRET as a Cloudflare secret before deploy, since a missing secret locks the admin out. Existing sessions are invalidated, which is acceptable. (b) Add a Cloudflare rate-limiting rule on POST /api/admin/login (for example 5 requests per minute per IP, with a block). This is dashboard configuration, not code, so it must be applied manually and cannot be verifie

## [medium] ui-1: Product list thumbnails load full-size photos (up to 1351x1800)
- Dosya: `public/catalog.js`
- Düzeltme: In public/catalog.js thumb() add: if (src.startsWith('/assets/products/')) return src.replace(/\.webp$/i, '-t.webp'); (keep the existing /assets/catalog/ rule). In public/handbook.js thumb() (lines 82-86) make it identical to catalog.js: add the same /assets/products/ branch and replace the unconditional `${src}.webp` with the extension-aware rule from catalog.js:93 (return src unchanged if it already ends in .webp/.png/.jpg/.jpeg). Optionally, for ct-main-img at catalog.js:262, emit srcset with the full image plus a ~800px variant and width/height attributes, which avoids layout shift. Add a node --test case that asserts thumb('/assets/products/dga517gt-01.webp') === '/assets/products/dga51

## [medium] ui-3: Admin 'Çıkış Yap' (logout) button is visible on the login screen
- Dosya: `public/yonetim/index.html`
- Düzeltme: Add one global rule at the top of public/yonetim/admin.css: '[hidden] { display: none !important; }'. This fixes the logout button, #adm-ed-delete, #adm-ed-live-link and #adm-cat-ed-delete together, and the other hidden panels are not affected. Also wire up or remove #adm-cat-ed-delete (its handler is missing) so it is not a dead control. Verify at 375px that the login screen shows no 'Çıkış Yap' and that the new-product editor shows no 'Katalogdan Çıkar' or 'Sitede Gör'.

## [medium] ui-4: Quote-form captcha answer has no label; the question is not associated with the input
- Dosya: `public/index.html`
- Düzeltme: In public/index.html line 375, add aria-live="polite" to <span class="q" id="captchaQuestion">. On line 379, add aria-describedby="captchaQuestion" to <input id="rfqCaptchaAnswer">. Do not add a second label; the existing for= label stays. Optionally append the question to the label text, but aria-describedby is enough. Verify with a screen reader or an accessibility-tree check that the input announces the question.

## [medium] ui-5: Text field boundaries fail WCAG 1.4.11 (3:1 non-text contrast)
- Dosya: `public/base.css`
- Düzeltme: In public/base.css line 361, change the input underline to border-bottom: 1px solid var(--rule-strong) (or 2px for more margin). This affects only the quote form inputs and gives about 9.2:1 light and 7.1:1 dark. Leave the --rule token alone, since it styles many decorative table and grid rules across the site. Do not change .ct-search (already compliant), and do not claim the dark-mode value is #2e4a62 in the fix.

## [medium] ui-8: 3D viewers block page scrolling on phones (touch-action: none)
- Dosya: `public/dth3d.css`
- Düzeltme: In dth3d.js (after line 102) and tricone3d.js (after line 121), when the device is touch-first, start with rotation disabled and let the page scroll: if (matchMedia('(pointer: coarse)').matches) { this.controls.enabled = false; this.canvas.style.touchAction = 'pan-y'; } Add a small "Döndürmek için dokunun" button that sets controls.enabled = true and canvas.style.touchAction = 'none'. Re-disable on a tap outside the canvas or after a timeout. The CSS-only change (touch-action: pan-y in dth3d.css) is not enough because OrbitControls writes touchAction inline. Keep the existing pointerdown/pointerup click-vs-drag logic unchanged.

## [medium] ui-9: Canonical, OG, hreflang, sitemap and robots all hard-code sondaj.11hopem.com
- Dosya: `public/index.html`
- Düzeltme: Replace only the sondaj.11hopem.com host with the final domain in public/index.html (lines 18-24, 34-35, 92), public/urunler/index.html (lines 16-21), public/sitemap.xml (both loc entries) and public/robots.txt (line 5). Do not touch the https://11hopem.com creator/credit links in the footers. Verify with: grep -rn "sondaj.11hopem.com" public (should return nothing) and confirm the footer credit links are unchanged. Better long-term: a single build-time or Pages Function value for the origin, but for a static site a targeted replace is the minimal correct fix.

## [medium] performance-1: Homepage eagerly downloads 19 handbook photos (2.13 MB at 1400 px)
- Dosya: `public/handbook.js`
- Düzeltme: Add loading="lazy" to the img() helper at public/handbook.js:68, keeping width/height (the CSS aspect-ratio rule keeps layout stable). This matches the IntersectionObserver deferral pattern already used in public/lazy3d.js. For the byte savings, which lazy loading alone does not provide, export 800 px webp variants at the same aspect ratio and update the SIZES map (handbook.js:63) to the new dimensions, so width/height stay consistent. Also correct friction-weld in SIZES to its real 1200x719 ratio, or to the variant's actual size.

## [medium] performance-2: Homepage (and catalog) downloads the full 510 KB catalog on every visit, uncached
- Dosya: `public/handbook.js`
- Düzeltme: Keep one endpoint, but make the response lighter and cacheable at the browser level. In functions/api/catalog.js, replace 'no-store' with 'Cache-Control: public, max-age=60, stale-while-revalidate=300' (set this on the response object for this route only, not in jsonResponse globally, since admin routes need no-store). Browser caching works with max-age on non-extension URLs; s-maxage only helps at Cloudflare's edge if a Cache Rule is configured, so do not rely on it alone. Drop cache:'no-store' from handbook.js:93 and catalog.js:380 (leave site-cms.js alone unless it has the same issue). Optionally add a ?view=home query that returns only cats, figures and products with id, cat, name, code,

## [medium] performance-3: Product lists and detail strips load full 1351x1800 photos instead of the existing -t thumbnails
- Dosya: `public/catalog.js`
- Düzeltme: In public/catalog.js thumb() add before the last line: if (src.startsWith('/assets/products/')) return src.replace(/\.webp$/, '-t.webp'); Apply the same line to thumb() in public/handbook.js (lines 82-86), which covers the featured product cards at handbook.js:130. Keep full() unchanged for the detail main image and the lightbox. Before going live, add a generator step or a build check that every /assets/products/*.webp has a -t.webp, so new uploads do not 404. Optional: a 900 px variant for the detail main image, since it is displayed at 380 px tall. Handbook images need no change for this finding.

## [low] security-5: CSP allows any https script and inline/eval code, so it gives no XSS protection
- Dosya: `public/_headers`:6
- Düzeltme: In public/_headers (and keep root _headers in sync, or update tests/nmgSondaj.test.js if it is removed): script-src 'self' https://cdn.jsdelivr.net 'sha256-...' for the inline script at index.html:51, the inline script at marka-sunumu/index.html:287 and the importmap at index.html:78 (compute hashes, do not use 'unsafe-inline' or 'unsafe-eval'). First move the two inline event-handler attributes (i18n.js:169 onclick, index.html:135 onsubmit) to addEventListener, since hashes do not cover them. Add style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: https:; object-src 'none'; base-uri 'self'; form-action 'self'; 

## [low] security-8: Admin sessions cannot be revoked; the signing secret falls back to the admin password
- Dosya: `functions/_lib/adminUtils.js`:172
- Düzeltme: 1) In getSessionSecret, return only env.SESSION_SECRET and treat a missing or short (under 32 chars) value as unconfigured, so login and requireAdmin return 503 (fail closed). Before deploying, set SESSION_SECRET to 32+ random bytes in Cloudflare Pages. Update tests/adminPanel.test.js lines 79 and 90, which log in with ADMIN_PASSWORD only, to also pass SESSION_SECRET. 2) Lower SESSION_TTL_SECONDS to 4 hours (2 to 4h as suggested). 3) For real revocation, add a random sid to the token, store it in a D1 table on login, delete it on logout, and check it in verifySessionToken callers. This is a larger change and can wait until after launch. Priority: step 1 first, then step 2.

## [low] security-9: Missing HSTS, Permissions-Policy and cross-origin isolation headers
- Dosya: `public/_headers`:1
- Düzeltme: 1) In Cloudflare dashboard, enable SSL/TLS > Edge Certificates > Always Use HTTPS (and HSTS there if preferred). 2) In functions/api/admin/login.js, at the top of onRequestPost, reject plaintext: if (new URL(request.url).protocol !== 'https:') return jsonResponse({ ok: false, error: 'HTTPS required.' }, 403); (and optionally make buildSessionCookie always add Secure). 3) In public/_headers under /*, add: Strict-Transport-Security: max-age=31536000; includeSubDomains (add preload only after testing all subdomains serve HTTPS); Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(); Cross-Origin-Opener-Policy: same-origin; Cross-Origin-Resource-Policy: same-site. 4) Delete or

## [low] security-10: Three.js is loaded from jsDelivr with no integrity check (and Google Fonts CSS is unpinned)
- Dosya: `public/index.html`:78
- Düzeltme: Vendor the exact files: copy node_modules/three/build/three.module.js and the examples/jsm subtree used by dth3d.js and tricone3d.js (OrbitControls, GLTFLoader, libs/meshopt_decoder.module.js, environments/RoomEnvironment.js, plus their relative imports such as utils/BufferGeometryUtils.js) to public/vendor/three/ at 0.174.0. Keep the directory structure so relative imports resolve. Change the importmap in public/index.html to "three": "/vendor/three/build/three.module.js" and "three/examples/jsm/": "/vendor/three/examples/jsm/". Verify in a browser or with a headless fetch that every import resolves. Optionally add a Cache-Control header for /vendor/* in _headers. Do not claim the CSP narro

## [low] security-13: No CSRF token or Origin check on state-changing admin routes; SameSite=Strict is the only defence
- Dosya: `functions/_lib/adminUtils.js`:159
- Düzeltme: In functions/_lib/adminUtils.js requireAdmin, after the session check passes, for POST/PUT/PATCH/DELETE: const expected = new URL(request.url).origin; const origin = request.headers.get('Origin'); if (origin !== expected) return {ok:false, response: jsonResponse({ok:false,error:'Forbidden origin.'},403)}. Use strict equality with the request's own origin, not Sec-Fetch-Site: same-site, which sibling subdomains satisfy. Reject a missing Origin on state-changing methods as well, since all browser admin-panel POSTs send it. Add a unit test that a POST with Origin of a sibling host gets 403 and one with the admin origin passes. Separately, before go-live, confirm no dangling or takeover-prone su

## [low] security-17: Internal error messages are returned to the client
- Dosya: `functions/api/admin/products.js`:316
- Düzeltme: In functions/api/admin/products.js, replace the catch body at line 315-316 with: console.error('admin product delete failed', err); return jsonResponse({ ok: false, error: 'Failed to delete product.' }, 500); (keep the existing logCloudAudit flow unchanged). No other handler needs changing, since no other admin handler has this pattern.

## [low] security-18: CI workflow has no explicit permissions block and actions are pinned to tags
- Dosya: `.github/workflows/ci-cd.yml`:1
- Düzeltme: Add a top-level block to ci-cd.yml: `permissions:` with `contents: read`, placed after the `on:` block. Add `with: persist-credentials: false` to the actions/checkout@v4 step. Optionally pin actions to full commit SHAs, which is hardening only and not required for this risk. Nothing else in the workflow needs write access.

## [low] correctness-7: Canonical and hreflang contradict each other for the English view, and /urunler/ has no alternates
- Dosya: `/Users/umut/mycodespaces/nmg-sondaj/public/index.html`
- Düzeltme: Minimal fix that avoids restructuring: make the canonical per language on both pages and add reciprocal hreflang on urunler. Make the canonical href dynamic in the page JS, or simply set it server-side. Then add hreflang tr/en/x-default and list the ?lang=en URLs in sitemap.xml. A proper fix is /en/ as a separate path (with a pre-rendered or statically built English page), so each language has its own canonical URL. Do not rely on ?lang= for indexable English content.

## [low] correctness-9: English users see Turkish RFQ validation and CAPTCHA messages
- Dosya: `/Users/umut/mycodespaces/nmg-sondaj/public/i18n.js`
- Düzeltme: In public/i18n.js, add these to DICTIONARY.en, copying the existing tr strings' meaning: 'err.Full name must be at least 3 characters.': 'Full name must be at least 3 characters.'; 'err.Valid email address is required.': 'Please enter a valid email address.'; 'err.Valid phone number is required (min 10 digits).': 'Please enter a valid phone number (at least 10 digits).'; 'err.Too many failed verification attempts. Please wait.': 'Too many failed attempts. Please wait a moment.'; 'err.CAPTCHA challenge expired or invalid.': 'The security check expired or is invalid.'; 'err.Incorrect CAPTCHA answer.': 'The security check answer is incorrect.'; 'err.Automated bot submission rejected.': 'Automat

## [low] correctness-11: CAPTCHA and lockout are client-side only and provide no bot protection
- Dosya: `/Users/umut/mycodespaces/nmg-sondaj/public/src/lib/drillingEngine.js`
- Düzeltme: When the RFQ endpoint is built, make it a Pages Function (for example functions/api/rfq.js) that: (a) verifies a Cloudflare Turnstile token server-side with the secret key; (b) rejects a non-empty honeypot server-side; (c) rate-limits per IP via a Cloudflare rate-limiting rule or a D1/KV counter; (d) validates and sanitizes all fields again on the server. In site.js, POST the form with the Turnstile token and stop treating the a+b CAPTCHA as security (drop expectedAnswer from the returned object, or remove the client CAPTCHA entirely). Keep the client check only as UX. Separately, add the actual fetch in the submit handler, since the current handler never sends the form contents.

## [low] correctness-13: A single failed group fetch is cached as a rejected promise and never retried
- Dosya: `/Users/umut/mycodespaces/nmg-sondaj/public/tech.js`
- Düzeltme: In public/tech.js replace loadGroup (lines 55-58) with:

async function loadGroup(id) {
  if (!loaded.has(id)) {
    const p = fetch(`${DATA}${id}.json`).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); });
    loaded.set(id, p);
    p.catch(() => loaded.delete(id));
  }
  return loaded.get(id);
}

This evicts a failed group so the next open retries, and also turns HTTP error responses into a clear failure. Leave fillTopic's catch as is. Verification: after a forced failure (e.g. a blocked request for one G##.json), reopen the topic after restoring the network and confirm the content loads.

## [low] correctness-14: Browser telemetry always labels events as 'local'
- Dosya: `/Users/umut/mycodespaces/nmg-sondaj/public/src/telemetry/firebaseLogger.js`
- Düzeltme: Replace line 88 in public/src/telemetry/firebaseLogger.js with a hostname check against the real live domain, which is set once the domain is known: `environment: typeof location !== 'undefined' && location.hostname === 'YOUR-LIVE-DOMAIN' ? 'production' : 'local',`. Optionally add a one-line comment saying the domain constant must be updated at go-live. Do not rely on process.env in browser code. A build-time constant works too but needs a build step this static site does not have. No test is strictly needed for a one-line change.

## [low] correctness-15: Typing an existing base product id as a new product silently overwrites that product
- Dosya: `/Users/umut/mycodespaces/nmg-sondaj/functions/api/admin/products.js`
- Düzeltme: The suggested server-only check is wrong as written. Edits also send the existing id (admin.js:705 with readOnly ed-id), so rejecting every existing id would break editing. Minimal correct fix: in admin.js, send a flag such as isNew: !!isNew in the payload (the isNew value is already in scope at admin.js:309). In products.js, when body.isNew is true and the slugified id already exists in the base catalog (loadBaseCatalog) or in catalog_products (any is_deleted value, since restore should go through the restore branch), return 409 with a clear Turkish message such as "Bu kimlik zaten mevcut; düzenlemek için listeden seçin." Optionally keep the restore branch for soft-deleted ids. Add a small 

## [low] correctness-16: New products are appended in reverse of their sort order
- Dosya: `/Users/umut/mycodespaces/nmg-sondaj/functions/_lib/adminUtils.js`
- Düzeltme: In functions/_lib/adminUtils.js replace line 409 `mergedProducts.unshift(rowToCatalogProduct(row));` with `mergedProducts.push(rowToCatalogProduct(row));`. The sort on line 406 already gives ascending order, push keeps it, and it matches the "Append" comment. Optionally add an assertion to tests/adminPanel.test.js with two new products (sort_order -10 and 0) checking that the -10 product comes before the 0 product and both come after the static products. Not verified by running tests (read-only task).

## [low] correctness-17: Malformed percent sequences in a media key crash the handler with a 500
- Dosya: `/Users/umut/mycodespaces/nmg-sondaj/functions/api/media/[[key]].js`
- Düzeltme: In functions/api/media/[[key]].js, wrap the decode in try/catch and return the existing 400 response: replace line 19 with `let decoded; try { decoded = decodeURIComponent(String(seg || '')); } catch { return new Response('Invalid media key.', { status: 400 }); }`. Keep the rest of the validation unchanged. Optionally add a node --test case that calls onRequestGet with params.key = ['products','x','100%.webp'] and asserts status 400 instead of a thrown error. Leave the Pages decoding question open: the fix is correct whether or not params are pre-decoded.

## [low] correctness-18: Hard-delete and restore responses do not match what happened
- Dosya: `/Users/umut/mycodespaces/nmg-sondaj/functions/api/admin/products.js`
- Düzeltme: In onRequestDelete, return 400 when hard is requested for a base product (`if (hard && baseProduct) return jsonResponse({ ok: false, error: 'Base products cannot be permanently deleted.' }, 400);` before the soft path). In onRequestPost restore, use the D1 result, `const r = await ...run(); if (!r.meta?.changes) return jsonResponse({ ok: false, error: 'Product not found.' }, 404);`, and collapse the duplicated if/else into one UPDATE. Optional: have the admin UI show the returned message on failure. Skipped: no test or server run; the fix is minimal and safe. Risk: none known beyond checking that D1 run() exposes meta.changes in this runtime.

## [low] correctness-19: Non-hashed /assets/* files are cached for one year
- Dosya: `/Users/umut/mycodespaces/nmg-sondaj/public/_headers`
- Düzeltme: In public/_headers (and the root _headers copy, which is redundant), change the /assets/* rule to "Cache-Control: public, max-age=86400, must-revalidate" (one day with revalidation), or "public, max-age=0, must-revalidate" to match the other rules if you accept an ETag round trip per load. Keep immutable only for hashed or versioned names, such as the random-key /api/media/* responses at functions/api/media/[[key]].js:44, which are already correct. Optional: remove the duplicate root _headers so the two copies cannot drift.

## [low] correctness-20: Custom section CTA accepts protocol-relative URLs
- Dosya: `/Users/umut/mycodespaces/nmg-sondaj/functions/_lib/cmsUtils.js`
- Düzeltme: In sanitizeCustomSection (functions/_lib/cmsUtils.js ~line 101), strip control characters first and reject a second leading slash or backslash: const ctaUrl = String(raw.ctaUrl || '').replace(/[\t\r\n]/g, '').trim().slice(0, 300); then require !/^[\/\\]{2}/.test(ctaUrl) in addition to the existing prefix check (or simply drop '/' prefix matching in favor of /^\/(?![\/\\])/). Add a unit test in tests/adminPanel.test.js with '//host.example', '/\\host.example', and '/\t/host.example' expecting ctaUrl ''.

## [low] correctness-21: Local server returns HTTP 200 index.html for missing assets, and running it rewrites public/
- Dosya: `/Users/umut/mycodespaces/nmg-sondaj/scripts/serve.js`
- Düzeltme: In scripts/serve.js, replace the fallback at lines 42-44 so only extensionless routes fall back to index.html and missing files return 404:
if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
  if (path.extname(relPath)) { res.writeHead(404, { 'Content-Type': 'text/plain' }); return res.end('Not found'); }
  filePath = path.join(PUBLIC_DIR, 'index.html');
}
Separate the build from the server: delete the import at line 11 and the buildProject() call at line 18, and change package.json "start" to "node scripts/build.js && node scripts/serve.js". Keep "pretest" as is. Optionally add a test that fetches a nonexistent .js path and asserts 404. Check that /data/catalog.json and 

## [low] ui-6: Wide tables are only horizontally scrollable with the mouse, and overflow cuts off columns
- Dosya: `public/base.css`
- Düzeltme: Minimal: in guide.js mmInHtml (and the .gd-tables wrappers if needed) give the .table-wrap tabindex="0", role="region" and aria-label (the table caption text), plus a right-edge scroll cue with a background gradient on .table-wrap using background-attachment: local. Do not add the card layout: it already exists below 720px in base.css. Optionally apply the same tabindex/role to the catalog .ct-table wrapper.

## [low] ui-7: Product pages skip heading level (H1 then H3)
- Dosya: `public/catalog.js`
- Düzeltme: In public/catalog.js lines 229, 235, 238, 281 and 285, change the section-title <h3> tags to <h2>. In public/catalog.css line 66, change `.ct-block h3` to `.ct-block h2` (or `.ct-block :is(h2, h3)`) so the visual size stays the same. Optionally check that no global `h2` rule in the site stylesheet changes margins on these elements. Verify with a heading outline check on /urunler/?u=dth-cekic-cs30 and /urunler/?u=dth-bit-105-dhd340.

## [low] ui-10: Several touch targets are under 24x24 px on mobile
- Dosya: `public/index.html`
- Düzeltme: Minimal, in public/base.css only: add `.top-prod a, .top-cta .btn { min-height: 24px; }` (or min-height: 40px to fill the header slot), `.lang a { min-width: 24px; min-height: 24px; box-sizing: border-box; }` inside the 720px and 480px blocks (base.css:423-424, :470-471), and `footer a { display: inline-block; min-height: 24px; line-height: 24px; }` for the footer links. Do not change the catalog list (no failing links there). Confirm with a 375px measurement after the change.

## [low] ui-11: English page shows Turkish 'Üstten Bakış' on the tricone view button until the viewer loads
- Dosya: `public/tricone3d.js`
- Düzeltme: Add data-t="tricone3d.faceView" to the button at public/index.html:228 (the button text is already set to the Turkish string there). Add 'tricone3d.faceView': 'Üstten Bakış' to the tr table and 'tricone3d.faceView': 'Face View' to the en table in public/site.i18n.js (near the existing tricone3d.* keys at lines 177-180 and 358-361). Optionally add 'tricone3d.isoView' for symmetry, but it is not needed for the initial render because the button only shows the face label until toggled. Keep updateViewButton() as is, so the toggled label still comes from UI_TEXT. Do not rely on this alone to fix the no-WebGL case; that needs the viewer init to be guarded separately.

## [low] ui-12: No WebGL fallback: viewer stays on 'YÜKLENİYOR…' forever and controls do nothing
- Dosya: `public/tricone3d.js`
- Düzeltme: In public/tricone3d.js initTricone3dSection (around line 482) and public/dth3d.js initDth3dSection (around line 415), wrap only the viewer construction in try/catch. On catch, set loadingEl.textContent = t.error, hide the canvas and the control panel (or add a class), and return. Keep the .GLB download link visible, since it is static HTML. Optionally add a console.warn in the catch. Leave the existing onError path for GLB load failures unchanged.

## [low] ui-13: 3D viewer status and canvas are not exposed to assistive tech
- Dosya: `public/index.html`
- Düzeltme: In public/index.html, add role="status" to #tricone3d-loading (line 218) and #dth3d-loading (line 269). On both canvases (lines 217 and 268) add role="img" and keep aria-label. In public/tricone3d.js and public/dth3d.js, next to each explodeOut.textContent update (tricone3d.js:502 and :552, dth3d.js:435 and :475), also set explodeInput.setAttribute('aria-valuetext', `${pct}%`). Use the same value in the reset path. No other files need changes.

## [low] ui-14: Leftover Russian string in calculator copy (dead code)
- Dosya: `public/guide.js`
- Düzeltme: Remove the third (Russian) argument from every pick() call in public/guide.js, not only line 59 (about 83 call sites; the function signature is pick(tr, en)). Alternatively, if Russian is planned, add a ru key to pick and the lang set, then keep the strings. Verify with: grep -n "pick(" public/guide.js and grep -nP "[\x{0400}-\x{04FF}]" public/guide.js (should return nothing after the cleanup). No behavior change expected, so the existing node --test suite is the regression check.

## [low] ui-15: Unverified superlative in English homepage copy
- Dosya: `public/site.i18n.js`
- Düzeltme: Before launch, have the owner confirm the "first in Türkiye" claim with evidence. If it cannot be backed, soften both strings: TR line 60 and EN line 201, e.g. TR "Türkiye'de sürtünme kaynağı ile API standartlarında tij üreten firmalardan biriyiz." and EN "One of the few Turkish makers of API drill pipe by friction welding." Apply the same change to any admin override that already stores this key (hb.weldText in the CMS), since overrides take precedence over the dictionary at runtime.

## [low] ui-16: No web app manifest and no custom 404 page
- Dosya: `public/index.html`
- Düzeltme: Add public/404.html with its own doctype, viewport and the same head links and header/footer markup as index.html, plus links to / and /urunler/. Cloudflare Pages serves it automatically with a 404 status, so no config change is needed. Add public/site.webmanifest with name "NMG Sondaj", short_name "NMG Sondaj", icons pointing to /apple-touch-icon.png (180x180) and /favicon.svg (type image/svg+xml), theme_color "#f4f7f8", background_color "#f4f7f8" and display "standalone". Then add <link rel="manifest" href="/site.webmanifest"> to the head of index.html and urunler/index.html. Optionally add a .webmanifest MIME entry in _headers if Pages serves it with the wrong type. Verify with curl -I ht

## [low] performance-4: Static cache rules force revalidation of all JS/CSS and leave models and data unmanaged
- Dosya: `public/_headers`
- Düzeltme: Low priority, not a launch blocker. If you want the gain: (a) give the viewer GLBs and tech JSON a version query (e.g. '/models/dth-hammer.glb?v=20261204c') or leave them alone; (b) only then add '/models/*' and '/data/*' rules with 'public, max-age=3600, must-revalidate'; (c) keep /*.js and /*.css as they are unless a build step that content-hashes or enforces ?v= bumps is added, then use max-age=31536000 immutable with versioned URLs. Also delete the unused root /_headers copy so the two files cannot drift. Not verified: the Cloudflare Pages default Cache-Control for paths with no rule, which decides whether /models and /data are actually unmanaged today.

## [low] performance-8: Font and head CSS are render-blocking; three.js stack is unminified (3D visit only)
- Dosya: `public/index.html`
- Düzeltme: Minimal correct fix: (a) In public/index.html importmap, point 'three' and its core at the minified pair from the same pinned version (three@0.174.0). Confirm first that build/three.module.min.js or an equivalent minified module exists for that version, since only three.core.min.js was verified (200, 97 KB gzip). Keep the version pinned and the 'three/examples/jsm/' mapping unchanged. Test that OrbitControls, GLTFLoader and RoomEnvironment still load. (b) For fonts, either leave Google Fonts as is (the impact is small) or self-host the three families as woff2 with font-display: swap and drop unused weights, then remove the third-party links. Do not both self-host and keep the Google link. (c

## [low] performance-10: 10.4 MB catalogue PDF with no compression or range/cache policy
- Dosya: `public/katalog/nmg-el-kitabi-2014.pdf`
- Düzeltme: 1) Compress the PDF only after visually checking output: e.g. gs -sDEVICE=pdfwrite -dPDFSETTINGS=/ebook (or qpdf plus image downsampling) and confirm that the technical drawings and tables stay legible; keep the original as a backup. 2) Add a header rule in public/_headers and _headers: "/katalog/*" then "  Cache-Control: public, max-age=3600, must-revalidate" (not immutable). Use a versioned filename (e.g. nmg-el-kitabi-2026.pdf) if a long max-age is wanted later. Note: whether Cloudflare Pages serves Range requests for the PDF was not verified here.

## [low] performance-11: A few images lack intrinsic dimensions (layout shift risk)
- Dosya: `public/tech.js`
- Düzeltme: Minimal: in public/tech.js:140 add the intrinsic size, `width="1100" height="1556"` (verify all files in public/assets/tech share this size first), or set `.tk-img img { aspect-ratio: 1100 / 1556; }` in tech.css. For CMS, add `aspect-ratio: 4 / 3; height: auto;` to `.cms-custom-media img` in base.css:508 (object-fit: contain is already set, so letterboxing stays on white) and keep max-height 360px, or store and emit width/height on upload. Verify with a CLS check after an image opens and after a CMS section with an image loads.

## [low] performance-12: Outside this dimension: 3D telemetry calls use the wrong signature (noted for the reviewer)
- Dosya: `public/src/telemetry/firebaseLogger.js`
- Düzeltme: Minimal fix: at all 13 call sites in public/tricone3d.js and public/dth3d.js, change logTelemetryEvent('X', {...}) to logTelemetryEvent('telemetry_logs', 'X', {...}). Do this in the shared module instead if you prefer: make the function accept (eventName, eventData) and default the collection. Either way, update the existing unit test call (it already uses the 3-argument form). To cut the per-click writes, skip or throttle the 3D viewer events, or drop them entirely if they are not used for analytics. Set environment from the hostname rather than process.env. Make the unit test use a dry-run flag or a stubbed fetch so tests do not write to production.
