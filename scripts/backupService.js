/**
 * Created by 11Hopem
 * Copyright (c) 2026 11Hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const BACKUP_DIR = path.join(ROOT_DIR, 'data', 'backups');

const CRITICAL_FILES = [
  'package.json',
  'AGENTS.md',
  'CLAUDE.md',
  'WORKLOG.md',
  'README.md',
  'vercel.json',
  '.gitignore',
  'assets/images/logo.svg',
  'src/lib/drillingEngine.js',
  'src/telemetry/firebaseLogger.js',
  'public/index.html',
  'public/style.css',
  'public/themes/hud.css',
  'public/themes/brutal.css',
  'public/themes/katman.css',
  'public/app.js',
  'public/theme.js',
  'scripts/lintCheck.js',
  'scripts/build.js',
  'scripts/backupService.js',
  'tests/nmgSondaj.test.js'
];

/**
 * Calculates SHA-256 hash of a string buffer.
 * @param {string} data
 */
export function calculateSha256(data) {
  return crypto.createHash('sha256').update(data, 'utf8').digest('hex');
}

/**
 * Creates verified rotating snapshot with SHA-256 cryptographic checksum ledger.
 */
export function createVerifiedBackup() {
  if (!fs.existsSync(BACKUP_DIR)) {
    fs.mkdirSync(BACKUP_DIR, { recursive: true });
  }

  const snapshot = {
    appName: 'nmg-sondaj',
    timestamp: new Date().toISOString(),
    files: {}
  };

  const fileHashes = {};

  for (const relPath of CRITICAL_FILES) {
    const absPath = path.join(ROOT_DIR, relPath);
    if (fs.existsSync(absPath)) {
      const content = fs.readFileSync(absPath, 'utf8');
      const hash = calculateSha256(content);
      snapshot.files[relPath] = content;
      fileHashes[relPath] = hash;
    }
  }

  const serialized = JSON.stringify(snapshot, null, 2);
  const bundleChecksum = calculateSha256(serialized);

  const backupFilePath = path.join(BACKUP_DIR, 'nmg_sondaj_latest_backup.json');
  fs.writeFileSync(backupFilePath, serialized, 'utf8');

  const checksumsLedgerPath = path.join(BACKUP_DIR, 'checksums.json');
  let existingLedger = [];
  if (fs.existsSync(checksumsLedgerPath)) {
    try {
      existingLedger = JSON.parse(fs.readFileSync(checksumsLedgerPath, 'utf8'));
      if (!Array.isArray(existingLedger)) existingLedger = [];
    } catch {
      existingLedger = [];
    }
  }

  const newEntry = {
    timestamp: snapshot.timestamp,
    bundleSha256: bundleChecksum,
    totalFiles: Object.keys(snapshot.files).length,
    fileHashes
  };

  existingLedger.unshift(newEntry);
  // Keep last 15 rolling entries
  if (existingLedger.length > 15) {
    existingLedger = existingLedger.slice(0, 15);
  }

  fs.writeFileSync(checksumsLedgerPath, JSON.stringify(existingLedger, null, 2), 'utf8');

  return {
    ok: true,
    bundleChecksum,
    filesCount: Object.keys(snapshot.files).length,
    backupFilePath
  };
}

/**
 * Verifies latest backup integrity against the stored SHA-256 checksum ledger.
 */
export function verifyBackupIntegrity() {
  const backupFilePath = path.join(BACKUP_DIR, 'nmg_sondaj_latest_backup.json');
  const checksumsLedgerPath = path.join(BACKUP_DIR, 'checksums.json');

  if (!fs.existsSync(backupFilePath) || !fs.existsSync(checksumsLedgerPath)) {
    return { ok: false, error: 'Backup files do not exist.' };
  }

  const content = fs.readFileSync(backupFilePath, 'utf8');
  const actualHash = calculateSha256(content);

  const ledger = JSON.parse(fs.readFileSync(checksumsLedgerPath, 'utf8'));
  const latestEntry = ledger[0];

  if (!latestEntry || latestEntry.bundleSha256 !== actualHash) {
    return { ok: false, error: 'SHA-256 checksum mismatch detected.' };
  }

  return { ok: true, actualHash, timestamp: latestEntry.timestamp };
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const result = createVerifiedBackup();
  console.log(`[BACKUP CREATED] Checksum: ${result.bundleChecksum.slice(0, 16)}... Files: ${result.filesCount}`);
}
