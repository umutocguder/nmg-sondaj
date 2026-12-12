/**
 * Created by 11Hopem
 * Copyright (c) 2026 11Hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { TRICONE_PARTS } from './tricone3d.data.js?v=20261204c';
import { getLanguage } from './i18n.js?v=20261212a';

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
    tapRotate: 'Döndürmek için dokunun',
    tapScroll: 'Kaydırmaya dön',
    error: '3D model yüklenemedi.'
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
    tapRotate: 'Tap to rotate',
    tapScroll: 'Back to scroll',
    error: 'Failed to load 3D model.'
  }
};

const DEFAULT_CAM_POS = new THREE.Vector3(6.6, 3.8, 7.6);
const DEFAULT_CAM_TARGET = new THREE.Vector3(0, 0.15, 0);
const FACE_CAM_POS = new THREE.Vector3(0.01, 10.2, 0.25);
const FACE_CAM_TARGET = new THREE.Vector3(0, 1.2, 0);

class TriconeBitViewer {
  constructor(canvas, { onLoaded, onSelectPart, onError } = {}) {
    this.canvas = canvas;
    this.onLoaded = onLoaded;
    this.onSelectPart = onSelectPart;
    this.onError = onError;

    this.partMap = new Map();
    this.metaMap = new Map(TRICONE_PARTS.map((p) => [p.id, p]));
    this.coneControllers = [];
    this.baseEntry = null;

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

    this.raycaster = new THREE.Raycaster();
    this.pointerDownPos = new THREE.Vector2();

    this._onScreen = true;
    new IntersectionObserver(([e]) => { this._onScreen = e.isIntersecting; }).observe(canvas);
    this._initScene();
    this._bindEvents();
    this._loadModel();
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
    this.renderer.toneMappingExposure = 1.06;

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.85);
    keyLight.position.set(8, 14, 10);
    this.scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xdbeafe, 1.1);
    fillLight.position.set(-9, 6, -8);
    this.scene.add(fillLight);

    const bottomLight = new THREE.DirectionalLight(0x94a3b8, 0.7);
    bottomLight.position.set(0, -10, 4);
    this.scene.add(bottomLight);

    this._rebuildGrid();

    this.controls = new OrbitControls(this.camera, this.canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.07;
    this.controls.minDistance = 4.0;
    this.controls.maxDistance = 24.0;
    this.controls.target.copy(DEFAULT_CAM_TARGET);

    // Let touch-first visitors scroll the page unless they opt in to orbiting
    if (window.matchMedia?.('(pointer: coarse)').matches) {
      this.controls.enabled = false;
      this.canvas.style.touchAction = 'pan-y';
      const lang = getLanguage();
      const ui = UI_TEXT[lang] || UI_TEXT.tr;
      const stage = this.canvas.closest('.dth3d-stage');
      if (stage) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'dth3d-touch-toggle';
        btn.setAttribute('aria-pressed', 'false');
        btn.textContent = ui.tapRotate;
        const setInteractive = (active) => {
          this.controls.enabled = active;
          this.canvas.style.touchAction = active ? 'none' : 'pan-y';
          btn.setAttribute('aria-pressed', String(active));
          btn.textContent = active ? ui.tapScroll : ui.tapRotate;
        };
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          setInteractive(!this.controls.enabled);
        });
        document.addEventListener('pointerdown', (e) => {
          if (this.controls.enabled && !stage.contains(e.target)) setInteractive(false);
        });
        stage.appendChild(btn);
      }
    }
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
    this.grid.position.y = -3.95;
    this.scene.add(this.grid);
  }

  _loadModel() {
    const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder); // models are meshopt-compressed
    loader.load(
      '/models/tricone-bit.glb?v=20261212a',
      (gltf) => {
        this.modelRoot = gltf.scene;
        this.assemblyGroup = this.modelRoot.getObjectByName('tricone_assembly') || this.modelRoot;
        this.assemblyGroup.scale.setScalar(5.6);
        this.assemblyGroup.position.set(0, -0.92, 0);
        this.scene.add(this.modelRoot);

        for (const meta of TRICONE_PARTS) {
          const obj = this.modelRoot.getObjectByName(meta.id);
          if (!obj) continue;

          obj.traverse((child) => {
            if (child.isMesh && child.material) {
              child.material = child.material.clone();
              child.material.side = THREE.DoubleSide;
              child.userData.partId = meta.id;
              child.userData.baseColor = child.material.color.clone();
              child.userData.baseOpacity = child.material.opacity;
              child.userData.baseTransparent = child.material.transparent;
            }
          });

          const entry = {
            object: obj,
            basePos: obj.position.clone(),
            meta
          };
          this.partMap.set(meta.id, entry);

          if (meta.id === 'bit_base') {
            this.baseEntry = entry;
          } else {
            const mount = this.modelRoot.getObjectByName(`${meta.id}_mount`);
            if (mount) {
              const radial = new THREE.Vector3(mount.position.x, 0, mount.position.z).normalize();
              this.coneControllers.push({
                cone: obj,
                mount,
                basePos: mount.position.clone(),
                radial
              });
            }
          }
        }

        if (this.xrayEnabled) {
          this.setXray(true);
        }

        if (this.onLoaded) this.onLoaded(TRICONE_PARTS);
      },
      undefined,
      (err) => {
        console.error('Failed to load Tricone GLB model:', err);
        if (this.onError) this.onError(err);
      }
    );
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
      if (dist > 5 || !this.modelRoot) return;

      const rect = this.canvas.getBoundingClientRect();
      const ndc = new THREE.Vector2(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      );

      this.raycaster.setFromCamera(ndc, this.camera);
      const hits = this.raycaster.intersectObjects(this.modelRoot.children, true);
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
        const matName = child.material.name || '';
        const isConeShell = matName === 'ConeShellCharcoal';
        const isTeeth = matName === 'CarbideInsertGold';
        const isBodyShell = matName === 'ForgedBodySteel';

        if (enabled && (isConeShell || isTeeth || isBodyShell)) {
          child.material.transparent = true;
          child.material.opacity = isConeShell ? 0.22 : isTeeth ? 0.45 : 0.62;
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
          child.material.emissive.setHex(0x3652c4);
          child.material.emissiveIntensity = 0.55;
        } else {
          child.material.emissive.setHex(0x000000);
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

  _animate() {
    this._raf = requestAnimationFrame(() => this._animate());
    if (!this._onScreen || document.hidden) return; // no GPU work while off screen or in a background tab

    this.currentExplode += (this.targetExplode - this.currentExplode) * 0.1;
    const e = this.currentExplode;

    if (this.baseEntry) {
      this.baseEntry.object.position.y = this.baseEntry.basePos.y - 0.16 * e;
    }

    for (const ctrl of this.coneControllers) {
      ctrl.mount.position.set(
        ctrl.basePos.x + ctrl.radial.x * 0.24 * e,
        ctrl.basePos.y + 0.22 * e,
        ctrl.basePos.z + ctrl.radial.z * 0.24 * e
      );
      ctrl.cone.rotation.y = this.coneSpinAngle;
    }

    if (this.rotaryRunning && this.assemblyGroup) {
      this.bitAngle += 0.011;
      this.coneSpinAngle -= 0.018;
      this.assemblyGroup.rotation.y = this.bitAngle;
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
  const partsListEl = document.getElementById('tricone3d-parts');
  const inspTitleEl = document.getElementById('tricone3d-insp-title');
  const inspRoleEl = document.getElementById('tricone3d-insp-role');
  const inspMaterialEl = document.getElementById('tricone3d-insp-material');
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

      li.append(num, name, visBtn);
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

  let viewer;
  try {
    viewer = new TriconeBitViewer(canvas, {
      onLoaded: (parts) => {
        if (loadingEl) loadingEl.hidden = true;
        if (parts.length > 0) {
          renderInspector(parts[0]);
        }
      },
      onSelectPart: (part) => {
        renderInspector(part);
      },
      onError: () => {
        if (loadingEl) loadingEl.textContent = t.error;
      }
    });
  } catch (err) {
    // WebGL can be unavailable or blocked on the visitor device
    console.warn('WebGL unavailable for Tricone 3D viewer', err);
    if (loadingEl) loadingEl.textContent = t.error;
    canvas.closest('.dth3d-stage')?.classList.add('is-no-webgl');
    return;
  }

  if (explodeInput) {
    explodeInput.setAttribute('aria-valuetext', `${explodeInput.value || 0}%`);
    explodeInput.addEventListener('input', () => {
      const pct = Number(explodeInput.value);
      explodeInput.setAttribute('aria-valuetext', `${pct}%`);
      if (explodeOut) explodeOut.textContent = `${pct}%`;
      viewer.setExplode(pct / 100);
    });
  }

  if (xrayBtn) {
    xrayBtn.addEventListener('click', () => {
      const next = xrayBtn.getAttribute('aria-pressed') !== 'true';
      xrayBtn.setAttribute('aria-pressed', String(next));
      viewer.setXray(next);
    });
  }

  if (rotaryBtn) {
    rotaryBtn.setAttribute('aria-pressed', 'true');
    rotaryBtn.addEventListener('click', () => {
      const next = rotaryBtn.getAttribute('aria-pressed') !== 'true';
      rotaryBtn.setAttribute('aria-pressed', String(next));
      viewer.setRotarySimulation(next);
    });
  }

  if (viewBtn) {
    updateViewButton();
    viewBtn.addEventListener('click', () => {
      isFaceView = !isFaceView;
      viewer.setViewPreset(isFaceView ? 'face' : 'iso');
      updateViewButton();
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
      if (explodeInput) {
        explodeInput.value = '0';
        explodeInput.setAttribute('aria-valuetext', '0%');
      }
      if (explodeOut) explodeOut.textContent = '0%';
      if (xrayBtn) xrayBtn.setAttribute('aria-pressed', 'false');
      if (rotaryBtn) rotaryBtn.setAttribute('aria-pressed', 'true');
      updateViewButton();
      updateIsolateButton();
      renderPartList();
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
