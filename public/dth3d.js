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
import { HAMMER_PARTS } from './dth3d.data.js?v=20261204c';
import { getLanguage } from './i18n.js?v=20261212a';

const UI_TEXT = {
  tr: {
    show: 'Göster',
    hide: 'Gizle',
    isolate: 'Yalnızca Bu Parça',
    unisolate: 'Tümünü Göster',
    material: 'Malzeme',
    weight: 'Ağırlık',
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
    tapRotate: 'Tap to rotate',
    tapScroll: 'Back to scroll',
    error: 'Failed to load 3D model.'
  }
};

class DthHammerViewer {
  constructor(canvas, { onLoaded, onSelectPart, onError } = {}) {
    this.canvas = canvas;
    this.onLoaded = onLoaded;
    this.onSelectPart = onSelectPart;
    this.onError = onError;

    this.partMap = new Map();
    this.metaMap = new Map(HAMMER_PARTS.map((p) => [p.id, p]));
    this.targetExplode = 0;
    this.currentExplode = 0;
    this.selectedId = null;
    this.xrayEnabled = true;
    this.pistonRunning = true;
    this.pistonPhase = 0;
    this.targetCameraFocusY = 0;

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

    this.camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    this.camera.position.set(8.8, 2.4, 11.8);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: true
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(width, height, false);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.0);
    keyLight.position.set(8, 12, 10);
    this.scene.add(keyLight);

    this.rimLight = new THREE.DirectionalLight(0x7dd3fc, 1.0);
    this.rimLight.position.set(-10, -4, -8);
    this.scene.add(this.rimLight);

    this._rebuildGrid();

    this.controls = new OrbitControls(this.camera, this.canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.07;
    this.controls.minDistance = 3.5;
    this.controls.maxDistance = 26;
    this.controls.target.set(0, 0, 0);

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
    this.grid = new THREE.GridHelper(18, 24, major, minor);
    this.grid.position.y = -6.2;
    this.scene.add(this.grid);
  }

