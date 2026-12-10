/**
 * Created by 11Hopem
 * Copyright (c) 2026 11Hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

import { getLanguage, syncCanonicalAndHreflang } from './i18n.js?v=20261204c';

document.addEventListener('DOMContentLoaded', () => {
  initModeToggle();
  initLanguageLinks();
  syncCanonicalAndHreflang();
  initScrollProgress();
  initBackgroundVideo();
});

function initModeToggle() {
  document.documentElement.setAttribute('data-mode', 'dark');
}

/**
 * Keeps language links pointing at the current page state and marks the active language.
 */
function initLanguageLinks() {
  const activeLang = getLanguage();
  document.querySelectorAll('.lang-switch a[data-lang]').forEach((link) => {
    const params = new URLSearchParams(window.location.search);
    params.delete('mod');
    const lang = link.dataset.lang;
    if (lang === 'tr') {
      params.delete('lang');
    } else {
      params.set('lang', lang);
    }
    const query = params.toString();
    link.href = `${query ? `?${query}` : window.location.pathname}${window.location.hash}`;
    link.classList.toggle('active', lang === activeLang);
    if (lang === activeLang) {
      link.setAttribute('aria-current', 'true');
    } else {
      link.removeAttribute('aria-current');
    }
  });
}

/**
 * Exposes scroll progress as a CSS variable for the header progress rule.
 */
function initScrollProgress() {
  const root = document.documentElement;
  let ticking = false;

  function update() {
    ticking = false;
    const scrollable = Math.max(1, root.scrollHeight - window.innerHeight);
    const progress = Math.min(1, Math.max(0, window.scrollY / scrollable));
    root.style.setProperty('--scroll-progress', progress.toFixed(4));
  }

  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    },
    { passive: true }
  );
  window.addEventListener('resize', update);
  update();
}

/**
 * Ensures the ambient background video loops muted unless reduced motion is preferred.
 */
function initBackgroundVideo() {
  const video = document.getElementById('siteBgVideo');
  if (!video) return;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const sync = () => {
    if (reduceMotion.matches) {
      video.pause();
      return;
    }
    video.muted = true;
    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {});
    }
  };
  sync();
  reduceMotion.addEventListener('change', sync);
}

