/**
 * Created by 11Hopem
 * Copyright (c) 2026 11Hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

import { slugify } from './adminUtils.js';

export const DEFAULT_SECTIONS = [
  { id: 'giris', label: 'Giriş & Kuyu Simülatörü (Hero)', visible: true },
  { id: 'el-kitabi', label: 'Ürün Kataloğu & Gruplar', visible: true },
  { id: 'gruplar', label: 'Dört Ekipman Grubu', visible: true },
  { id: 'tricone-3d', label: '8 1/2" Tricone 3D İnceleme', visible: true },
  { id: 'dth-3d', label: '5" DTH Tabanca 3D İnceleme', visible: true },
  { id: 'rehber', label: 'Birim ve Kod Rehberi', visible: true },
  { id: 'teknik', label: 'Teknik Referans', visible: true },
  { id: 'tesis', label: 'İvedik Tesis & Sahadan Kayıtlar', visible: true },
  { id: 'teklif-al', label: 'Teklif Talep Formu & İletişim', visible: true }
];

const DEFAULT_SECTION_MAP = new Map(DEFAULT_SECTIONS.map((s) => [s.id, s]));

/**
 * Ensures dynamic CMS tables exist in D1 without requiring manual migration runs.
 * @param {Record<string, any>} db
 */
export async function ensureCmsSchema(db) {
  if (!db) return;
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
    )`
  ];
  for (const sql of statements) {
    try {
      await db.prepare(sql).run();
    } catch {
      // Ignore if database mock or read-only context does not support DDL
    }
  }
}

function safeParseJson(raw, fallback) {
  try {
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function cleanTriText(raw, maxLen = 4000) {
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    const tr = String(raw.tr || '').trim().slice(0, maxLen);
    const en = String(raw.en || '').trim().slice(0, maxLen);
    const ru = String(raw.ru || '').trim().slice(0, maxLen);
    return { tr, en: en || tr, ru: ru || en || tr };
  }
  const s = String(raw ?? '').trim().slice(0, maxLen);
  return { tr: s, en: s, ru: s };
}

/**
 * Normalizes a custom section definition for safe storage and rendering.
 * @param {Record<string, any>} raw
 * @returns {Record<string, any> | null}
 */
export function sanitizeCustomSection(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const title = cleanTriText(raw.title, 240);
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
    lede: cleanTriText(raw.lede, 600),
    body: cleanTriText(raw.body, 4000),
    img: safeImg,
    ctaLabel: cleanTriText(raw.ctaLabel, 120),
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
 * Normalizes trilingual text override entries keyed by i18n identifier.
 * @param {Record<string, any>} rawTexts
 * @returns {Record<string, { tr: string, en: string, ru: string }>}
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
    const ru = String(val.ru ?? '').trim().slice(0, 4000);
    if (!tr && !en && !ru) continue;
    clean[k] = {
      tr,
      en: en || tr,
      ru: ru || en || tr
    };
  }
  return clean;
}

/**
 * Loads merged site CMS configuration from D1 site_settings rows.
 * @param {Array<Record<string, any>>} rows
 * @returns {{ layout: { sections: Array<any>, customSections: Array<any> }, texts: Record<string, any> }}
 */
export function buildSiteConfigFromRows(rows = []) {
  const rowMap = new Map();
  for (const row of rows) {
    if (row?.key) rowMap.set(String(row.key), safeParseJson(row.value_json, null));
  }
  const layout = normalizeLayoutConfig(rowMap.get('layout') || {});
  const texts = normalizeTextOverrides(rowMap.get('texts') || {});
  return { layout, texts };
}

export { rowToCatalogCategory } from './adminUtils.js';
