/**
 * Created by 11Hopem
 * Copyright (c) 2026 11Hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  COMPANY_PROFILE,
  PRODUCT_CATEGORIES,
  EQUIPMENT_CATALOG,
  SOCIAL_MEDIA_CHANNELS,
  FIELD_MEDIA_FEED,
  calculateDrillingPerformance,
  generateSingleUseCaptcha,
  verifySingleUseCaptcha,
  validateRfqRequest,
  filterEquipmentCatalog,
  filterMediaFeed,
  sanitizeInput
} from '../src/lib/drillingEngine.js';

import {
  scrubSensitivePayload,
  logTelemetryEvent,
  getRecentTelemetryLogs
} from '../src/telemetry/firebaseLogger.js';

import {
  createVerifiedBackup,
  verifyBackupIntegrity,
  calculateSha256
} from '../scripts/backupService.js';

import { runStaticLintCheck } from '../scripts/lintCheck.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

test('Mandatory 11Hopem Project Blueprint files exist and are non-empty', () => {
  const mandatoryFiles = [
    'package.json',
    'AGENTS.md',
    'CLAUDE.md',
    'WORKLOG.md',
    'README.md',
    '.gitignore',
    '.github/workflows/ci-cd.yml',
    'public/_headers',
    'public/_redirects'
  ];

  for (const file of mandatoryFiles) {
    const fullPath = path.join(ROOT_DIR, file);
    assert.equal(fs.existsSync(fullPath), true, `Blueprint file missing: ${file}`);
    const stat = fs.statSync(fullPath);
    assert.equal(stat.size > 0, true, `Blueprint file is empty: ${file}`);
  }
  assert.equal(fs.existsSync(path.join(ROOT_DIR, '_headers')), false, 'Pages serves public/_headers; root copy must not exist');
});

test('Brand files are 1:1 synchronized between assets/images and public', () => {
  for (const name of ['logo.svg', 'logo-full.svg', 'favicon.svg', 'favicon.ico']) {
    const asset = fs.readFileSync(path.join(ROOT_DIR, 'assets', 'images', name));
    const pub = fs.readFileSync(path.join(ROOT_DIR, 'public', name));
    assert.equal(Buffer.compare(pub, asset), 0, `public/${name} must be 1:1 identical to assets/images/${name}`);
  }
  const assetLogo = fs.readFileSync(path.join(ROOT_DIR, 'assets', 'images', 'logo.svg'), 'utf8');
  assert.equal(assetLogo.includes('Created by 11Hopem'), true);
  assert.equal(assetLogo.includes('<title>NMG Sondaj</title>'), true);
  const ico = fs.readFileSync(path.join(ROOT_DIR, 'public', 'favicon.ico'));
  assert.deepEqual([...ico.subarray(0, 4)], [0, 0, 1, 0], 'favicon.ico must be a real icon file');
});

test('HTML contains SEO metadata, JSON-LD Schema, TBB/KVKK notice, and 11Hopem attribution', () => {
  const htmlContent = fs.readFileSync(path.join(ROOT_DIR, 'public', 'index.html'), 'utf8');
  assert.equal(htmlContent.includes('Created by 11Hopem'), true);
  assert.equal(htmlContent.includes('https://11hopem.com'), true);
  assert.equal(htmlContent.includes('application/ld+json'), true);
  assert.equal(htmlContent.includes('NMG Sondaj Malzemeleri Sanayi İç ve Dış Ticaret Ltd. Şti.'), true);
  assert.equal(htmlContent.includes('0312 354 58 24'), true);
  assert.equal(htmlContent.includes('444 4 889'), false);
  assert.equal(htmlContent.includes('395 69 68'), false);
  assert.equal(htmlContent.includes('+90 (312) 354 58 24'), true);
  assert.equal(htmlContent.includes('id="katalog"'), false);
  assert.equal(htmlContent.toLowerCase().includes('kuyu tahliye'), false);
  assert.equal(htmlContent.includes('favicon.svg'), true);
});

test('Static quality and security lint check passes with 0 errors and zero localStorage usage', () => {
  const lintResult = runStaticLintCheck();
  assert.equal(lintResult.ok, true);
  assert.equal(lintResult.errors.length, 0);
});

test('Autonomous SHA-256 backup creation and integrity verification succeed', () => {
  const backupRes = createVerifiedBackup();
  assert.equal(backupRes.ok, true);
  assert.equal(backupRes.bundleChecksum.length, 64);
  assert.equal(backupRes.filesCount >= 10, true);

  const verifyRes = verifyBackupIntegrity();
  assert.equal(verifyRes.ok, true);
  assert.equal(verifyRes.actualHash, backupRes.bundleChecksum);
});

test('Drilling engineering calculation computes correct ROP, CFM, and hammer recommendations', () => {
  // Test Medium Formation (Limestone)
  const mediumRun = calculateDrillingPerformance({
    formationType: 'MEDIUM',
    holeDiameterMm: 152,
    compressorPressureBar: 18,
    targetDepthMeters: 140
  });

  assert.equal(mediumRun.ok, true);
  assert.equal(mediumRun.estimatedRopMeterPerHour > 5, true);
  assert.equal(mediumRun.requiredAirFlowCfm >= 350, true);
  assert.equal(mediumRun.recommendedHammer.includes('NMG-DTH 600'), true);
  assert.equal(mediumRun.annularFlushingStatus, 'OPTIMAL');

  // Test Hard Quartzite Formation with heavy hammer
  const hardRun = calculateDrillingPerformance({
    formationType: 'VERY_HARD',
    holeDiameterMm: 254,
    compressorPressureBar: 24,
    targetDepthMeters: 300
  });

  assert.equal(hardRun.ok, true);
  assert.equal(hardRun.recommendedHammer.includes('800 / 1000'), true);
  assert.equal(hardRun.estimatedDrillHours > 30, true);
});

test('Equipment catalog filtering and instant search work correctly', () => {
  const allEquip = filterEquipmentCatalog(EQUIPMENT_CATALOG, { categoryId: 'ALL' });
  assert.equal(allEquip.length >= 6, true);

  const dthOnly = filterEquipmentCatalog(EQUIPMENT_CATALOG, { categoryId: 'kuyu-dibi-tabanca-bit' });
  assert.equal(dthOnly.length >= 3, true);

  const searchResults = filterEquipmentCatalog(EQUIPMENT_CATALOG, {
    categoryId: 'ALL',
    searchQuery: 'Mission 60'
  });
  assert.equal(searchResults.length >= 1, true);
  assert.equal(searchResults[0].id, 'nmg-dth-600');
});

test('Single-use cryptographic CAPTCHA blocks replay attacks and validates answers', () => {
  const challenge = generateSingleUseCaptcha();
  assert.equal(challenge.nonce.startsWith('NMG-CP-'), true);

  // Correct answer succeeds
  const firstAttempt = verifySingleUseCaptcha(challenge.nonce, challenge.expectedAnswer, 'test_user');
  assert.equal(firstAttempt.ok, true);

  // Replay attempt fails immediately
  const replayAttempt = verifySingleUseCaptcha(challenge.nonce, challenge.expectedAnswer, 'test_user');
  assert.equal(replayAttempt.ok, false);
});

test('RFQ form submission validator sanitizes input, rejects bots, and enforces KVKK', () => {
  // Bot rejection via honeypot
  const botSubmission = validateRfqRequest({
    full_name: 'Spam Bot',
    email: 'spam@bot.com',
    phone: '05551234567',
    honeypot: 'I am a bot'
  });
  assert.equal(botSubmission.ok, false);
  assert.equal(botSubmission.error.includes('Automated bot'), true);

  // Valid RFQ submission
  const validSubmission = validateRfqRequest({
    full_name: 'Mühendis Hasan Öztürk <script>alert("xss")</script>',
    company_name: 'Anadolu Madencilik A.Ş.',
    email: 'hasan.ozturk@anadolumaden.com',
    phone: '03123545824',
    product_category: 'DTH_HAMMER_BIT',
    target_diameter_mm: 165,
    target_depth_meters: 220,
    project_notes: 'Andezit formasyonunda 10 adet kuyu dibi buton bit ihtiyacı.',
    kvkk_consent: true
  });

  assert.equal(validSubmission.ok, true);
  assert.equal(validSubmission.rfqCode.startsWith('NMG-RFQ-2026-'), true);
  assert.equal(validSubmission.record.full_name.includes('<script>'), false);
  assert.equal(validSubmission.record.status, 'PENDING_ENGINEERING_REVIEW');
});

test('Firebase telemetry logger scrubs sensitive PII before streaming', async () => {
  const scrubbed = scrubSensitivePayload({
    customer: 'Murat Demir',
    email: 'murat.demir@example.com',
    phone: '05321112233',
    card: '4543 6000 0000 0003',
    tckn: '12345678901'
  });

  assert.equal(scrubbed.card, '[REDACTED_CC]');
  assert.equal(scrubbed.tckn, '[REDACTED_TCKN]');
  assert.equal(scrubbed.email.includes('mu***@example.com'), true);

  const logRes = await logTelemetryEvent('telemetry_logs', 'unit_test_ping', { app: 'nmg-sondaj' }, { dryRun: true });
  assert.equal(logRes.ok, true);
  assert.equal(getRecentTelemetryLogs().length >= 1, true);
});

test('Official social media channels and field operations media feed are valid and integrated', () => {
  assert.equal(Boolean(SOCIAL_MEDIA_CHANNELS.instagram.primaryUrl), true);
  assert.equal(Boolean(SOCIAL_MEDIA_CHANNELS.youtube.primaryUrl), true);
  assert.equal(Boolean(SOCIAL_MEDIA_CHANNELS.facebook.primaryUrl), true);

  assert.equal(FIELD_MEDIA_FEED.length >= 5, true);
  assert.equal(PRODUCT_CATEGORIES.some((c) => c.id === 'kuyu-tahliyesi-ekipmanlari'), false);
  const ytVideos = filterMediaFeed(FIELD_MEDIA_FEED, 'youtube');
  const igPosts = filterMediaFeed(FIELD_MEDIA_FEED, 'instagram');
  const fbPosts = filterMediaFeed(FIELD_MEDIA_FEED, 'facebook');

  assert.equal(ytVideos.length >= 2, true);
  assert.equal(igPosts.length >= 2, true);
  assert.equal(fbPosts.length >= 1, true);

  const indexHtml = fs.readFileSync(path.join(ROOT_DIR, 'public', 'index.html'), 'utf8');
  const catalogHtml = fs.readFileSync(path.join(ROOT_DIR, 'public', 'urunler', 'index.html'), 'utf8');
  const handbookJs = fs.readFileSync(path.join(ROOT_DIR, 'public', 'handbook.js'), 'utf8');
  for (const html of [indexHtml, catalogHtml]) {
    assert.equal(html.includes('https://www.instagram.com/nmgsondaj/'), true);
    assert.equal(html.includes('https://www.youtube.com/@nmgsondajankara2888'), true);
    assert.equal(html.includes('https://www.facebook.com/nmgsondajj/'), true);
    assert.equal(html.includes('class="foot-social"'), true);
  }
  assert.equal(indexHtml.includes('id="medya"'), false);
  assert.equal(handbookJs.includes('hb-photos'), false);
  assert.equal(handbookJs.includes('hb-dl'), false);
  assert.equal(handbookJs.includes('ct-tile-guide'), false);
  assert.equal(handbookJs.includes("galeri: '1'"), false);
  const catalogJs = fs.readFileSync(path.join(ROOT_DIR, 'public', 'catalog.js'), 'utf8');
  assert.equal(catalogJs.includes('ct-tile-guide'), true);
  assert.equal(catalogJs.includes("galeri: '1'"), true);
});
