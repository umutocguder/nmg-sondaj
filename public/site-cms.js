/**
 * Created by 11Hopem
 * Copyright (c) 2026 11Hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

import { getLanguage } from './i18n.js?v=20261212a';
import { applyPageTranslations, getEffectiveString, sanitizeSafeHtml, setRuntimeTextOverrides } from './site.i18n.js?v=20261212a';

const esc = (s) =>
  String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

let cachedConfigPromise = null;

/**
 * Loads dynamic site layout and text overrides once per page load.
 * @returns {Promise<{ layout: { sections: Array<any>, customSections: Array<any> }, texts: Record<string, any> }>}
 */
async function fetchSiteConfig() {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 6000);
  try {
    const res = await fetch('/api/site-config', { cache: 'default', signal: controller.signal });
    if (!res.ok) throw new Error('Config HTTP error');
    const data = await res.json();
    return {
      layout: data?.layout || { sections: [], customSections: [] },
      texts: data?.texts && typeof data.texts === 'object' ? data.texts : {},
      videos: Array.isArray(data?.videos) ? data.videos : [],
      bgVideo: data?.bgVideo && typeof data.bgVideo === 'object' ? data.bgVideo : null
    };
  } finally {
    window.clearTimeout(timer);
  }
}

export function loadSiteConfig() {
  if (!cachedConfigPromise) {
    cachedConfigPromise = (async () => {
      try {
        return await fetchSiteConfig();
      } catch {
        try {
          return await fetchSiteConfig();
        } catch {
          cachedConfigPromise = null;
          return { layout: { sections: [], customSections: [] }, texts: {}, videos: [], bgVideo: null };
        }
      }
    })();
  }
  return cachedConfigPromise;
}

function buildCustomSectionElement(sec, lang) {
  const pick = (obj) => (obj && typeof obj === 'object' ? obj[lang] || obj.tr || '' : String(obj || ''));
  const el = document.createElement('section');
  el.className = 'interval cms-custom-sec';
  el.id = sec.id;
  el.setAttribute('aria-labelledby', `${sec.id}-title`);

  const lith = ['soil', 'soft', 'medium', 'hard', 'vhard'].includes(sec.lith) ? sec.lith : 'medium';
  const title = pick(sec.title);
  const lede = pick(sec.lede);
  const body = pick(sec.body);
  const ctaLabel = pick(sec.ctaLabel);
  const bodyHtml = body
    ? body
        .split(/\n{2,}/)
        .map((p) => `<p>${esc(p).replace(/\n/g, '<br />')}</p>`)
        .join('')
    : '';
  const ctaHtml =
    ctaLabel && sec.ctaUrl
      ? `<p class="cms-custom-cta"><a class="btn" href="${esc(sec.ctaUrl)}">${esc(ctaLabel)}<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg></a></p>`
      : '';
  const imgHtml = sec.img
    ? `<figure class="cms-custom-media"><img src="${esc(sec.img)}" alt="${esc(title)}" loading="lazy" decoding="async" /></figure>`
    : '';

  el.innerHTML = `
    <div class="strip lit-${lith}" aria-hidden="true"></div>
    <div class="body">
      <div class="cms-custom-grid${sec.img ? '' : ' is-text-only'}">
        <div class="cms-custom-copy">
          <h2 id="${esc(sec.id)}-title">${esc(title)}</h2>
          ${lede ? `<p class="lede">${esc(lede)}</p>` : ''}
          ${bodyHtml ? `<div class="cms-custom-body">${bodyHtml}</div>` : ''}
          ${ctaHtml}
        </div>
        ${imgHtml}
      </div>
    </div>
  `;
  return el;
}

/**
 * Applies text overrides from CMS configuration to the DOM and updates tel/mailto hrefs.
 * @param {{ texts?: Record<string, any> }} config
 */
