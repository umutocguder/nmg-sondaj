/**
 * Created by 11Hopem
 * Copyright (c) 2026 11Hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

import { getLanguage, t } from './i18n.js';

const MODE_PARAM = 'mod';
const MODE_VALUES = { dark: 'koyu', light: 'acik' };
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

document.addEventListener('DOMContentLoaded', () => {
  initModeToggle();
  initLanguageLinks();
  initScrollProgress();
  initRevealOnScroll();
});

/**
 * Light/dark toggle. The choice is kept only in the URL (?mod=), never in browser storage.
 */
function initModeToggle() {
  const root = document.documentElement;
  const button = document.getElementById('modeToggle');
  const themeColorMeta = document.querySelector('meta[name="theme-color"]');
  const systemDark = window.matchMedia('(prefers-color-scheme: dark)');

  function applyMode(mode) {
    root.setAttribute('data-mode', mode);
    if (themeColorMeta) {
      themeColorMeta.setAttribute('content', getComputedStyle(root).getPropertyValue('--bg').trim());
    }
    if (button) {
      button.setAttribute('aria-label', mode === 'dark' ? t('mode.toLight') : t('mode.toDark'));
      button.setAttribute('aria-pressed', String(mode === 'dark'));
    }
  }

  applyMode(root.getAttribute('data-mode') === 'dark' ? 'dark' : 'light');

  if (button) {
    button.addEventListener('click', () => {
      const next = root.getAttribute('data-mode') === 'dark' ? 'light' : 'dark';
      applyMode(next);
      const params = new URLSearchParams(window.location.search);
      params.set(MODE_PARAM, MODE_VALUES[next]);
      window.history.replaceState(null, '', `?${params.toString()}${window.location.hash}`);
      initLanguageLinks();
    });
  }

  systemDark.addEventListener('change', (event) => {
    const explicit = new URLSearchParams(window.location.search).get(MODE_PARAM);
    if (!explicit) applyMode(event.matches ? 'dark' : 'light');
  });
}

/**
 * Keeps language links pointing at the current page state and marks the active language.
 */
function initLanguageLinks() {
  const activeLang = getLanguage();
  document.querySelectorAll('.lang-switch a[data-lang]').forEach((link) => {
    const params = new URLSearchParams(window.location.search);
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
 * Adds a visible class to elements once they reach the viewport. Elements that were
 * jumped over (anchor links, fast scroll) are revealed too, so nothing stays hidden.
 */
function initRevealOnScroll() {
  const targets = Array.from(document.querySelectorAll('[data-reveal]'));
  if (prefersReducedMotion) {
    targets.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  targets.forEach((el, index) => {
    el.style.setProperty('--reveal-delay', `${(index % 4) * 70}ms`);
  });
  document.documentElement.classList.add('reveal-ready');

  let pending = targets;
  let ticking = false;

  function revealReached() {
    ticking = false;
    const threshold = window.innerHeight * 0.92;
    pending = pending.filter((el) => {
      if (el.getBoundingClientRect().top < threshold) {
        el.classList.add('is-visible');
        return false;
      }
      return true;
    });
    if (pending.length === 0) {
      window.removeEventListener('scroll', onScroll);
    }
  }

  function onScroll() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(revealReached);
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  revealReached();
}
