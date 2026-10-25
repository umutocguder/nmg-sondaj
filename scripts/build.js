/**
 * Created by 11Hopem
 * Copyright (c) 2026 11Hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createVerifiedBackup } from './backupService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

function copyRecursive(srcDir, destDir) {
  if (!fs.existsSync(destDir)) {
    fs.mkdirSync(destDir, { recursive: true });
  }
  const entries = fs.readdirSync(srcDir, { withFileTypes: true });
  for (const entry of entries) {
    const srcPath = path.join(srcDir, entry.name);
    const destPath = path.join(destDir, entry.name);
    if (entry.isDirectory()) {
      copyRecursive(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

export function buildProject() {
  const logoSrc = path.join(ROOT_DIR, 'assets', 'images', 'logo.svg');
  const publicDir = path.join(ROOT_DIR, 'public');

  if (fs.existsSync(logoSrc)) {
    fs.copyFileSync(logoSrc, path.join(publicDir, 'logo.svg'));
    fs.copyFileSync(logoSrc, path.join(publicDir, 'favicon.svg'));
    fs.copyFileSync(logoSrc, path.join(publicDir, 'favicon.ico'));
  }

  copyRecursive(path.join(ROOT_DIR, 'src'), path.join(publicDir, 'src'));
  const backupResult = createVerifiedBackup();

  console.log(`[BUILD] Assets synchronized. Backup SHA-256: ${backupResult.bundleChecksum.slice(0, 16)}...`);
  return { ok: true, backupChecksum: backupResult.bundleChecksum };
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  buildProject();
}