export function applyCmsTexts(config) {
  const texts = config?.texts || {};
  if (!Object.keys(texts).length) return;

  const normalized = { ...texts };
  if (normalized['hero.title']) {
    const fixedHero = {};
    for (const [k, v] of Object.entries(normalized['hero.title'])) {
      const s = String(v || '');
      if (s && !/<span\b/i.test(s)) {
        const parts = s.split(/\n+/).map((x) => x.trim()).filter(Boolean);
        fixedHero[k] = parts.length > 1
          ? parts.map((p) => `<span>${esc(p)}</span>`).join('')
          : `<span>${esc(s)}</span>`;
      } else {
        fixedHero[k] = sanitizeSafeHtml(s);
      }
    }
    normalized['hero.title'] = fixedHero;
  }

  setRuntimeTextOverrides(normalized);
  applyPageTranslations();

  const lang = getLanguage();
  const resolve = (k) => {
    const entry = normalized[k];
    return entry && typeof entry === 'object' ? entry[lang] || entry.tr || '' : '';
  };

  for (const key of ['contact.hotline', 'contact.phoneValue']) {
    const val = resolve(key);
    if (!val) continue;
    const digits = val.replace(/[^+\d]/g, '');
    if (digits) {
      document.querySelectorAll(`a[data-t="${key}"]`).forEach((a) => {
        a.setAttribute('href', `tel:${digits}`);
      });
    }
  }

  const emailVal = resolve('contact.emailValue');
  if (emailVal && /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(emailVal.trim())) {
    document.querySelectorAll('a[data-t="contact.emailValue"]').forEach((a) => {
      a.setAttribute('href', `mailto:${emailVal.trim()}`);
    });
  }
}

/**
 * Applies section ordering, visibility, and custom sections on the homepage sheet.
 * @param {{ layout?: { sections?: Array<any>, customSections?: Array<any> } }} config
 */
export function applyCmsLayout(config) {
  const sheet = document.getElementById('sheet');
  const sections = config?.layout?.sections;
  if (!sheet || !Array.isArray(sections) || !sections.length) return;

  const lang = getLanguage();
  const customSections = Array.isArray(config?.layout?.customSections) ? config.layout.customSections : [];
  const customMap = new Map(customSections.map((c) => [c.id, c]));

  // Remove any previously rendered custom sections before re-applying
  sheet.querySelectorAll('.cms-custom-sec').forEach((el) => el.remove());

  const existingMap = new Map();
  sheet.querySelectorAll(':scope > section.interval').forEach((sec) => {
    if (sec.id) existingMap.set(sec.id, sec);
  });

  const orderedNodes = [];
  for (const item of sections) {
    if (!item?.id) continue;
    let node = existingMap.get(item.id);
    if (!node && customMap.has(item.id)) {
      node = buildCustomSectionElement(customMap.get(item.id), lang);
    }
    if (!node) continue;
    node.hidden = item.visible === false;
    orderedNodes.push(node);
    existingMap.delete(item.id);
  }

  // Keep any remaining static sections not listed in config
  for (const leftover of existingMap.values()) {
    orderedNodes.push(leftover);
  }

  for (const node of orderedNodes) {
    sheet.appendChild(node);
  }

  // Sync top navigation section links order and visibility
  const nav = document.querySelector('header.top nav.sections');
  if (nav) {
    const linkByTarget = new Map();
    const otherLinks = [];
    nav.querySelectorAll('a').forEach((a) => {
      const href = a.getAttribute('href') || '';
      if (href.startsWith('#')) {
        linkByTarget.set(href.slice(1), a);
      } else {
        otherLinks.push(a);
      }
    });

    const visibleMap = new Map(sections.map((s) => [s.id, s.visible !== false]));
    for (const item of sections) {
      const link = linkByTarget.get(item.id);
      if (link) {
        link.hidden = item.visible === false;
        nav.appendChild(link);
        linkByTarget.delete(item.id);
      }
    }
    for (const [id, link] of linkByTarget.entries()) {
      link.hidden = visibleMap.get(id) === false;
      nav.appendChild(link);
    }
    for (const extra of otherLinks) {
      nav.appendChild(extra);
    }
  }

  window.dispatchEvent(new Event('resize'));
}

