/**
 * Created by 11Hopem
 * Copyright (c) 2026 11Hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const CODE_FILES = [
  'src/lib/drillingEngine.js',
  'src/telemetry/firebaseLogger.js',
  'public/site.js',
  'public/site-cms.js',
  'public/theme.js',
  'public/i18n.js',
  'public/site.i18n.js',
  'public/dth3d.js',
  'public/dth3d.data.js',
  'public/dth3d.css',
  'public/tricone3d.js',
  'public/tricone3d.data.js',
  'public/lazy3d.js',
  'public/index.html',
  'public/yonetim/index.html',
  'public/yonetim/admin.css',
  'public/yonetim/admin.js',
  'public/yonetim/cms-admin.js',
  'public/yonetim/cms-fields.js',
  'functions/_lib/adminUtils.js',
  'functions/_lib/cmsUtils.js',
  'functions/api/catalog.js',
  'functions/api/rfq.js',
  'functions/api/site-config.js',
  'functions/api/media/[[key]].js',
  'functions/api/admin/login.js',
  'functions/api/admin/logout.js',
  'functions/api/admin/rfq.js',
  'functions/api/admin/session.js',
  'functions/api/admin/products.js',
  'functions/api/admin/categories.js',
  'functions/api/admin/site-config.js',
  'functions/api/admin/media.js',
  'scripts/build.js',
  'scripts/backupService.js',
  'scripts/lintCheck.js'
];

const FORBIDDEN_CORP_SUFFIX = 'Software' + ' Ltd';
const TURKISH_CHAR_REGEX = /[çğıöşüÇĞİÖŞÜ]/;

export function runStaticLintCheck() {
  const errors = [];

  for (const relPath of CODE_FILES) {
    const absPath = path.join(ROOT_DIR, relPath);
    if (!fs.existsSync(absPath)) {
      continue;
    }

    const content = fs.readFileSync(absPath, 'utf8');
    if (!content.includes('Created by 11Hopem')) {
      errors.push(`Missing mandatory 11Hopem header in: ${relPath}`);
    }

    if (relPath !== 'scripts/lintCheck.js' && content.includes(FORBIDDEN_CORP_SUFFIX)) {
      errors.push(`Forbidden corporate string found in: ${relPath}`);
    }

    if ((relPath.startsWith('src/') || relPath.startsWith('functions/') || relPath === 'public/site.js' || relPath === 'public/site-cms.js' || relPath === 'public/site.i18n.js' || relPath === 'public/theme.js' || relPath === 'public/i18n.js' || relPath.startsWith('public/yonetim/')) && /localStorage|sessionStorage|indexedDB/.test(content)) {
      errors.push(`Forbidden browser storage API found in: ${relPath}`);
    }

    // Rule 26: Prohibit unauthorized competitor scrapings
    if (relPath !== 'scripts/lintCheck.js' && /Güleçyüz Çadır|Karteks Ambalaj/.test(content)) {
      errors.push(`Legacy competitor or mismatched third-party string detected in: ${relPath}`);
    }

    if (relPath.endsWith('.js') || relPath.endsWith('.css')) {
      const commentMatches = [
        ...content.matchAll(/\/\/.*$/gm),
        ...content.matchAll(/\/\*[\s\S]*?\*\//g)
      ];
      for (const match of commentMatches) {
        if (TURKISH_CHAR_REGEX.test(match[0])) {
          errors.push(`Turkish character detected inside code comment in ${relPath}: ${match[0].slice(0, 60)}`);
        }
      }
    }
  }

  if (errors.length > 0) {
    console.error('[LINT FAILED]', errors);
    process.exitCode = 1;
    return { ok: false, errors };
  }

  console.log(`[LINT PASSED] Checked code files with 0 errors.`);
  return { ok: true, errors: [] };
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  runStaticLintCheck();
}
