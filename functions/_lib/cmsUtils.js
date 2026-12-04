/**
 * Created by 11Hopem
 * Copyright (c) 2026 11Hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

import { slugify } from './adminUtils.js';

export const DEFAULT_SECTIONS = [
  { id: 'giris', label: 'Giriş & Kuyu Simülatörü (Hero)', visible: true },
  { id: 'el-kitabi', label: 'Ürün Kataloğu & Gruplar', visible: true },
  { id: 'gruplar', label: 'Ekipman Grupları', visible: true },
  { id: 'tricone-3d', label: '8 1/2" Tricone 3D İnceleme', visible: true },
  { id: 'dth-3d', label: '5" DTH Tabanca 3D İnceleme', visible: true },
  { id: 'videolar', label: 'Saha & Üretim Videoları', visible: true },
  { id: 'rehber', label: 'Birim ve Kod Rehberi', visible: true },
  { id: 'teknik', label: 'Teknik Referans', visible: true },
  { id: 'tesis', label: 'İvedik Tesis & Sahadan Kayıtlar', visible: true },
  { id: 'teklif-al', label: 'Teklif Talep Formu & İletişim', visible: true }
];

const DEFAULT_SECTION_MAP = new Map(DEFAULT_SECTIONS.map((s) => [s.id, s]));

const ensuredDbs = new WeakSet();

/**
 * Ensures dynamic CMS tables exist in D1 without requiring manual migration runs.
 * Runs at most once per database binding instance.
 * @param {Record<string, any>} db
 */
export async function ensureCmsSchema(db) {
  if (!db || ensuredDbs.has(db)) return;
  const statements = [
    `CREATE TABLE IF NOT EXISTS catalog_categories (
      id TEXT PRIMARY KEY,
      name_tr TEXT NOT NULL,
      name_en TEXT NOT NULL DEFAULT '',
      name_ru TEXT NOT NULL DEFAULT '',
      intro_tr TEXT NOT NULL DEFAULT '',
      intro_en TEXT NOT NULL DEFAULT '',
      intro_ru TEXT NOT NULL DEFAULT '',
      img TEXT NOT NULL DEFAULT '',
      cols_json TEXT NOT NULL DEFAULT '[]',
      featured_ids_json TEXT NOT NULL DEFAULT '[]',
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_hidden INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS site_settings (
      key TEXT PRIMARY KEY,
      value_json TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )`,
    `ALTER TABLE catalog_products ADD COLUMN videos_json TEXT NOT NULL DEFAULT '[]'`
  ];
  for (const sql of statements) {
    try {
      await db.prepare(sql).run();
    } catch {
      // Ignore if database mock or read-only context does not support DDL
    }
  }
  ensuredDbs.add(db);
}

