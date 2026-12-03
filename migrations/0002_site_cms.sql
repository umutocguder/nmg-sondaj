-- Created by 11Hopem
-- Copyright (c) 2026 11Hopem. All rights reserved.
-- Licensed under 11Hopem Proprietary License.

CREATE TABLE IF NOT EXISTS catalog_categories (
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
);

CREATE INDEX IF NOT EXISTS idx_catalog_categories_order ON catalog_categories(sort_order);

CREATE TABLE IF NOT EXISTS site_settings (
  key TEXT PRIMARY KEY,
  value_json TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
