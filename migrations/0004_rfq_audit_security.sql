-- Created by 11Hopem
-- Copyright (c) 2026 11Hopem. All rights reserved.
-- Licensed under 11Hopem Proprietary License.

CREATE TABLE IF NOT EXISTS rfq_requests (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  rfq_code TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  company_name TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  product_category TEXT NOT NULL DEFAULT 'DTH_HAMMER_BIT',
  target_diameter_mm REAL NOT NULL DEFAULT 0,
  target_depth_meters REAL NOT NULL DEFAULT 0,
  project_notes TEXT NOT NULL DEFAULT '',
  kvkk_consent INTEGER NOT NULL CHECK (kvkk_consent = 1),
  status TEXT NOT NULL DEFAULT 'PENDING_ENGINEERING_REVIEW',
  ip_hash TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_rfq_requests_created ON rfq_requests(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_rfq_requests_status ON rfq_requests(status);

CREATE TABLE IF NOT EXISTS admin_audit_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  action TEXT NOT NULL,
  actor TEXT NOT NULL DEFAULT 'admin',
  country TEXT NOT NULL DEFAULT '',
  ip_hash TEXT NOT NULL DEFAULT '',
  detail_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_admin_audit_created ON admin_audit_logs(created_at DESC);

CREATE TABLE IF NOT EXISTS login_rate_limits (
  ip_hash TEXT PRIMARY KEY,
  attempts INTEGER NOT NULL DEFAULT 0,
  first_attempt_at INTEGER NOT NULL,
  locked_until INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS admin_sessions (
  sid TEXT PRIMARY KEY,
  expires_at INTEGER NOT NULL,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_admin_sessions_exp ON admin_sessions(expires_at);
