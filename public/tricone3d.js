/**
 * Created by 11Hopem
 * Copyright (c) 2026 11Hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { TRICONE_PARTS } from './tricone3d.data.js';
import { getLanguage } from './i18n.js';
import { logTelemetryEvent } from './src/telemetry/firebaseLogger.js';

const UI_TEXT = {
  tr: {
    show: 'Göster',
    hide: 'Gizle',
    isolate: 'Yalnızca Bu Parça',
    unisolate: 'Tümünü Göster',
    material: 'Malzeme',
    weight: 'Ağırlık',
    faceView: 'Üstten Bakış',
    isoView: '3/4 Görünüm',
    exporting: 'Hazırlanıyor…'
  },
  en: {
    show: 'Show',
    hide: 'Hide',
    isolate: 'Isolate Part',
    unisolate: 'Show All',
    material: 'Material',
    weight: 'Weight',
    faceView: 'Face View',
    isoView: '3/4 View',
    exporting: 'Exporting…'
  },
  ru: {
    show: 'Показать',
    hide: 'Скрыть',
    isolate: 'Изолировать',
    unisolate: 'Показать все',
    material: 'Материал',
    weight: 'Масса',
    faceView: 'Вид сверху',
    isoView: 'Вид 3/4',
    exporting: 'Экспорт…'
  }
};

const LEG_ANGLES = [0, (2 * Math.PI) / 3, (4 * Math.PI) / 3];
const JOURNAL_BASE_R = 2.38;
const JOURNAL_BASE_Y = 0.55;
const JOURNAL_APEX_Y = 2.02;
const JOURNAL_SPAN = Math.hypot(JOURNAL_BASE_R, JOURNAL_APEX_Y - JOURNAL_BASE_Y);
const JOURNAL_DIR_LOCAL = new THREE.Vector3(-JOURNAL_BASE_R, JOURNAL_APEX_Y - JOURNAL_BASE_Y, 0).normalize();
const UP_VEC = new THREE.Vector3(0, 1, 0);

const DEFAULT_CAM_POS = new THREE.Vector3(7.2, 5.1, 8.1);
const DEFAULT_CAM_TARGET = new THREE.Vector3(0, 0.25, 0);
const FACE_CAM_POS = new THREE.Vector3(0.01, 10.8, 0.25);
const FACE_CAM_TARGET = new THREE.Vector3(0, 1.35, 0);

const CONE_CONFIGS = [
  {
    id: 'cone_1',
    legIndex: 0,
    spearpoint: true,
    rows: [
      { h: 0.48, r: 1.40, count: 12, btnR: 0.088, btnH: 0.23, phase: 0.0, tiltBias: 0.14 },
      { h: 1.06, r: 1.15, count: 10, btnR: 0.082, btnH: 0.22, phase: 0.2, tiltBias: 0.0 },
      { h: 1.68, r: 0.79, count: 7, btnR: 0.076, btnH: 0.21, phase: 0.4, tiltBias: 0.0 },
      { h: 2.22, r: 0.42, count: 4, btnR: 0.072, btnH: 0.20, phase: 0.15, tiltBias: -0.08 }
    ]
  },
  {
    id: 'cone_2',
    legIndex: 1,
    spearpoint: false,
    rows: [
      { h: 0.48, r: 1.40, count: 12, btnR: 0.088, btnH: 0.23, phase: 0.26, tiltBias: 0.14 },
      { h: 0.84, r: 1.27, count: 11, btnR: 0.084, btnH: 0.22, phase: 0.1, tiltBias: 0.0 },
      { h: 1.40, r: 0.96, count: 8, btnR: 0.078, btnH: 0.21, phase: 0.35, tiltBias: 0.0 },
      { h: 1.98, r: 0.59, count: 5, btnR: 0.072, btnH: 0.19, phase: 0.0, tiltBias: -0.05 }
    ]
  },
  {
    id: 'cone_3',
    legIndex: 2,
    spearpoint: false,
    rows: [
      { h: 0.48, r: 1.40, count: 12, btnR: 0.088, btnH: 0.23, phase: 0.13, tiltBias: 0.14 },
      { h: 1.22, r: 1.06, count: 9, btnR: 0.082, btnH: 0.22, phase: 0.28, tiltBias: 0.0 },
      { h: 1.82, r: 0.70, count: 6, btnR: 0.076, btnH: 0.20, phase: 0.12, tiltBias: 0.0 },
      { h: 2.26, r: 0.36, count: 3, btnR: 0.070, btnH: 0.18, phase: 0.5, tiltBias: -0.08 }
    ]
  }
];

function createMaterials() {
  return {
    steelBright: new THREE.MeshStandardMaterial({
      color: 0xcfd6df,
      metalness: 0.84,
      roughness: 0.26
    }),
    steelDark: new THREE.MeshStandardMaterial({
      color: 0x8e99a8,
      metalness: 0.80,
      roughness: 0.38
    }),
    journalPolished: new THREE.MeshStandardMaterial({
      color: 0xe4eaf2,
      metalness: 0.92,
      roughness: 0.16
    }),
    carbide: new THREE.MeshStandardMaterial({
      color: 0x38404b,
      metalness: 0.86,
      roughness: 0.24
    }),
    elastomer: new THREE.MeshStandardMaterial({
      color: 0x1b2028,
      metalness: 0.12,
      roughness: 0.78
    }),
    airway: new THREE.MeshStandardMaterial({
      color: 0x4b779e,
      metalness: 0.65,
      roughness: 0.30
    })
  };
}

function registerMeshMetadata(group, partId, isShell) {
  group.traverse((child) => {
    if (child.isMesh && child.material) {
      child.material = child.material.clone();
      child.userData.partId = partId;
      child.userData.isShell = isShell;
      child.userData.baseOpacity = child.material.opacity;
      child.userData.baseTransparent = child.material.transparent;
      child.userData.baseEmissive = child.material.emissive.getHex();
    }
  });
}

function buildApiPinShank(mats) {
  const group = new THREE.Group();
  group.name = 'api_pin_shank';

  // Tapered API Regular male thread profile via LatheGeometry
  const pts = [
    new THREE.Vector2(0.55, -3.72),
    new THREE.Vector2(1.08, -3.72),
    new THREE.Vector2(1.14, -3.62)
  ];

  const threadTurns = 11;
  const yStart = -3.60;
  const yEnd = -2.25;
  const rStart = 1.14;
  const rEnd = 1.56;
  for (let i = 0; i < threadTurns; i++) {
    const t0 = i / threadTurns;
    const tMid = (i + 0.48) / threadTurns;
    const t1 = (i + 0.95) / threadTurns;
    const r0 = THREE.MathUtils.lerp(rStart, rEnd, t0);
    const rPeak = THREE.MathUtils.lerp(rStart, rEnd, tMid) + 0.055;
    const r1 = THREE.MathUtils.lerp(rStart, rEnd, t1);
    pts.push(new THREE.Vector2(r0, THREE.MathUtils.lerp(yStart, yEnd, t0)));
    pts.push(new THREE.Vector2(rPeak, THREE.MathUtils.lerp(yStart, yEnd, tMid)));
    pts.push(new THREE.Vector2(r1, THREE.MathUtils.lerp(yStart, yEnd, t1)));
  }

  // Pin neck, shoulder bevel, and inner bore return
  pts.push(
    new THREE.Vector2(1.56, -2.18),
    new THREE.Vector2(1.56, -1.96),
    new THREE.Vector2(1.86, -1.86),
    new THREE.Vector2(1.86, -1.55),
    new THREE.Vector2(0.55, -1.55),
    new THREE.Vector2(0.55, -3.72)
  );

  const lathe = new THREE.Mesh(new THREE.LatheGeometry(pts, 48), mats.steelDark);
  group.add(lathe);

  // Bit breaker wrenching flats / collar ring
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(1.94, 1.88, 0.28, 36), mats.steelBright);
  collar.position.y = -1.68;
  group.add(collar);

  registerMeshMetadata(group, 'api_pin_shank', false);
  return group;
}

function buildBitHeadLegs(mats) {
  const group = new THREE.Group();
  group.name = 'bit_head_legs';

  // Smooth forged crown collar above the pin shoulder
  const crownPts = [
    new THREE.Vector2(0.55, -1.55),
    new THREE.Vector2(1.86, -1.55),
    new THREE.Vector2(2.00, -1.18),
    new THREE.Vector2(1.98, -0.58),
    new THREE.Vector2(1.72, 0.02),
    new THREE.Vector2(1.22, 0.34),
    new THREE.Vector2(0.52, 0.34),
    new THREE.Vector2(0.52, -1.55)
  ];
  const crown = new THREE.Mesh(new THREE.LatheGeometry(crownPts, 36), mats.steelBright);
  group.add(crown);

  // Recessed dark breaker ribs between the three legs
  for (let i = 0; i < 3; i++) {
    const fluteAngle = LEG_ANGLES[i] + Math.PI / 3;
    const rib = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.30, 1.15, 16), mats.steelDark);
    rib.position.set(Math.cos(fluteAngle) * 1.62, -0.82, Math.sin(fluteAngle) * 1.62);
    rib.rotation.z = -Math.cos(fluteAngle) * 0.16;
    rib.rotation.x = Math.sin(fluteAngle) * 0.16;
    group.add(rib);
  }

  // Three symmetric forged legs with shirttails, grease compensator caps, and flush wear buttons
  for (let i = 0; i < 3; i++) {
    const legWrap = new THREE.Group();
    legWrap.rotation.y = -LEG_ANGLES[i];

    // Main leg spine sweeping outward to journal boss
    const legGeo = new THREE.CylinderGeometry(0.76, 0.92, 2.22, 20);
    const legMesh = new THREE.Mesh(legGeo, mats.steelBright);
    legMesh.position.set(2.12, -0.22, 0);
    legMesh.rotation.z = -0.25;
    legWrap.add(legMesh);

    // Forged shirttail shoulder & bearing boss housing
    const boss = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.98, 0.72, 24), mats.steelBright);
    boss.position.set(2.42, 0.52, 0);
    boss.rotation.z = Math.PI / 2 - Math.atan2(JOURNAL_APEX_Y - JOURNAL_BASE_Y, JOURNAL_BASE_R);
    legWrap.add(boss);

    const shirttailCap = new THREE.Mesh(new THREE.SphereGeometry(0.84, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.55), mats.steelBright);
    shirttailCap.position.set(2.38, 0.68, 0);
    shirttailCap.rotation.z = -0.35;
    legWrap.add(shirttailCap);

    // Circular grease / pressure compensator cap on outer leg flank
    const compRim = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.35, 0.14, 20), mats.steelDark);
    compRim.rotation.z = Math.PI / 2;
    compRim.position.set(2.84, -0.22, 0);
    legWrap.add(compRim);

    const compPlug = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.17, 16), mats.carbide);
    compPlug.rotation.z = Math.PI / 2;
    compPlug.position.set(2.85, -0.22, 0);
    legWrap.add(compPlug);

    // 2x4 flush carbide shirttail wear-protection buttons on outer flank
    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 4; col++) {
        const wearBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.08, 12), mats.carbide);
        wearBtn.rotation.z = Math.PI / 2;
        wearBtn.position.set(
          2.96 - row * 0.05,
          0.18 + row * 0.24,
          (col - 1.5) * 0.21
        );
        legWrap.add(wearBtn);
      }
    }

    group.add(legWrap);
  }

  registerMeshMetadata(group, 'bit_head_legs', true);
  return group;
}

function createJournalGroup(mats) {
  const jGroup = new THREE.Group();

  // Stepped cylindrical bearing spindle along local +Y
  const spindlePts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.92, 0.0),
    new THREE.Vector2(0.92, 0.18),
    new THREE.Vector2(0.80, 0.18),
    new THREE.Vector2(0.80, 0.28),
    new THREE.Vector2(0.70, 0.28),
    new THREE.Vector2(0.70, 0.80),
    new THREE.Vector2(0.58, 0.84),
    new THREE.Vector2(0.58, 1.00),
    new THREE.Vector2(0.66, 1.04),
    new THREE.Vector2(0.54, 1.08),
    new THREE.Vector2(0.54, 1.44),
    new THREE.Vector2(0.41, 1.48),
    new THREE.Vector2(0.41, 1.66),
    new THREE.Vector2(0.28, 1.77),
    new THREE.Vector2(0.0, 1.80)
  ];

  const spindle = new THREE.Mesh(new THREE.LatheGeometry(spindlePts, 32), mats.journalPolished);
  jGroup.add(spindle);

  // Dark elastomer O-ring seal seated in the base groove
  const sealRing = new THREE.Mesh(new THREE.TorusGeometry(0.81, 0.055, 12, 32), mats.elastomer);
  sealRing.rotation.x = Math.PI / 2;
  sealRing.position.y = 0.23;
  jGroup.add(sealRing);

  return jGroup;
}

function buildBearingJournals(mats) {
  const group = new THREE.Group();
  group.name = 'bearing_journals';

  for (let i = 0; i < 3; i++) {
    const legWrap = new THREE.Group();
    legWrap.rotation.y = -LEG_ANGLES[i];

    const mount = new THREE.Group();
    mount.position.set(JOURNAL_BASE_R, JOURNAL_BASE_Y, 0);
    mount.quaternion.setFromUnitVectors(UP_VEC, JOURNAL_DIR_LOCAL);
    mount.add(createJournalGroup(mats));

    legWrap.add(mount);
    group.add(legWrap);
  }

  registerMeshMetadata(group, 'bearing_journals', false);
  return group;
}

function buildBearingRollers(mats) {
  const group = new THREE.Group();
  group.name = 'bearing_rollers';
  const rollerSlides = [];

  for (let i = 0; i < 3; i++) {
    const legWrap = new THREE.Group();
    legWrap.rotation.y = -LEG_ANGLES[i];

    const mount = new THREE.Group();
    mount.position.set(JOURNAL_BASE_R, JOURNAL_BASE_Y, 0);
    mount.quaternion.setFromUnitVectors(UP_VEC, JOURNAL_DIR_LOCAL);

    const slideGroup = new THREE.Group();

    // 14 precision cylindrical rollers
    const rollerCount = 14;
    for (let k = 0; k < rollerCount; k++) {
      const phi = (k / rollerCount) * Math.PI * 2;
      const roller = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.42, 12), mats.journalPolished);
      roller.position.set(Math.cos(phi) * 0.76, 0.54, Math.sin(phi) * 0.76);
      slideGroup.add(roller);
    }

    // 11 retention lock balls
    const ballCount = 11;
    for (let k = 0; k < ballCount; k++) {
      const phi = (k / ballCount) * Math.PI * 2;
      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.072, 12, 10), mats.journalPolished);
      ball.position.set(Math.cos(phi) * 0.65, 0.92, Math.sin(phi) * 0.65);
      slideGroup.add(ball);
    }

    mount.add(slideGroup);
    legWrap.add(mount);
    group.add(legWrap);
    rollerSlides.push(slideGroup);
  }

  registerMeshMetadata(group, 'bearing_rollers', false);
  return { group, rollerSlides };
}

function buildJetNozzles(mats) {
  const group = new THREE.Group();
  group.name = 'jet_nozzles';
  const nozzleCaps = [];

  // Central internal mud/air distribution plenum (visible in X-Ray mode)
  const centralPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.42, 1.85, 20), mats.airway);
  centralPipe.position.y = -0.75;
  group.add(centralPipe);

  for (let i = 0; i < 3; i++) {
    const angle = LEG_ANGLES[i] + Math.PI / 3;
    const nx = Math.cos(angle) * 1.42;
    const nz = Math.sin(angle) * 1.42;

    // Angled internal airway branch from central plenum to nozzle pocket
    const start = new THREE.Vector3(0, -0.35, 0);
    const end = new THREE.Vector3(nx, 0.26, nz);
    const branchVec = new THREE.Vector3().subVectors(end, start);
    const branchPipe = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.22, branchVec.length(), 16),
      mats.airway
    );
    branchPipe.position.copy(start).addScaledVector(branchVec, 0.5);
    branchPipe.quaternion.setFromUnitVectors(UP_VEC, branchVec.clone().normalize());
    group.add(branchPipe);

    // Removable carbide jet nozzle + snap ring in pocket
    const capGroup = new THREE.Group();
    capGroup.position.set(nx, 0.30, nz);

    const nozzleBody = new THREE.Mesh(
      new THREE.LatheGeometry([
        new THREE.Vector2(0.13, -0.22),
        new THREE.Vector2(0.32, -0.22),
        new THREE.Vector2(0.34, 0.14),
        new THREE.Vector2(0.24, 0.20),
        new THREE.Vector2(0.13, 0.20),
        new THREE.Vector2(0.13, -0.22)
      ], 24),
      mats.carbide
    );
    capGroup.add(nozzleBody);

    const circlip = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.032, 10, 24), mats.steelDark);
    circlip.rotation.x = Math.PI / 2;
    circlip.position.y = 0.15;
    capGroup.add(circlip);

    group.add(capGroup);
    nozzleCaps.push({ obj: capGroup, baseY: 0.30 });
  }

  registerMeshMetadata(group, 'jet_nozzles', false);
  return { group, nozzleCaps };
}

function createTciButtonMesh(btnR, btnH, mats) {
  const btnGroup = new THREE.Group();

  // Machined pocket collar on cone steel shell
  const collar = new THREE.Mesh(
    new THREE.CylinderGeometry(btnR * 1.24, btnR * 1.28, 0.045, 14),
    mats.steelDark
  );
  collar.position.y = 0.015;
  btnGroup.add(collar);

  // Tungsten carbide cylindrical shank
  const shankH = btnH * 0.52;
  const shank = new THREE.Mesh(
    new THREE.CylinderGeometry(btnR * 0.94, btnR, shankH, 14),
    mats.carbide
  );
  shank.position.y = shankH * 0.5 + 0.02;
  btnGroup.add(shank);

  // Rounded conical chisel / ballistic tip
  const tipH = btnH * 0.56;
  const tip = new THREE.Mesh(
    new THREE.ConeGeometry(btnR * 0.94, tipH, 14),
    mats.carbide
  );
  tip.position.y = shankH + tipH * 0.5 + 0.02;
  btnGroup.add(tip);

  const cap = new THREE.Mesh(new THREE.SphereGeometry(btnR * 0.32, 10, 8), mats.carbide);
  cap.position.y = shankH + tipH + 0.005;
  btnGroup.add(cap);

  return btnGroup;
}

function buildConeAssembly(cfg, mats) {
  const partGroup = new THREE.Group();
  partGroup.name = cfg.id;

  const legWrap = new THREE.Group();
  legWrap.rotation.y = -LEG_ANGLES[cfg.legIndex];

  const explodeWrap = new THREE.Group();

  const mount = new THREE.Group();
  mount.position.set(JOURNAL_BASE_R, JOURNAL_BASE_Y, 0);
  mount.quaternion.setFromUnitVectors(UP_VEC, JOURNAL_DIR_LOCAL);

  const spinGroup = new THREE.Group();

  // Hollow cone shell profile: internal bearing cavity + external tapered cutter cone
  const tipY = cfg.spearpoint ? 2.66 : 2.50;
  const shellPts = [
    new THREE.Vector2(0.0, 1.66),
    new THREE.Vector2(0.46, 1.66),
    new THREE.Vector2(0.60, 1.48),
    new THREE.Vector2(0.60, 1.06),
    new THREE.Vector2(0.75, 0.98),
    new THREE.Vector2(0.86, 0.78),
    new THREE.Vector2(0.86, 0.26),
    new THREE.Vector2(1.26, 0.26),
    new THREE.Vector2(1.44, 0.38),
    new THREE.Vector2(1.36, 0.72),
    new THREE.Vector2(1.02, 1.32),
    new THREE.Vector2(0.62, 1.98),
    new THREE.Vector2(0.32, 2.38),
    new THREE.Vector2(0.0, tipY)
  ];

  const shellMesh = new THREE.Mesh(new THREE.LatheGeometry(shellPts, 40), mats.steelBright);
  spinGroup.add(shellMesh);

  // Subtle stepped ring grooves between button rows for authentic machined look
  for (const row of cfg.rows) {
    const groove = new THREE.Mesh(
      new THREE.TorusGeometry(row.r + 0.005, 0.018, 8, 36),
      mats.steelDark
    );
    groove.rotation.x = Math.PI / 2;
    groove.position.y = row.h;
    spinGroup.add(groove);

    // Cone outer slope normal: radius decreases by ~0.58 per +1.0 in h
    const normalVecBase = new THREE.Vector3(0.87, 0.49 + row.tiltBias, 0).normalize();
    for (let k = 0; k < row.count; k++) {
      const phi = (k / row.count) * Math.PI * 2 + row.phase;
      const btn = createTciButtonMesh(row.btnR, row.btnH, mats);
      btn.position.set(Math.cos(phi) * row.r, row.h, Math.sin(phi) * row.r);

      const outNormal = new THREE.Vector3(
        Math.cos(phi) * normalVecBase.x,
        normalVecBase.y,
        Math.sin(phi) * normalVecBase.x
      ).normalize();
      btn.quaternion.setFromUnitVectors(UP_VEC, outNormal);
      spinGroup.add(btn);
    }
  }

  // Spearpoint center insert at the apex of Cone #1
  if (cfg.spearpoint) {
    const apexBtn = createTciButtonMesh(0.082, 0.24, mats);
    apexBtn.position.set(0, 2.54, 0);
    spinGroup.add(apexBtn);
  }

  mount.add(spinGroup);
  explodeWrap.add(mount);
  legWrap.add(explodeWrap);
  partGroup.add(legWrap);

  registerMeshMetadata(partGroup, cfg.id, true);
  // Keep carbide buttons crisp even in X-Ray mode so tooth intermeshing stays legible
  partGroup.traverse((child) => {
    if (child.isMesh && child.material && child.material.color.getHex() === 0x38404b) {
      child.userData.isShell = false;
    }
  });

  return { partGroup, explodeWrap, spinGroup };
}

class TriconeBitViewer {
  constructor(canvas, { onLoaded, onSelectPart, onError } = {}) {
    this.canvas = canvas;
    this.onLoaded = onLoaded;
    this.onSelectPart = onSelectPart;
    this.onError = onError;

    this.partMap = new Map();
    this.metaMap = new Map(TRICONE_PARTS.map((p) => [p.id, p]));
    this.targetExplode = 0;
    this.currentExplode = 0;
    this.selectedId = null;
    this.xrayEnabled = false;
    this.rotaryRunning = true;
    this.bitAngle = 0;
    this.coneSpinAngle = 0;
    this.viewMode = 'iso';
    this.cameraGoalPos = null;
    this.cameraGoalTarget = null;

    this.coneControllers = [];
    this.rollerSlides = [];
    this.nozzleCaps = [];

    this.raycaster = new THREE.Raycaster();
    this.pointerDownPos = new THREE.Vector2();

    this._initScene();
    this._buildAssembly();
    this._bindEvents();
    this._animate();
  }

  _isDarkMode() {
    return document.documentElement.getAttribute('data-mode') === 'dark';
  }

  _initScene() {
    this.scene = new THREE.Scene();

    const width = this.canvas.clientWidth || 720;
    const height = this.canvas.clientHeight || 460;

    this.camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    this.camera.position.copy(DEFAULT_CAM_POS);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: true
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(width, height, false);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.18;

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
    keyLight.position.set(8, 14, 10);
    this.scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xdbeafe, 1.1);
    fillLight.position.set(-9, 6, -8);
    this.scene.add(fillLight);

    const bottomLight = new THREE.DirectionalLight(0x94a3b8, 0.6);
    bottomLight.position.set(0, -10, 4);
    this.scene.add(bottomLight);

    this._rebuildGrid();

    this.controls = new OrbitControls(this.camera, this.canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.07;
    this.controls.minDistance = 4.0;
    this.controls.maxDistance = 24.0;
    this.controls.target.copy(DEFAULT_CAM_TARGET);
  }

  _rebuildGrid() {
    if (this.grid) {
      this.scene.remove(this.grid);
      this.grid.geometry.dispose();
    }
    const dark = this._isDarkMode();
    const major = dark ? 0x4a6378 : 0x8fa6b8;
    const minor = dark ? 0x243241 : 0xcfdbe3;
    this.grid = new THREE.GridHelper(16, 20, major, minor);
    this.grid.position.y = -4.25;
    this.scene.add(this.grid);
  }

  _buildAssembly() {
    try {
      const mats = createMaterials();
      this.bitRoot = new THREE.Group();
      this.bitRoot.name = 'tricone_bit_assembly';
      this.scene.add(this.bitRoot);

      // 1. API Pin Shank
      this.pinShankGroup = buildApiPinShank(mats);
      this.bitRoot.add(this.pinShankGroup);
      this.partMap.set('api_pin_shank', { object: this.pinShankGroup, meta: this.metaMap.get('api_pin_shank') });

      // 2. Forged 3-Leg Bit Body
      this.bitLegsGroup = buildBitHeadLegs(mats);
      this.bitRoot.add(this.bitLegsGroup);
      this.partMap.set('bit_head_legs', { object: this.bitLegsGroup, meta: this.metaMap.get('bit_head_legs') });

      // 3. Bearing Journals
      this.journalsGroup = buildBearingJournals(mats);
      this.bitRoot.add(this.journalsGroup);
      this.partMap.set('bearing_journals', { object: this.journalsGroup, meta: this.metaMap.get('bearing_journals') });

      // 4. Roller & Ball Bearings
      const rollers = buildBearingRollers(mats);
      this.rollerSlides = rollers.rollerSlides;
      this.bitRoot.add(rollers.group);
      this.partMap.set('bearing_rollers', { object: rollers.group, meta: this.metaMap.get('bearing_rollers') });

      // 5. Jet Nozzles & Airways
      const nozzles = buildJetNozzles(mats);
      this.nozzleCaps = nozzles.nozzleCaps;
      this.bitRoot.add(nozzles.group);
      this.partMap.set('jet_nozzles', { object: nozzles.group, meta: this.metaMap.get('jet_nozzles') });

      // 6-8. Three Roller Cones with Intermeshing TCI Buttons
      for (const cfg of CONE_CONFIGS) {
        const cone = buildConeAssembly(cfg, mats);
        this.coneControllers.push(cone);
        this.bitRoot.add(cone.partGroup);
        this.partMap.set(cfg.id, { object: cone.partGroup, meta: this.metaMap.get(cfg.id) });
      }

      if (this.onLoaded) this.onLoaded(TRICONE_PARTS);
    } catch (err) {
      console.error('Failed to build Tricone 3D assembly:', err);
      if (this.onError) this.onError(err);
    }
  }

  _bindEvents() {
    this._onResize = () => {
      const width = this.canvas.clientWidth;
      const height = this.canvas.clientHeight;
      if (!width || !height) return;
      this.camera.aspect = width / height;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(width, height, false);
    };
    window.addEventListener('resize', this._onResize);

    this._modeObserver = new MutationObserver(() => {
      this._rebuildGrid();
    });
    this._modeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-mode']
    });

    this._onPointerDown = (e) => {
      this.cameraGoalPos = null;
      this.cameraGoalTarget = null;
      this.pointerDownPos.set(e.clientX, e.clientY);
    };

    this._onPointerUp = (e) => {
      const dist = Math.hypot(
        e.clientX - this.pointerDownPos.x,
        e.clientY - this.pointerDownPos.y
      );
      if (dist > 5 || !this.bitRoot) return;

      const rect = this.canvas.getBoundingClientRect();
      const ndc = new THREE.Vector2(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      );

      this.raycaster.setFromCamera(ndc, this.camera);
      const hits = this.raycaster.intersectObjects(this.bitRoot.children, true);
      const visibleHit = hits.find((h) => h.object.visible && h.object.userData.partId);
      if (visibleHit) {
        this.selectPart(visibleHit.object.userData.partId);
      }
    };

    this.canvas.addEventListener('pointerdown', this._onPointerDown);
    this.canvas.addEventListener('pointerup', this._onPointerUp);
  }

  setExplode(factor) {
    this.targetExplode = THREE.MathUtils.clamp(factor, 0, 1);
  }

  setXray(enabled) {
    this.xrayEnabled = enabled;
    for (const [, entry] of this.partMap) {
      entry.object.traverse((child) => {
        if (!child.isMesh || !child.material) return;
        if (enabled && child.userData.isShell) {
          child.material.transparent = true;
          child.material.opacity = 0.22;
          child.material.depthWrite = false;
        } else {
          child.material.transparent = child.userData.baseTransparent;
          child.material.opacity = child.userData.baseOpacity;
          child.material.depthWrite = true;
        }
        child.material.needsUpdate = true;
      });
    }
  }

  setRotarySimulation(running) {
    this.rotaryRunning = running;
  }

  setViewPreset(mode) {
    this.viewMode = mode;
    if (mode === 'face') {
      this.cameraGoalPos = FACE_CAM_POS.clone();
      this.cameraGoalTarget = FACE_CAM_TARGET.clone();
    } else {
      this.cameraGoalPos = DEFAULT_CAM_POS.clone();
      this.cameraGoalTarget = DEFAULT_CAM_TARGET.clone();
    }
  }

  setPartVisibility(partId, visible) {
    const entry = this.partMap.get(partId);
    if (entry) entry.object.visible = visible;
  }

  isolatePart(partId) {
    for (const [id, entry] of this.partMap) {
      entry.object.visible = !partId || id === partId;
    }
  }

  selectPart(partId) {
    this.selectedId = partId;
    for (const [id, entry] of this.partMap) {
      const isSelected = id === partId;
      entry.object.traverse((child) => {
        if (!child.isMesh || !child.material) return;
        if (isSelected) {
          child.material.emissive.setHex(0x1b2c6b);
          child.material.emissiveIntensity = 0.55;
        } else {
          child.material.emissive.setHex(child.userData.baseEmissive || 0x000000);
          child.material.emissiveIntensity = 0;
        }
      });
    }

    const entry = this.partMap.get(partId);
    if (entry && this.onSelectPart) {
      this.onSelectPart(entry.meta);
    }
  }

  resetView() {
    this.setViewPreset('iso');
  }

  exportGlb(onComplete) {
    const exporter = new GLTFExporter();
    exporter.parse(
      this.bitRoot,
      (result) => {
        if (result instanceof ArrayBuffer) {
          onComplete(new Blob([result], { type: 'model/gltf-binary' }));
        }
      },
      (err) => {
        console.error('GLB export failed:', err);
      },
      { binary: true }
    );
  }

  _animate() {
    this._raf = requestAnimationFrame(() => this._animate());

    this.currentExplode += (this.targetExplode - this.currentExplode) * 0.1;
    const e = this.currentExplode;

    if (this.pinShankGroup) {
      this.pinShankGroup.position.y = -2.15 * e;
    }

    for (const slide of this.rollerSlides) {
      slide.position.y = 0.85 * e;
    }

    for (const cap of this.nozzleCaps) {
      cap.obj.position.y = cap.baseY + 1.45 * e;
    }

    for (const cone of this.coneControllers) {
      // Lift cones radially outward and upward off the angled journals as in CAD assembly
      cone.explodeWrap.position.set(1.05 * e, 2.35 * e, 0);
      cone.spinGroup.rotation.y = this.coneSpinAngle;
    }

    if (this.rotaryRunning) {
      // Rotate bit clockwise around borehole axis while cones spin in opposite rolling ratio
      this.bitAngle += 0.011;
      this.coneSpinAngle -= 0.0185;
      this.bitRoot.rotation.y = this.bitAngle;
    }

    if (this.cameraGoalPos && this.cameraGoalTarget) {
      this.camera.position.lerp(this.cameraGoalPos, 0.1);
      this.controls.target.lerp(this.cameraGoalTarget, 0.1);
      if (this.camera.position.distanceTo(this.cameraGoalPos) < 0.05) {
        this.camera.position.copy(this.cameraGoalPos);
        this.controls.target.copy(this.cameraGoalTarget);
        this.cameraGoalPos = null;
        this.cameraGoalTarget = null;
      }
    }

    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    cancelAnimationFrame(this._raf);
    window.removeEventListener('resize', this._onResize);
    if (this._modeObserver) this._modeObserver.disconnect();
    this.canvas.removeEventListener('pointerdown', this._onPointerDown);
    this.canvas.removeEventListener('pointerup', this._onPointerUp);
    this.renderer.dispose();
  }
}

function initTricone3dSection() {
  const canvas = document.getElementById('tricone3d-canvas');
  if (!canvas) return;

  const lang = getLanguage();
  const t = UI_TEXT[lang] || UI_TEXT.tr;

  const loadingEl = document.getElementById('tricone3d-loading');
  const explodeInput = document.getElementById('tricone3d-explode');
  const explodeOut = document.getElementById('tricone3d-explode-pct');
  const xrayBtn = document.getElementById('tricone3d-xray');
  const rotaryBtn = document.getElementById('tricone3d-rotary');
  const viewBtn = document.getElementById('tricone3d-view');
  const resetBtn = document.getElementById('tricone3d-reset');
  const downloadBtn = document.getElementById('tricone3d-download');
  const partsListEl = document.getElementById('tricone3d-parts');
  const inspTitleEl = document.getElementById('tricone3d-insp-title');
  const inspRoleEl = document.getElementById('tricone3d-insp-role');
  const inspMaterialEl = document.getElementById('tricone3d-insp-material');
  const inspWeightEl = document.getElementById('tricone3d-insp-weight');
  const inspSpecsEl = document.getElementById('tricone3d-insp-specs');
  const isolateBtn = document.getElementById('tricone3d-isolate');

  const visibilityState = new Map(TRICONE_PARTS.map((p) => [p.id, true]));
  let isolatedPartId = null;
  let activePartId = TRICONE_PARTS[0].id;
  let isFaceView = false;

  function renderPartList() {
    partsListEl.innerHTML = '';
    for (const part of TRICONE_PARTS) {
      const li = document.createElement('li');
      li.className = `dth3d-part-item${part.id === activePartId ? ' is-active' : ''}`;
      li.dataset.partId = part.id;

      const num = document.createElement('span');
      num.className = 'dth3d-part-num';
      num.textContent = String(part.order).padStart(2, '0');

      const name = document.createElement('span');
      name.className = 'dth3d-part-name';
      name.textContent = part.name[lang] || part.name.tr;

      const kg = document.createElement('span');
      kg.className = 'dth3d-part-kg';
      kg.textContent = `${part.weightKg} kg`;

      const visBtn = document.createElement('button');
      visBtn.type = 'button';
      visBtn.className = 'dth3d-vis-btn';
      const isVisible = visibilityState.get(part.id) !== false;
      visBtn.setAttribute('aria-pressed', String(isVisible));
      visBtn.textContent = isVisible ? t.hide : t.show;
      visBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const next = !visibilityState.get(part.id);
        visibilityState.set(part.id, next);
        isolatedPartId = null;
        viewer.setPartVisibility(part.id, next);
        updateIsolateButton();
        renderPartList();
      });

      li.append(num, name, kg, visBtn);
      li.addEventListener('click', () => {
        viewer.selectPart(part.id);
      });
      partsListEl.appendChild(li);
    }
  }

  function renderInspector(part) {
    activePartId = part.id;
    inspTitleEl.textContent = `${String(part.order).padStart(2, '0')} · ${part.name[lang] || part.name.tr}`;
    inspRoleEl.textContent = part.role[lang] || part.role.tr;
    inspMaterialEl.textContent = part.material[lang] || part.material.tr;
    inspWeightEl.textContent = `${part.weightKg} kg`;

    inspSpecsEl.innerHTML = '';
    for (const spec of part.specs) {
      const tag = document.createElement('span');
      tag.className = 'dth3d-spec-tag';
      tag.textContent = spec;
      inspSpecsEl.appendChild(tag);
    }

    updateIsolateButton();
    renderPartList();
  }

  function updateIsolateButton() {
    if (!isolateBtn) return;
    const isIsolated = isolatedPartId === activePartId;
    isolateBtn.setAttribute('aria-pressed', String(isIsolated));
    isolateBtn.textContent = isIsolated ? t.unisolate : t.isolate;
  }

  function updateViewButton() {
    if (!viewBtn) return;
    viewBtn.setAttribute('aria-pressed', String(isFaceView));
    viewBtn.textContent = isFaceView ? t.isoView : t.faceView;
  }

  const viewer = new TriconeBitViewer(canvas, {
    onLoaded: (parts) => {
      if (loadingEl) loadingEl.hidden = true;
      if (parts.length > 0) {
        renderInspector(parts[0]);
      }
      logTelemetryEvent('tricone_3d_loaded', { partCount: parts.length });
    },
    onSelectPart: (part) => {
      renderInspector(part);
      logTelemetryEvent('tricone_3d_part_select', { partId: part.id });
    }
  });

  if (explodeInput) {
    explodeInput.addEventListener('input', () => {
      const pct = Number(explodeInput.value);
      if (explodeOut) explodeOut.textContent = `${pct}%`;
      viewer.setExplode(pct / 100);
    });
    explodeInput.addEventListener('change', () => {
      logTelemetryEvent('tricone_3d_explode', { percent: Number(explodeInput.value) });
    });
  }

  if (xrayBtn) {
    xrayBtn.addEventListener('click', () => {
      const next = xrayBtn.getAttribute('aria-pressed') !== 'true';
      xrayBtn.setAttribute('aria-pressed', String(next));
      viewer.setXray(next);
      logTelemetryEvent('tricone_3d_xray', { enabled: next });
    });
  }

  if (rotaryBtn) {
    rotaryBtn.setAttribute('aria-pressed', 'true');
    rotaryBtn.addEventListener('click', () => {
      const next = rotaryBtn.getAttribute('aria-pressed') !== 'true';
      rotaryBtn.setAttribute('aria-pressed', String(next));
      viewer.setRotarySimulation(next);
      logTelemetryEvent('tricone_3d_rotary_sim', { running: next });
    });
  }

  if (viewBtn) {
    updateViewButton();
    viewBtn.addEventListener('click', () => {
      isFaceView = !isFaceView;
      viewer.setViewPreset(isFaceView ? 'face' : 'iso');
      updateViewButton();
      logTelemetryEvent('tricone_3d_view', { mode: isFaceView ? 'face' : 'iso' });
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      isolatedPartId = null;
      isFaceView = false;
      for (const p of TRICONE_PARTS) {
        visibilityState.set(p.id, true);
      }
      viewer.isolatePart(null);
      viewer.setExplode(0);
      viewer.setXray(false);
      viewer.setRotarySimulation(true);
      viewer.resetView();
      if (explodeInput) explodeInput.value = '0';
      if (explodeOut) explodeOut.textContent = '0%';
      if (xrayBtn) xrayBtn.setAttribute('aria-pressed', 'false');
      if (rotaryBtn) rotaryBtn.setAttribute('aria-pressed', 'true');
      updateViewButton();
      updateIsolateButton();
      renderPartList();
      logTelemetryEvent('tricone_3d_reset', {});
    });
  }

  if (downloadBtn) {
    downloadBtn.addEventListener('click', () => {
      const origText = downloadBtn.textContent;
      downloadBtn.textContent = t.exporting;
      viewer.exportGlb((blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'nmg-tricone-bit-8.5in.glb';
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        downloadBtn.textContent = origText;
        logTelemetryEvent('tricone_3d_download', {});
      });
    });
  }

  if (isolateBtn) {
    isolateBtn.addEventListener('click', () => {
      if (isolatedPartId === activePartId) {
        isolatedPartId = null;
        for (const p of TRICONE_PARTS) {
          visibilityState.set(p.id, true);
        }
        viewer.isolatePart(null);
      } else {
        isolatedPartId = activePartId;
        for (const p of TRICONE_PARTS) {
          visibilityState.set(p.id, p.id === activePartId);
        }
        viewer.isolatePart(activePartId);
      }
      updateIsolateButton();
      renderPartList();
    });
  }

  renderPartList();
  renderInspector(TRICONE_PARTS[0]);
}

initTricone3dSection();
