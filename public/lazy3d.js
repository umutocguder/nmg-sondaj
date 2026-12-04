/**
 * Created by 11Hopem
 * Copyright (c) 2026 11Hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

/* Loads a 3D viewer (three.js + its GLB model) only when its section comes near the viewport, so the first page load stays light. */
const VERSION = new URL(import.meta.url).search;
const lazy = (sectionId, file) => {
  const el = document.getElementById(sectionId);
  if (!el) return;
  const load = () => import(`${file}${VERSION}`);
  if (!('IntersectionObserver' in window)) { load(); return; }
  const io = new IntersectionObserver((entries) => {
    if (!entries.some((e) => e.isIntersecting)) return;
    io.disconnect();
    load();
  }, { rootMargin: '600px 0px' });
  io.observe(el);
};
lazy('tricone-3d', '/tricone3d.js');
lazy('dth-3d', '/dth3d.js');