async function loadStaticVideos() {
  try {
    const res = await fetch('/data/videos.json', { cache: 'no-store' });
    if (!res.ok) return [];
    const list = await res.json();
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

/**
 * Renders the homepage #videolar grid from CMS config or static videos fallback.
 * Uses poster click-to-play lazy loading so zero video bytes load until playback starts.
 * @param {{ videos?: Array<Record<string, any>> }} config
 */
export async function renderHomepageVideos(config) {
  const host = document.getElementById('vid-root');
  if (!host) return;

  const lang = getLanguage();
  const pick = (obj) => (obj && typeof obj === 'object' ? obj[lang] || obj.tr || '' : String(obj || ''));
  const cmsVideos = Array.isArray(config?.videos) ? config.videos : [];
  const staticVideos = await loadStaticVideos();
  const isSafeMediaUrl = (raw) => {
    const u = String(raw || '').replace(/[\t\r\n]/g, '').trim();
    if (!u || /["'<>\s\\]/.test(u) || u.startsWith('//')) return '';
    return (u.startsWith('/assets/') || u.startsWith('/api/media/') || u.startsWith('https://')) ? u : '';
  };

  const list = (cmsVideos.length ? cmsVideos : staticVideos)
    .map((v) => (v && v.visible !== false ? { ...v, url: isSafeMediaUrl(v.url), poster: isSafeMediaUrl(v.poster) } : null))
    .filter((v) => v && v.url);

  if (!list.length) {
    host.innerHTML = `<p class="vid-empty">${esc(getEffectiveString('videos.empty', lang))}</p>`;
    return;
  }

  const playLabel = esc(getEffectiveString('videos.play', lang));
  host.innerHTML = list
    .map((v) => {
      const title = esc(pick(v.title));
      const desc = esc(pick(v.desc));
      const tag = esc(pick(v.tag));
      const duration = esc(v.duration || '');
      const url = esc(v.url);
      const poster = v.poster ? esc(v.poster) : '';
      const media = poster
        ? `<button type="button" class="vid-poster-btn" data-vid-src="${url}" data-vid-poster="${poster}" aria-label="${playLabel}: ${title}">
             <img src="${poster}" alt="${title}" loading="lazy" decoding="async" />
             <span class="vid-play-badge" aria-hidden="true">▶</span>
             ${duration ? `<span class="vid-duration">${duration}</span>` : ''}
           </button>`
        : `<video controls playsinline preload="none"><source src="${url}" /></video>`;

      return `
        <article class="vid-card">
          <div class="vid-media">${media}</div>
          <div class="vid-meta">
            ${tag ? `<span class="vid-tag">${tag}</span>` : ''}
            <h3>${title}</h3>
            ${desc ? `<p>${desc}</p>` : ''}
          </div>
        </article>
      `;
    })
    .join('');

  host.querySelectorAll('.vid-poster-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const safeSrc = isSafeMediaUrl(btn.dataset.vidSrc);
      if (!safeSrc) return;
      const safePoster = isSafeMediaUrl(btn.dataset.vidPoster);
      const video = document.createElement('video');
      video.controls = true;
      video.autoplay = true;
      video.playsInline = true;
      video.preload = 'metadata';
      if (safePoster) video.poster = safePoster;
      video.src = safeSrc;
      btn.replaceWith(video);
    });
  });
}

/**
 * Applies ambient background video source, visibility, and blur radius from CMS configuration.
 * @param {{ bgVideo?: { enabled?: boolean, url?: string, poster?: string, blurPx?: number } | null }} config
 */
export function applyBgVideoConfig(config) {
  const cfg = config?.bgVideo;
  if (!cfg || typeof cfg !== 'object') return;
  const wrap = document.querySelector('.site-bg-video');
  const video = document.getElementById('siteBgVideo');
  if (!wrap || !video) return;

  if (cfg.enabled === false) {
    wrap.hidden = true;
    video.pause();
    return;
  }

  wrap.hidden = false;
  const blurNum = Number(cfg.blurPx);
  if (Number.isFinite(blurNum)) {
    const clamped = Math.max(0, Math.min(30, Math.round(blurNum)));
    document.documentElement.style.setProperty('--bg-video-blur', `${clamped}px`);
  }

  const isCleanUrl = (u) => u && !/["'<>\s\\]/.test(u) && !u.startsWith('//')
    && (u.startsWith('/assets/') || u.startsWith('/api/media/') || u.startsWith('https://'));
  const nextUrl = String(cfg.url || '').replace(/[\t\r\n]/g, '').trim();
  const safeUrl = isCleanUrl(nextUrl) ? nextUrl : '';
  const currentUrl = video.getAttribute('src') || '';

  if (safeUrl && safeUrl !== currentUrl) {
    const nextPoster = String(cfg.poster || '').replace(/[\t\r\n]/g, '').trim();
    if (isCleanUrl(nextPoster)) {
      video.poster = nextPoster;
    } else {
      video.removeAttribute('poster');
    }
    if (!bgVideoAllowed()) return;
    video.src = safeUrl;
    video.load();
    video.muted = true;
    const p = video.play();
    if (p && typeof p.catch === 'function') p.catch(() => {});
  }
}

function bgVideoAllowed() {
  return window.matchMedia('(min-width: 721px)').matches
    && navigator.connection?.saveData !== true
    && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

async function hydrateSiteCms() {
  const config = await loadSiteConfig();
  applyBgVideoConfig(config);
  applyCmsTexts(config);
  applyCmsLayout(config);
  await renderHomepageVideos(config);
  document.dispatchEvent(new CustomEvent('nmg:cms-ready', { detail: config }));
}

hydrateSiteCms();