  _loadModel() {
    const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder); // models are meshopt-compressed
    loader.load(
      '/models/dth-hammer.glb?v=20261212a',
      (gltf) => {
        this.modelRoot = gltf.scene;
        this.scene.add(this.modelRoot);

        for (const meta of HAMMER_PARTS) {
          const obj = this.modelRoot.getObjectByName(meta.id);
          if (!obj) continue;

          obj.traverse((child) => {
            if (child.isMesh && child.material) {
              child.material = child.material.clone();
              child.userData.partId = meta.id;
              child.userData.baseColor = child.material.color.clone();
              child.userData.baseOpacity = child.material.opacity;
              child.userData.baseTransparent = child.material.transparent;
            }
          });

          this.partMap.set(meta.id, {
            object: obj,
            baseY: obj.position.y,
            meta
          });
        }

        if (this.xrayEnabled) {
          this.setXray(true);
        }

        if (this.onLoaded) this.onLoaded(HAMMER_PARTS);
      },
      undefined,
      (err) => {
        console.error('Failed to load GLB model:', err);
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
      this.pointerDownPos.set(e.clientX, e.clientY);
    };

    this._onPointerUp = (e) => {
      const dist = Math.hypot(
        e.clientX - this.pointerDownPos.x,
        e.clientY - this.pointerDownPos.y
      );
      if (dist > 5) return;

      const rect = this.canvas.getBoundingClientRect();
      const ndc = new THREE.Vector2(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      );

      this.raycaster.setFromCamera(ndc, this.camera);
      if (!this.modelRoot) return;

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
    for (const [id, entry] of this.partMap) {
      const isOuter = id === 'wear_sleeve' || id === 'drive_chuck';
      entry.object.traverse((child) => {
        if (!child.isMesh || !child.material) return;
        if (enabled && isOuter) {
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

  setPistonSimulation(running) {
    this.pistonRunning = running;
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
          child.material.emissiveIntensity = 0.6;
        } else {
          child.material.emissive.setHex(0x000000);
          child.material.emissiveIntensity = 0;
        }
      });
    }

    const entry = this.partMap.get(partId);
    if (entry) {
      const meta = entry.meta;
      this.targetCameraFocusY = entry.baseY + meta.explodeOffset * this.targetExplode;
      if (this.onSelectPart) this.onSelectPart(meta);
    }
  }

  resetCamera() {
    this.targetCameraFocusY = 0;
    this.camera.position.set(8.8, 2.4, 11.8);
    this.controls.target.set(0, 0, 0);
    this.controls.update();
  }

  _animate() {
    this._raf = requestAnimationFrame(() => this._animate());
    if (!this._onScreen || document.hidden) return; // no GPU work while off screen or in a background tab

    this.currentExplode += (this.targetExplode - this.currentExplode) * 0.1;

    if (this.pistonRunning) {
      this.pistonPhase += 0.28;
    } else {
      this.pistonPhase *= 0.88;
    }

    for (const [id, entry] of this.partMap) {
      let y = entry.baseY + entry.meta.explodeOffset * this.currentExplode;
      if (id === 'piston' && Math.abs(this.pistonPhase) > 0.01) {
        y += Math.sin(this.pistonPhase) * 0.45;
      }
      entry.object.position.y = y;
    }

    this.controls.target.y += (this.targetCameraFocusY - this.controls.target.y) * 0.08;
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

function initDth3dSection() {
  const canvas = document.getElementById('dth3d-canvas');
  if (!canvas) return;

  const lang = getLanguage();
  const t = UI_TEXT[lang] || UI_TEXT.tr;

  const loadingEl = document.getElementById('dth3d-loading');
  const explodeInput = document.getElementById('dth3d-explode');
  const explodeOut = document.getElementById('dth3d-explode-pct');
  const xrayBtn = document.getElementById('dth3d-xray');
  const impactBtn = document.getElementById('dth3d-impact');
  const resetBtn = document.getElementById('dth3d-reset');
  const partsListEl = document.getElementById('dth3d-parts');
  const inspTitleEl = document.getElementById('dth3d-insp-title');
  const inspRoleEl = document.getElementById('dth3d-insp-role');
  const inspMaterialEl = document.getElementById('dth3d-insp-material');
  const inspWeightEl = document.getElementById('dth3d-insp-weight');
  const inspSpecsEl = document.getElementById('dth3d-insp-specs');
  const isolateBtn = document.getElementById('dth3d-isolate');

  const visibilityState = new Map(HAMMER_PARTS.map((p) => [p.id, true]));
  let isolatedPartId = null;
  let activePartId = HAMMER_PARTS[0].id;

  function renderPartList() {
    partsListEl.innerHTML = '';
    for (const part of HAMMER_PARTS) {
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

  let viewer;
  try {
    viewer = new DthHammerViewer(canvas, {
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
    console.warn('WebGL unavailable for DTH 3D viewer', err);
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
    xrayBtn.setAttribute('aria-pressed', 'true');
    xrayBtn.addEventListener('click', () => {
      const next = xrayBtn.getAttribute('aria-pressed') !== 'true';
      xrayBtn.setAttribute('aria-pressed', String(next));
      viewer.setXray(next);
    });
  }

  if (impactBtn) {
    impactBtn.setAttribute('aria-pressed', 'true');
    impactBtn.addEventListener('click', () => {
      const next = impactBtn.getAttribute('aria-pressed') !== 'true';
      impactBtn.setAttribute('aria-pressed', String(next));
      viewer.setPistonSimulation(next);
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      isolatedPartId = null;
      for (const p of HAMMER_PARTS) {
        visibilityState.set(p.id, true);
      }
      viewer.isolatePart(null);
      viewer.setExplode(0);
      viewer.setXray(true);
      viewer.setPistonSimulation(true);
      viewer.resetCamera();
      if (explodeInput) {
        explodeInput.value = '0';
        explodeInput.setAttribute('aria-valuetext', '0%');
      }
      if (explodeOut) explodeOut.textContent = '0%';
      if (xrayBtn) xrayBtn.setAttribute('aria-pressed', 'true');
      if (impactBtn) impactBtn.setAttribute('aria-pressed', 'true');
      updateIsolateButton();
      renderPartList();
    });
  }

  if (isolateBtn) {
    isolateBtn.addEventListener('click', () => {
      if (isolatedPartId === activePartId) {
        isolatedPartId = null;
        for (const p of HAMMER_PARTS) {
          visibilityState.set(p.id, true);
        }
        viewer.isolatePart(null);
      } else {
        isolatedPartId = activePartId;
        for (const p of HAMMER_PARTS) {
          visibilityState.set(p.id, p.id === activePartId);
        }
        viewer.isolatePart(activePartId);
      }
      updateIsolateButton();
      renderPartList();
    });
  }

  renderPartList();
  renderInspector(HAMMER_PARTS[0]);
}

initDth3dSection();