function safeParseJson(raw, fallback) {
  try {
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function cleanBiText(raw, maxLen = 4000) {
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    const tr = String(raw.tr || '').trim().slice(0, maxLen);
    const en = String(raw.en || '').trim().slice(0, maxLen);
    return { tr, en: en || tr };
  }
  const s = String(raw ?? '').trim().slice(0, maxLen);
  return { tr: s, en: s };
}

/**
 * Normalizes a custom section definition for safe storage and rendering.
 * @param {Record<string, any>} raw
 * @returns {Record<string, any> | null}
 */
export function sanitizeCustomSection(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const title = cleanBiText(raw.title, 240);
  if (!title.tr) return null;
  let id = slugify(String(raw.id || '').replace(/^custom-/, ''));
  if (!id) id = slugify(title.tr) || `section-${Date.now().toString(36).slice(-4)}`;
  const fullId = `custom-${id}`;

  const img = String(raw.img || '').trim();
  const safeImg = (img.startsWith('/assets/') || img.startsWith('/api/media/') || img.startsWith('https://'))
    ? img.slice(0, 400)
    : '';

  const ctaUrl = String(raw.ctaUrl || '').trim().slice(0, 300);
  const safeUrl = (ctaUrl.startsWith('/') || ctaUrl.startsWith('#') || ctaUrl.startsWith('https://') || ctaUrl.startsWith('tel:') || ctaUrl.startsWith('mailto:'))
    ? ctaUrl
    : '';

  const lith = ['soil', 'soft', 'medium', 'hard', 'vhard'].includes(raw.lith) ? raw.lith : 'medium';

  return {
    id: fullId,
    title,
    lede: cleanBiText(raw.lede, 600),
    body: cleanBiText(raw.body, 4000),
    img: safeImg,
    ctaLabel: cleanBiText(raw.ctaLabel, 120),
    ctaUrl: safeUrl,
    lith
  };
}

/**
 * Normalizes page layout configuration (section order, visibility, and custom sections).
 * @param {Record<string, any>} rawLayout
 * @returns {{ sections: Array<Record<string, any>>, customSections: Array<Record<string, any>> }}
 */
export function normalizeLayoutConfig(rawLayout = {}) {
  const customList = Array.isArray(rawLayout?.customSections)
    ? rawLayout.customSections.map(sanitizeCustomSection).filter(Boolean)
    : [];
  const customMap = new Map(customList.map((c) => [c.id, c]));

  const inputSections = Array.isArray(rawLayout?.sections) ? rawLayout.sections : [];
  const seen = new Set();
  const sections = [];

  for (const item of inputSections) {
    const id = String(item?.id || '').trim();
    if (!id || seen.has(id)) continue;
    const base = DEFAULT_SECTION_MAP.get(id);
    const custom = customMap.get(id);
    if (!base && !custom) continue;
    seen.add(id);
    sections.push({
      id,
      label: custom ? custom.title.tr : base.label,
      visible: item?.visible !== false,
      isCustom: Boolean(custom)
    });
  }

  for (const base of DEFAULT_SECTIONS) {
    if (!seen.has(base.id)) {
      seen.add(base.id);
      sections.push({
        id: base.id,
        label: base.label,
        visible: true,
        isCustom: false
      });
    }
  }

  for (const custom of customList) {
    if (!seen.has(custom.id)) {
      seen.add(custom.id);
      sections.push({
        id: custom.id,
        label: custom.title.tr,
        visible: true,
        isCustom: true
      });
    }
  }

  return { sections, customSections: customList };
}

/**
 * Normalizes bilingual text override entries keyed by i18n identifier.
 * @param {Record<string, any>} rawTexts
 * @returns {Record<string, { tr: string, en: string }>}
 */
export function normalizeTextOverrides(rawTexts = {}) {
  if (!rawTexts || typeof rawTexts !== 'object' || Array.isArray(rawTexts)) {
    return {};
  }
  const clean = {};
  for (const [key, val] of Object.entries(rawTexts)) {
    const k = String(key || '').trim().slice(0, 80);
    if (!k || !/^[a-zA-Z0-9_.-]+$/.test(k)) continue;
    if (!val || typeof val !== 'object') continue;
    const tr = String(val.tr ?? '').trim().slice(0, 4000);
    const en = String(val.en ?? '').trim().slice(0, 4000);
    if (!tr && !en) continue;
    clean[k] = {
      tr,
      en: en || tr
    };
  }
  return clean;
}

/**
 * Normalizes homepage showcase videos managed via CMS site_settings.
 * @param {unknown} rawVideos
 * @returns {Array<Record<string, any>>}
 */
export function normalizeHomepageVideos(rawVideos = []) {
  if (!Array.isArray(rawVideos)) return [];
  const out = [];
  const seen = new Set();
  for (const item of rawVideos) {
    if (!item || typeof item !== 'object') continue;
    const rawUrl = String(item.url || '').trim().slice(0, 400);
    const safeUrl = (rawUrl.startsWith('/assets/') || rawUrl.startsWith('/api/media/') || rawUrl.startsWith('https://'))
      ? rawUrl
      : '';
    if (!safeUrl) continue;
    const title = cleanBiText(item.title, 200);
    if (!title.tr) continue;
    const baseId = slugify(String(item.id || title.tr)) || `vid-${out.length + 1}`;
    const id = seen.has(baseId) ? `${baseId}-${out.length + 1}` : baseId;
    seen.add(id);

    const rawPoster = String(item.poster || '').trim().slice(0, 400);
    const safePoster = (rawPoster.startsWith('/assets/') || rawPoster.startsWith('/api/media/') || rawPoster.startsWith('https://'))
      ? rawPoster
      : '';

    out.push({
      id,
      title,
      desc: cleanBiText(item.desc, 1000),
      tag: cleanBiText(item.tag, 80),
      url: safeUrl,
      poster: safePoster,
      duration: String(item.duration || '').trim().slice(0, 20),
      visible: item.visible !== false
    });
    if (out.length >= 60) break;
  }
  return out;
}

export const DEFAULT_BG_VIDEO = {
  enabled: true,
  url: '/assets/media/bg-production.mp4',
  poster: '/assets/media/bg-production-poster.jpg',
  blurPx: 7
};

/**
 * Normalizes site-wide ambient background video configuration managed via CMS site_settings.
 * @param {unknown} raw
 * @returns {{ enabled: boolean, url: string, poster: string, blurPx: number }}
 */
export function normalizeBgVideo(raw = {}) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const enabled = src.enabled !== false;

  const isSafeMediaUrl = (val) =>
    val.startsWith('/assets/') || val.startsWith('/api/media/') || val.startsWith('https://');

  const rawUrl = String(src.url || '').trim().slice(0, 400);
  const url = isSafeMediaUrl(rawUrl) ? rawUrl : DEFAULT_BG_VIDEO.url;

  const rawPoster = String(src.poster || '').trim().slice(0, 400);
  const poster = isSafeMediaUrl(rawPoster)
    ? rawPoster
    : url === DEFAULT_BG_VIDEO.url
      ? DEFAULT_BG_VIDEO.poster
      : '';

  const numBlur = Number(src.blurPx);
  const blurPx = Number.isFinite(numBlur)
    ? Math.max(0, Math.min(30, Math.round(numBlur)))
    : DEFAULT_BG_VIDEO.blurPx;

  return { enabled, url, poster, blurPx };
}

/**
 * Loads merged site CMS configuration from D1 site_settings rows.
 * @param {Array<Record<string, any>>} rows
 * @returns {{ layout: { sections: Array<any>, customSections: Array<any> }, texts: Record<string, any>, videos: Array<Record<string, any>>, bgVideo: { enabled: boolean, url: string, poster: string, blurPx: number } }}
 */
export function buildSiteConfigFromRows(rows = []) {
  const rowMap = new Map();
  for (const row of rows) {
    if (row?.key) rowMap.set(String(row.key), safeParseJson(row.value_json, null));
  }
  const layout = normalizeLayoutConfig(rowMap.get('layout') || {});
  const texts = normalizeTextOverrides(rowMap.get('texts') || {});
  const videos = normalizeHomepageVideos(rowMap.get('videos') || []);
  const bgVideo = normalizeBgVideo(rowMap.get('bg_video') || {});
  return { layout, texts, videos, bgVideo };
}

export { rowToCatalogCategory } from './adminUtils.js';
