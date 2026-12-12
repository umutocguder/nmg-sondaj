/**
 * Created by 11Hopem
 * Copyright (c) 2026 11Hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

const COOKIE_NAME = 'nmg_admin';
const SESSION_TTL_SECONDS = 60 * 60 * 4; // 4 hours
const STATE_CHANGING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

/**
 * Builds a JSON HTTP response with no-store cache headers.
 * @param {unknown} data
 * @param {number} status
 * @param {Record<string, string>} extraHeaders
 * @returns {Response}
 */
export function jsonResponse(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      ...extraHeaders
    }
  });
}

/**
 * Parses HTTP Cookie header into key-value pairs.
 * @param {Request} request
 * @returns {Record<string, string>}
 */
export function parseCookies(request) {
  const header = request.headers.get('Cookie') || '';
  const cookies = {};
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    try {
      cookies[key] = decodeURIComponent(val);
    } catch {
      cookies[key] = val;
    }
  }
  return cookies;
}

/**
 * Reads a request body as text, returning null when it exceeds maxBytes (declared or streamed).
 * @param {Request} request
 * @param {number} maxBytes
 * @returns {Promise<string | null>}
 */
export async function readBodyCapped(request, maxBytes) {
  const declared = request.headers.get('Content-Length');
  if (declared !== null && Number(declared) > maxBytes) return null;
  if (!request.body) return '';
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let total = 0;
  let text = '';
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxBytes) {
      await reader.cancel();
      return null;
    }
    text += decoder.decode(value, { stream: true });
  }
  return text + decoder.decode();
}

/**
 * Constant-time string comparison using UTF-8 byte lengths.
 * @param {string} a
 * @param {string} b
 * @returns {boolean}
 */
export function timingSafeEqual(a, b) {
  const enc = new TextEncoder();
  const ba = enc.encode(String(a || ''));
  const bb = enc.encode(String(b || ''));
  const len = Math.max(ba.length, bb.length);
  let diff = ba.length ^ bb.length;
  for (let i = 0; i < len; i += 1) {
    diff |= (ba[i] || 0) ^ (bb[i] || 0);
  }
  return diff === 0;
}

function toBase64Url(bytes) {
  let bin = '';
  for (let i = 0; i < bytes.length; i += 1) {
    bin += String.fromCharCode(bytes[i]);
  }
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(str) {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4);
  const bin = atob(padded);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) {
    bytes[i] = bin.charCodeAt(i);
  }
  return bytes;
}

async function importHmacKey(secret) {
  return crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify']
  );
}

/**
 * Signs an admin session payload using HMAC-SHA256.
 * @param {Record<string, unknown>} payload
 * @param {string} secret
 * @returns {Promise<string>}
 */
export async function signSessionToken(payload, secret) {
  const body = {
    ...payload,
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS
  };
  const data = toBase64Url(new TextEncoder().encode(JSON.stringify(body)));
  const key = await importHmacKey(secret);
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(data));
  return `${data}.${toBase64Url(new Uint8Array(sig))}`;
}

/**
 * Verifies an HMAC-SHA256 signed session token and checks expiration.
 * @param {string} token
 * @param {string} secret
 * @returns {Promise<Record<string, unknown> | null>}
 */
