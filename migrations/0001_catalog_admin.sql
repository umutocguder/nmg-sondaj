-- Created by 11Hopem
-- Copyright (c) 2026 11Hopem. All rights reserved.
-- Licensed under 11Hopem Proprietary License.

CREATE TABLE IF NOT EXISTS catalog_products (
  id TEXT PRIMARY KEY,
  cat TEXT NOT NULL,
  code TEXT NOT NULL DEFAULT '',
  name_tr TEXT NOT NULL,
  name_en TEXT NOT NULL DEFAULT '',
  name_ru TEXT NOT NULL DEFAULT '',
  cols_json TEXT NOT NULL DEFAULT '{}',
  text_json TEXT NOT NULL DEFAULT '[]',
  specs_json TEXT NOT NULL DEFAULT '[]',
  imgs_json TEXT NOT NULL DEFAULT '[]',
  caps_json TEXT NOT NULL DEFAULT '[]',
  related_json TEXT NOT NULL DEFAULT '[]',
  is_deleted INTEGER NOT NULL DEFAULT 0,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_catalog_products_cat ON catalog_products(cat);
CREATE INDEX IF NOT EXISTS idx_catalog_products_deleted ON catalog_products(is_deleted);

CREATE TABLE IF NOT EXISTS media_assets (
  key TEXT PRIMARY KEY,
  filename TEXT NOT NULL,
  content_type TEXT NOT NULL,
  size_bytes INTEGER NOT NULL DEFAULT 0,
  product_id TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_media_assets_product ON media_assets(product_id);
CREATE INDEX IF NOT EXISTS idx_media_assets_created ON media_assets(created_at);
