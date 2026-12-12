/**
 * Created by 11Hopem
 * Copyright (c) 2026 11Hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

import { getLanguage, syncCanonicalAndHreflang } from './i18n.js?v=20261212a';

document.addEventListener('DOMContentLoaded', () => {
  initModeToggle();
  initLanguageLinks();
  syncCanonicalAndHreflang();
  initScrollProgress();
  initBackgroundVideo();
  initNavToggle();
});

/**
 * Mobile and tablet section menu: toggles the header nav panel, closes on link click or Escape.
 */
function initNavToggle() {
  const toggle = document.getElementById('navToggle');
  const nav = document.getElementById('sections');
  if (!toggle || !nav) return;
  const setOpen = (open) => {
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
  };
  toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', (e) => {
    if (e.target.closest('a')) setOpen(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !nav.classList.contains('is-open')) return;
    setOpen(false);
    toggle.focus();
  });
  window.matchMedia('(min-width: 1241px)').addEventListener('change', (e) => {
    if (e.matches) setOpen(false);
  });
}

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
 * Desktop only: no motion for reduced-motion users or data-saver connections; phones keep the poster.
 */
function bgVideoAllowed() {
  return window.matchMedia('(min-width: 721px)').matches
    && navigator.connection?.saveData !== true
    && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Ensures the ambient background video loops muted when allowed; the src is set here, not in markup.
 */
function initBackgroundVideo() {
  const video = document.getElementById('siteBgVideo');
  if (!video) return;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const sync = () => {
    if (!bgVideoAllowed()) {
      video.pause();
      return;
    }
    if (!video.getAttribute('src') && video.dataset.src) video.src = video.dataset.src;
    video.muted = true;
    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {});
    }
  };
  sync();
  reduceMotion.addEventListener('change', sync);
  window.matchMedia('(min-width: 721px)').addEventListener('change', sync);
}