export async function verifySessionToken(token, secret) {
  if (!token || !secret || !token.includes('.')) return null;
  const [data, sigStr] = token.split('.');
  if (!data || !sigStr) return null;
  try {
    const key = await importHmacKey(secret);
    const sigBytes = fromBase64Url(sigStr);
    const valid = await crypto.subtle.verify(
      'HMAC',
      key,
      sigBytes,
      new TextEncoder().encode(data)
    );
    if (!valid) return null;
    const decoded = JSON.parse(new TextDecoder().decode(fromBase64Url(data)));
    if (!decoded || typeof decoded.exp !== 'number' || decoded.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

/**
 * Builds the Set-Cookie header value for admin authentication.
 * @param {string} token
 * @param {Request} request
 * @param {number} maxAge
 * @returns {string}
 */
export function buildSessionCookie(token, request, maxAge = SESSION_TTL_SECONDS) {
  const isHttps = new URL(request.url).protocol === 'https:';
  const parts = [
    `${COOKIE_NAME}=${encodeURIComponent(token)}`,
    'HttpOnly',
    'SameSite=Strict',
    'Path=/',
    `Max-Age=${maxAge}`
  ];
  if (isHttps) parts.push('Secure');
  return parts.join('; ');
}

/**
 * Validates and sanitizes an image, video, or asset URL against XSS / protocol injection.
 * Allows relative /assets/ or /api/media/ paths and strict https:// URLs without quotes or whitespace.
 * @param {unknown} rawUrl
 * @param {number} [maxLen]
 * @returns {string}
 */
export function sanitizeSafeMediaUrl(rawUrl, maxLen = 400) {
  const val = String(rawUrl || '').replace(/[\t\r\n]/g, '').trim().slice(0, maxLen);
  if (!val || /["'<>\s\\]/.test(val)) return '';
  if (val.startsWith('//') || val.startsWith('/\\')) return '';
  if (val.startsWith('/assets/') || val.startsWith('/api/media/')) return val;
  if (val.startsWith('https://')) {
    try {
      const parsed = new URL(val);
      return parsed.protocol === 'https:' ? parsed.href.slice(0, maxLen) : '';
    } catch {
      return '';
    }
  }
  return '';
}

/**
 * Computes a short privacy-preserving SHA-256 hash of a client IP.
 * @param {Request} request
 * @param {string} [salt]
 * @returns {Promise<string>}
 */
export async function hashClientIp(request, salt = 'nmg-rate') {
  const ip = request.headers.get('CF-Connecting-IP')
    || request.headers.get('X-Forwarded-For')?.split(',')[0]?.trim()
    || 'unknown';
  const data = new TextEncoder().encode(`${salt}:${ip}`);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(digest)].slice(0, 12).map((b) => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Checks and updates a D1-backed sliding-window rate limit counter.
 * @param {Record<string, any>} db
 * @param {string} key
 * @param {number} maxAttempts
 * @param {number} windowSeconds
 * @param {number} lockSeconds
 * @param {{ increment?: boolean, reset?: boolean }} [options]
 * @returns {Promise<{ allowed: boolean, retryAfter: number }>}
 */
export async function checkRateLimit(db, key, maxAttempts, windowSeconds, lockSeconds, options = {}) {
  if (!db || typeof db.prepare !== 'function') return { allowed: false, retryAfter: 60 };
  const nowSec = Math.floor(Date.now() / 1000);
  try {
    if (options.reset) {
      await db.prepare('DELETE FROM login_rate_limits WHERE ip_hash = ?').bind(key).run();
      return { allowed: true, retryAfter: 0 };
    }
    if (!options.increment) {
      const row = await db.prepare(
        'SELECT attempts, first_attempt_at, locked_until FROM login_rate_limits WHERE ip_hash = ?'
      ).bind(key).first();
      if (row && Number(row.locked_until) > nowSec) {
        return { allowed: false, retryAfter: Number(row.locked_until) - nowSec };
      }
      return { allowed: true, retryAfter: 0 };
    }

    const row = await db.prepare(`
      INSERT INTO login_rate_limits (ip_hash, attempts, first_attempt_at, locked_until)
      VALUES (?1, 1, ?2, CASE WHEN 1 >= ?3 THEN ?2 + ?4 ELSE 0 END)
      ON CONFLICT(ip_hash) DO UPDATE SET
        attempts = CASE WHEN ?2 - first_attempt_at > ?5 THEN 1 ELSE attempts + 1 END,
        locked_until = CASE
          WHEN ?2 - first_attempt_at > ?5 THEN CASE WHEN 1 >= ?3 THEN ?2 + ?4 ELSE 0 END
          WHEN locked_until > ?2 THEN locked_until
          WHEN attempts + 1 >= ?3 THEN ?2 + ?4
          ELSE locked_until
        END,
        first_attempt_at = CASE WHEN ?2 - first_attempt_at > ?5 THEN ?2 ELSE first_attempt_at END
      RETURNING attempts, locked_until
    `).bind(key, nowSec, maxAttempts, lockSeconds, windowSeconds).first();
    if (!row) return { allowed: false, retryAfter: 60 };
    const lockedUntil = Number(row.locked_until || 0);
    if (lockedUntil > nowSec) {
      return { allowed: false, retryAfter: lockedUntil - nowSec };
    }
  } catch (err) {
    console.error('Rate limit DB failure', err);
    return { allowed: false, retryAfter: 60 };
  }
  return { allowed: true, retryAfter: 0 };
}

/**
 * Verifies strict same-origin on state-changing requests against sibling-subdomain CSRF.
 * @param {Request} request
 * @returns {boolean}
 */
export function hasValidSameOrigin(request) {
  const expected = new URL(request.url).origin;
  const origin = request.headers.get('Origin');
  return origin === expected;
}

/**
 * Returns the effective signing secret strictly from SESSION_SECRET (never falls back to ADMIN_PASSWORD).
 * @param {Record<string, unknown>} env
 * @returns {string}
 */
export function getSessionSecret(env) {
  const secret = String(env?.SESSION_SECRET || '');
  return secret.length >= 16 ? secret : '';
}

/**
 * Resolves an admin cookie to a live session: valid signature, admin role, a session id, and an unexpired admin_sessions row.
 * @param {Record<string, any>} env
 * @param {string} token
 * @param {string} secret
 * @returns {Promise<{ session: Record<string, unknown> | null, error?: boolean }>}
 */
export async function loadAdminSession(env, token, secret) {
  const session = await verifySessionToken(token, secret);
  if (!session || session.role !== 'admin' || typeof session.sid !== 'string' || !session.sid) {
    return { session: null };
  }
  if (!env?.DB || typeof env.DB.prepare !== 'function') return { session: null, error: true };
  try {
    const nowSec = Math.floor(Date.now() / 1000);
    const row = await env.DB.prepare(
      'SELECT sid FROM admin_sessions WHERE sid = ? AND expires_at > ?'
    ).bind(session.sid, nowSec).first();
    return { session: row ? session : null };
  } catch (err) {
    console.error('Admin session verification failed', err);
    return { session: null, error: true };
  }
}

/**
 * Verifies that the request carries a valid, unrevoked admin session cookie and strict Origin on writes.
 * @param {{ request: Request, env: Record<string, any> }} context
 * @returns {Promise<{ ok: boolean, response?: Response, session?: Record<string, unknown> }>}
 */
export async function requireAdmin(context) {
  const { request, env } = context;
  const password = String(env?.ADMIN_PASSWORD || '');
  const secret = getSessionSecret(env);
  if (!password || !secret) {
    return {
      ok: false,
      response: jsonResponse({ ok: false, error: 'Admin authentication is not configured.' }, 503)
    };
  }
  const cookies = parseCookies(request);
  const check = await loadAdminSession(env, cookies[COOKIE_NAME] || '', secret);
  if (check.error) {
    return {
      ok: false,
      response: jsonResponse({ ok: false, error: 'Session verification unavailable.' }, 503)
    };
  }
  const session = check.session;
  if (!session) {
    return {
      ok: false,
      response: jsonResponse({ ok: false, error: 'Unauthorized' }, 401)
    };
  }
  if (STATE_CHANGING_METHODS.has(String(request.method || 'GET').toUpperCase()) && !hasValidSameOrigin(request)) {
    return {
      ok: false,
      response: jsonResponse({ ok: false, error: 'Forbidden origin.' }, 403)
    };
  }
  return { ok: true, session };
}

/**
 * Records an awaited admin or security audit entry in D1 without sending data to third-party servers.
 * @param {Record<string, any>} env
 * @param {Request | null} request
 * @param {string} action
 * @param {Record<string, unknown>} [detail]
 */
export async function logAdminAudit(env, request, action, detail = {}) {
  if (!env?.DB || typeof env.DB.prepare !== 'function') return;
  try {
    const now = new Date().toISOString();
    const country = String(request?.cf?.country || '');
    const auditSecret = getSessionSecret(env);
    const ipHash = request && auditSecret ? await hashClientIp(request, `${auditSecret}:audit`) : '';
    await env.DB.prepare(`
      INSERT INTO admin_audit_logs (action, actor, country, ip_hash, detail_json, created_at)
      VALUES (?, 'admin', ?, ?, ?, ?)
    `)
      .bind(
        String(action || '').slice(0, 100),
        country.slice(0, 16),
        ipHash,
        JSON.stringify(detail || {}).slice(0, 2000),
        now
      )
      .run();
  } catch {
    // Do not crash caller if mock/older schema omits admin_audit_logs
  }
}

function safeJsonParse(raw, fallback) {
  try {
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

/**
 * Serializes a string or bilingual {tr, en} code field safely for D1 TEXT storage.
 * @param {unknown} rawCode
 * @returns {string}
 */
export function serializeCodeField(rawCode) {
  if (rawCode && typeof rawCode === 'object') {
    return JSON.stringify(rawCode);
  }
  return String(rawCode ?? '').trim().slice(0, 500);
}

/**
 * Parses a stored D1 code string back into string or bilingual {tr, en} object.
 * @param {unknown} rawCode
 * @returns {string | Record<string, string>}
 */
export function parseCodeField(rawCode) {
  const s = String(rawCode ?? '');
  if (s.startsWith('{') && s.endsWith('}')) {
    const parsed = safeJsonParse(s, null);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed;
    }
  }
  return s;
}

/**
 * Normalizes product or section video entries into validated bilingual objects.
 * @param {unknown} rawVideos
 * @returns {Array<{ url: string, poster: string, title: { tr: string, en: string } }>}
 */
export function normalizeProductVideos(rawVideos) {
  if (!Array.isArray(rawVideos)) return [];
  const out = [];
  for (const item of rawVideos) {
    if (!item) continue;
    const rawUrl = typeof item === 'string' ? item : item.url;
    const url = sanitizeSafeMediaUrl(rawUrl);
    if (!url) continue;
    const poster = typeof item === 'object' ? sanitizeSafeMediaUrl(item.poster) : '';
    const rawTitle = typeof item === 'object' ? item.title : '';
    let title;
    if (rawTitle && typeof rawTitle === 'object') {
      const tr = String(rawTitle.tr || '').trim().slice(0, 200);
      const en = String(rawTitle.en || '').trim().slice(0, 200) || tr;
      title = { tr, en };
    } else {
      const s = String(rawTitle || '').trim().slice(0, 200);
      title = { tr: s, en: s };
    }
    out.push({ url, poster, title });
    if (out.length >= 24) break;
  }
  return out;
}

/**
 * Normalizes a D1 catalog_products row into the frontend catalog product shape.
 * @param {Record<string, any>} row
 * @returns {Record<string, any>}
 */
export function rowToCatalogProduct(row) {
  const trName = String(row.name_tr || '').trim();
  const enName = String(row.name_en || '').trim() || trName;
  const rawTexts = safeJsonParse(row.text_json, []);
  const text = Array.isArray(rawTexts)
    ? rawTexts.map((entry) => {
        if (entry && typeof entry === 'object' && ('tr' in entry || 'en' in entry)) {
          const tr = String(entry.tr || '').trim();
          const en = String(entry.en || '').trim() || tr;
          return { tr, en };
        }
        const s = String(entry || '').trim();
        return { tr: s, en: s };
      }).filter((x) => x.tr || x.en)
    : [];

  const rawSpecs = safeJsonParse(row.specs_json, []);
  const specs = Array.isArray(rawSpecs)
    ? rawSpecs.map((pair) => {
        if (!Array.isArray(pair)) return null;
        const label = pair[0] && typeof pair[0] === 'object'
          ? pair[0]
          : { tr: String(pair[0] || ''), en: String(pair[0] || '') };
        const value = pair[1] && typeof pair[1] === 'object'
          ? pair[1]
          : { tr: String(pair[1] || ''), en: String(pair[1] || '') };
        return [label, value];
      }).filter(Boolean)
    : [];

  const rawVideos = safeJsonParse(row.videos_json, []);
  const videos = normalizeProductVideos(rawVideos);

  return {
    id: String(row.id),
    cat: String(row.cat),
    code: parseCodeField(row.code),
    name: { tr: trName, en: enName },
    cols: safeJsonParse(row.cols_json, {}),
    text,
    specs,
    imgs: safeJsonParse(row.imgs_json, []),
    caps: safeJsonParse(row.caps_json, []),
    videos,
    related: safeJsonParse(row.related_json, []),
    tables: [],
    lists: [],
    feats: [],
    _custom: true,
    _updatedAt: row.updated_at || ''
  };
}

/**
 * Normalizes a D1 catalog_categories row into the catalog category shape.
 * @param {Record<string, any>} row
 * @returns {Record<string, any>}
 */
export function rowToCatalogCategory(row) {
  const trName = String(row.name_tr || '').trim();
  const enName = String(row.name_en || '').trim() || trName;
  const trIntro = String(row.intro_tr || '').trim();
  const enIntro = String(row.intro_en || '').trim() || trIntro;
  const cols = safeJsonParse(row.cols_json, []);
  const featuredIds = safeJsonParse(row.featured_ids_json, []);

  return {
    id: String(row.id),
    name: { tr: trName, en: enName },
    intro: { tr: trIntro, en: enIntro },
    img: String(row.img || '').trim(),
    cols: Array.isArray(cols) ? cols : [],
    featuredIds: Array.isArray(featuredIds) ? featuredIds.map(String) : [],
    sortOrder: Number.isFinite(Number(row.sort_order)) ? Number(row.sort_order) : 0,
    isHidden: Number(row.is_hidden) === 1,
    _custom: true,
    _updatedAt: row.updated_at || ''
  };
}

/**
 * Merges static catalog.json data with D1 product overrides, deletions, and category settings.
 * @param {Record<string, any>} baseCatalog
 * @param {Array<Record<string, any>>} rows
 * @param {Array<Record<string, any>>} [categoryRows]
 * @param {{ includeHidden?: boolean, productOrderByCat?: Record<string, Array<string>> }} [options]
 * @returns {Record<string, any>}
 */
export function mergeCatalogWithOverrides(baseCatalog, rows = [], categoryRows = [], options = {}) {
  const baseProducts = Array.isArray(baseCatalog?.products) ? baseCatalog.products : [];
  const baseCats = Array.isArray(baseCatalog?.cats) ? baseCatalog.cats : [];
  const includeHidden = Boolean(options?.includeHidden);
  const rowMap = new Map();
  const deletedIds = new Set();

  for (const row of rows) {
    if (!row || !row.id) continue;
    if (Number(row.is_deleted) === 1) {
      deletedIds.add(String(row.id));
    } else {
      rowMap.set(String(row.id), row);
    }
  }

  const mergedProducts = [];
  const seenIds = new Set();

  for (const base of baseProducts) {
    if (deletedIds.has(base.id)) {
      seenIds.add(base.id);
      continue;
    }
    const override = rowMap.get(base.id);
    if (override) {
      const converted = rowToCatalogProduct(override);
      mergedProducts.push({
        ...base,
        ...converted,
        tables: base.tables || [],
        lists: base.lists || [],
        feats: base.feats || [],
        _overridden: true
      });
    } else {
      mergedProducts.push(base);
    }
    seenIds.add(base.id);
  }

  const newRows = rows
    .filter((r) => r && r.id && !seenIds.has(r.id) && Number(r.is_deleted) !== 1)
    .sort((a, b) => Number(a.sort_order || 0) - Number(b.sort_order || 0));

  if (newRows.length) {
    mergedProducts.unshift(...newRows.map(rowToCatalogProduct));
  }

  // Merge category overrides and custom categories
  const catRowMap = new Map();
  for (const crow of categoryRows || []) {
    if (crow?.id) catRowMap.set(String(crow.id), crow);
  }

  const seenCats = new Set();
  const allCats = [];
  baseCats.forEach((base, idx) => {
    seenCats.add(base.id);
    const override = catRowMap.get(base.id);
    if (override) {
      const converted = rowToCatalogCategory(override);
      allCats.push({
        ...base,
        name: converted.name.tr ? converted.name : base.name,
        intro: converted.intro.tr ? converted.intro : base.intro,
        img: override.img !== undefined && override.img !== null ? converted.img : base.img,
        cols: converted.cols.length ? converted.cols : base.cols,
        featuredIds: converted.featuredIds,
        sortOrder: Number.isFinite(Number(override.sort_order)) ? Number(override.sort_order) : idx * 10,
        isHidden: converted.isHidden,
        _overridden: true
      });
    } else {
      allCats.push({
        ...base,
        featuredIds: Array.isArray(base.featuredIds) ? base.featuredIds : [],
        sortOrder: idx * 10,
        isHidden: false
      });
    }
  });

  const customCats = (categoryRows || [])
    .filter((crow) => crow?.id && !seenCats.has(String(crow.id)))
    .map((crow, idx) => {
      const converted = rowToCatalogCategory(crow);
      return {
        ...converted,
        cols: converted.cols.length ? converted.cols : [
          { key: 'code', label: { tr: 'Model / kod', en: 'Model / code' } },
          { key: 'size', label: { tr: 'Ölçü', en: 'Size' } }
        ],
        sortOrder: Number.isFinite(Number(crow.sort_order)) ? Number(crow.sort_order) : 1000 + idx * 10
      };
    });

  allCats.push(...customCats);
  allCats.sort((a, b) => a.sortOrder - b.sortOrder);

  // Mark featured products per category and prioritize them in product order
  const featuredRankByCat = new Map();
  for (const c of allCats) {
    if (Array.isArray(c.featuredIds) && c.featuredIds.length) {
      featuredRankByCat.set(c.id, new Map(c.featuredIds.map((pid, idx) => [String(pid), idx])));
    }
  }

  const orderMapByCat = new Map();
  if (options?.productOrderByCat && typeof options.productOrderByCat === 'object') {
    for (const [cid, list] of Object.entries(options.productOrderByCat)) {
      if (Array.isArray(list) && list.length) {
        orderMapByCat.set(String(cid), new Map(list.map((pid, idx) => [String(pid), idx])));
      }
    }
  }

  let finalProducts = mergedProducts.map((p) => {
    const rankMap = featuredRankByCat.get(p.cat);
    const rank = rankMap?.get(p.id);
    return rank !== undefined ? { ...p, _featured: true, _featuredRank: rank } : p;
  });

  if (featuredRankByCat.size > 0 || orderMapByCat.size > 0) {
    const customOrdered = [];
    const defaultFeatured = [];
    const defaultRegular = [];
    for (const p of finalProducts) {
      if (orderMapByCat.has(p.cat)) {
        customOrdered.push(p);
      } else if (p._featured) {
        defaultFeatured.push(p);
      } else {
        defaultRegular.push(p);
      }
    }
    defaultFeatured.sort((a, b) => (a._featuredRank ?? 9999) - (b._featuredRank ?? 9999));

    if (orderMapByCat.size > 0) {
      const byCatBuckets = new Map();
      for (const p of customOrdered) {
        if (!byCatBuckets.has(p.cat)) byCatBuckets.set(p.cat, []);
        byCatBuckets.get(p.cat).push(p);
      }
      const orderedCustomFlat = [];
      for (const c of allCats) {
        const bucket = byCatBuckets.get(c.id);
        if (!bucket) continue;
        const posMap = orderMapByCat.get(c.id);
        bucket.sort((a, b) => {
          const ra = posMap.has(a.id) ? posMap.get(a.id) : Number.MAX_SAFE_INTEGER;
          const rb = posMap.has(b.id) ? posMap.get(b.id) : Number.MAX_SAFE_INTEGER;
          return ra - rb;
        });
        orderedCustomFlat.push(...bucket);
      }
      finalProducts = [...defaultFeatured, ...orderedCustomFlat, ...defaultRegular];
    } else {
      finalProducts = [...defaultFeatured, ...defaultRegular];
    }
  }

  const visibleCatSet = new Set(allCats.filter((c) => !c.isHidden).map((c) => c.id));
  if (!includeHidden) {
    finalProducts = finalProducts.filter((p) => visibleCatSet.has(p.cat));
  }

  const countsByCat = new Map();
  for (const p of finalProducts) {
    countsByCat.set(p.cat, (countsByCat.get(p.cat) || 0) + 1);
  }

  const cats = (includeHidden ? allCats : allCats.filter((c) => !c.isHidden)).map((c) => ({
    ...c,
    count: countsByCat.get(c.id) || 0,
    ...(includeHidden && orderMapByCat.has(c.id) ? { hasCustomOrder: true } : {})
  }));

  return {
    ...baseCatalog,
    cats,
    products: finalProducts
  };
}

/**
 * Sanitizes a string into a URL-safe lowercase slug.
 * @param {string} raw
 * @returns {string}
 */
export function slugify(raw) {
  const map = { ç: 'c', ğ: 'g', ı: 'i', İ: 'i', ö: 'o', ş: 's', ü: 'u', Ç: 'c', Ğ: 'g', Ö: 'o', Ş: 's', Ü: 'u' };
  const replaced = String(raw || '')
    .split('')
    .map((ch) => map[ch] || ch)
    .join('')
    .toLowerCase();
  return replaced
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
}

/**
 * Reads the real image type and pixel size from the file bytes (never trusts the browser's MIME type).
 * Supports PNG, JPEG and WebP (VP8, VP8L, VP8X). Returns null for anything else.
 * @param {Uint8Array} b
 * @returns {{ type: 'image/png'|'image/jpeg'|'image/webp', ext: string, width: number, height: number } | null}
 */
export function imageInfo(b) {
  const u32be = (i) => ((b[i] << 24) | (b[i + 1] << 16) | (b[i + 2] << 8) | b[i + 3]) >>> 0;
  const ascii = (i, n) => String.fromCharCode(...b.subarray(i, i + n));
  if (b.length >= 24 && b[0] === 0x89 && ascii(1, 3) === 'PNG') {
    return { type: 'image/png', ext: 'png', width: u32be(16), height: u32be(20) };
  }
  if (b.length >= 4 && b[0] === 0xff && b[1] === 0xd8) {
    let i = 2;
    while (i + 9 < b.length) {
      if (b[i] !== 0xff) { i += 1; continue; }
      const marker = b[i + 1];
      const len = (b[i + 2] << 8) | b[i + 3];
      // SOF0..SOF15 except DHT (C4), JPG (C8) and DAC (CC) carry the frame size
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
        return { type: 'image/jpeg', ext: 'jpg', width: (b[i + 7] << 8) | b[i + 8], height: (b[i + 5] << 8) | b[i + 6] };
      }
      if (len < 2) return null;
      i += 2 + len;
    }
    return null;
  }
  if (b.length >= 30 && ascii(0, 4) === 'RIFF' && ascii(8, 4) === 'WEBP') {
    const chunk = ascii(12, 4);
    if (chunk === 'VP8 ') return { type: 'image/webp', ext: 'webp', width: ((b[27] << 8) | b[26]) & 0x3fff, height: ((b[29] << 8) | b[28]) & 0x3fff };
    if (chunk === 'VP8L') {
      return { type: 'image/webp', ext: 'webp', width: 1 + (((b[22] & 0x3f) << 8) | b[21]), height: 1 + (((b[24] & 0x0f) << 10) | (b[23] << 2) | ((b[22] & 0xc0) >> 6)) };
    }
    if (chunk === 'VP8X') return { type: 'image/webp', ext: 'webp', width: 1 + (b[24] | (b[25] << 8) | (b[26] << 16)), height: 1 + (b[27] | (b[28] << 8) | (b[29] << 16)) };
  }
  return null;
}

/**
 * Inspects container header bytes to verify real MP4, QuickTime MOV, or WebM video files.
 * @param {Uint8Array} b
 * @returns {{ type: 'video/mp4'|'video/quicktime'|'video/webm', ext: 'mp4'|'mov'|'webm' } | null}
 */
export function videoInfo(b) {
  if (!b || b.length < 12) return null;
  const ascii = (i, n) => String.fromCharCode(...b.subarray(i, i + n));
  if (ascii(4, 4) === 'ftyp') {
    const brand = ascii(8, 4);
    if (brand === 'qt  ') {
      return { type: 'video/quicktime', ext: 'mov' };
    }
    return { type: 'video/mp4', ext: 'mp4' };
  }
  if (b[0] === 0x1a && b[1] === 0x45 && b[2] === 0xdf && b[3] === 0xa3) {
    return { type: 'video/webm', ext: 'webm' };
  }
  return null;
}
