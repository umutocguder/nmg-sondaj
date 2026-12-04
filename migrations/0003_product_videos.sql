-- Created by 11Hopem
-- Copyright (c) 2026 11Hopem. All rights reserved.
-- Licensed under 11Hopem Proprietary License.

ALTER TABLE catalog_products ADD COLUMN videos_json TEXT NOT NULL DEFAULT '[]';
