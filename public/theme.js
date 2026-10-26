/**
 * Created by 11Hopem
 * Copyright (c) 2026 11Hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

const THEMES = [
  { id: 'hud', code: 'A', label: 'Derinlik HUD' },
  { id: 'brutal', code: 'B', label: 'Brütalist' },
  { id: 'katman', code: 'C', label: 'Katmanlar' }
];

const MAX_DEPTH_METERS = 1200;
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

document.addEventListener('DOMContentLoaded', () => {
  initThemeSwitcher();
  initDepthGauge();
  initRevealOnScroll();
  initSystemClock();
});

/**
 * Renders the design direction switcher. The active theme lives only in the URL (?tema=).
 */
function initThemeSwitcher() {
  const activeTheme = document.documentElement.getAttribute('data-theme');
  const switcher = document.createElement('nav');
  switcher.className = 'theme-switcher';
  switcher.setAttribute('aria-label', 'Tasarım yönü seçici');

  const label = document.createElement('span');
  label.className = 'theme-switcher-label mono';
  label.textContent = 'TASARIM';
  switcher.appendChild(label);

  THEMES.forEach((theme) => {
    const link = document.createElement('a');
    const params = new URLSearchParams(window.location.search);
    params.set('tema', theme.id);
    link.href = `?${params.toString()}${window.location.hash}`;
    link.className = 'theme-switcher-item';
    if (theme.id === activeTheme) {
      link.classList.add('active');
      link.setAttribute('aria-current', 'true');
    }
    link.innerHTML = `<b class="mono">${theme.code}</b><span>${theme.label}</span>`;
    link.addEventListener('click', () => {
      link.href = `?${params.toString()}${window.location.hash}`;
    });
    switcher.appendChild(link);
  });

  document.body.appendChild(switcher);
}

/**
 * Maps scroll position to a virtual drilling depth and exposes it as CSS variables.
 */
function initDepthGauge() {
  const root = document.documentElement;
  const valueEl = document.getElementById('depthValue');
  const layerEl = document.getElementById('depthLayer');
  const sections = Array.from(document.querySelectorAll('[data-depth]'));
  let ticking = false;

  function update() {
    ticking = false;
    const scrollable = Math.max(1, root.scrollHeight - window.innerHeight);
    const progress = Math.min(1, Math.max(0, window.scrollY / scrollable));
    const heroProgress = Math.min(1, window.scrollY / Math.max(1, window.innerHeight));

    root.style.setProperty('--scroll-progress', progress.toFixed(4));
    root.style.setProperty('--hero-progress', heroProgress.toFixed(4));

    if (valueEl) {
      const depth = Math.round(progress * MAX_DEPTH_METERS);
      valueEl.textContent = `-${String(depth).padStart(4, '0')} m`;
    }

    if (layerEl && sections.length > 0) {
      const probe = window.innerHeight * 0.4;
      let current = sections[0];
      for (const section of sections) {
        if (section.getBoundingClientRect().top <= probe) current = section;
      }
      const layerName = (current.dataset.layer || '').split('·')[0].trim();
      if (layerEl.textContent !== layerName) layerEl.textContent = layerName;
    }

    root.classList.toggle('is-scrolled', window.scrollY > 24);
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

/**
 * Ticks the local system clock in the top status strip.
 */
function initSystemClock() {
  const clockEl = document.getElementById('systemClock');
  if (!clockEl) return;

  const formatter = new Intl.DateTimeFormat('tr-TR', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    timeZone: 'Europe/Istanbul'
  });

  const tick = () => {
    clockEl.textContent = `TRT ${formatter.format(new Date())}`;
  };
  tick();
  window.setInterval(tick, 1000);
}
