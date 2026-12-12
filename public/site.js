/**
 * Created by 11Hopem
 * Copyright (c) 2026 11Hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

import {
  calculateDrillingPerformance,
  EQUIPMENT_CATALOG,
  validateRfqRequest
} from './src/lib/drillingEngine.js?v=20261204c';
import { getLanguage, localizeCatalogItem, syncCanonicalAndHreflang, translateEngineText } from './i18n.js?v=20261212a';
import { L, applyPageTranslations } from './site.i18n.js?v=20261212a';

applyPageTranslations();
syncCanonicalAndHreflang();

const LOCALE = { tr: 'tr-TR', en: 'en-GB' }[getLanguage()] || 'tr-TR';
const FORMATIONS = [
  { key: 'SOFT', cls: 'lit-soft' },
  { key: 'MEDIUM', cls: 'lit-medium' },
  { key: 'HARD', cls: 'lit-hard' },
  { key: 'VERY_HARD', cls: 'lit-vhard' }
];
const ORDER = ['kuyu-dibi-tabanca-bit', 'kaya-delgi-tunel', 'su-sondaj-ekipmanlari'];
const RFQ_CATEGORY = {
  'kuyu-dibi-tabanca-bit': 'DTH_HAMMER_BIT',
  'kaya-delgi-tunel': 'ROCK_DRILL',
  'su-sondaj-ekipmanlari': 'WATER_WELL'
};
const PX_PER_M = 10;

const $ = (id) => document.getElementById(id);
const fmt = (n, d = 1) => Number(n).toLocaleString(LOCALE, { minimumFractionDigits: d, maximumFractionDigits: d });
const state = { formation: 'MEDIUM', diameter: 152, pressure: 18, depth: 140 };
let lastResult = null;

/* Simulator: the log header fields drive the drawn borehole */
const rocks = $('rocks');
$('sim')?.addEventListener('submit', (e) => e.preventDefault());
FORMATIONS.forEach((f) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'rock';
  b.dataset.key = f.key;
  b.innerHTML = `<span class="sw ${f.cls}" aria-hidden="true"></span><b>${L(`f.${f.key}`)}</b><small>${L(`r.${f.key}`)}</small>`;
  b.addEventListener('click', () => {
    state.formation = f.key;
    update(true);
  });
  rocks.appendChild(b);
});

const hole = $('hole');
function draw() {
  hole.classList.add('drawing');
  void hole.offsetHeight;
  hole.classList.remove('drawing');
}

function update(redraw) {
  const r = calculateDrillingPerformance({
    formationType: state.formation,
    holeDiameterMm: state.diameter,
    compressorPressureBar: state.pressure,
    targetDepthMeters: state.depth
  });
  lastResult = r;
  window.nmgSim = { ...state, result: r };
  document.dispatchEvent(new CustomEvent('nmg:sim', { detail: window.nmgSim }));
  const f = FORMATIONS.find((x) => x.key === state.formation);
  const m = L('unit.m');
  const h = L('unit.h');
  rocks.querySelectorAll('.rock').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.key === state.formation)));
  $('col-lith').className = `col-lith ${f.cls}`;
  hole.style.setProperty('--hole-w', `${Math.round(8 + ((state.diameter - 89) / 165) * 22)}px`);
  $('dia-out').textContent = `${state.diameter} ${L('unit.mm')}`;
  $('bar-out').textContent = `${state.pressure} ${L('unit.bar')}`;
  $('dep-out').textContent = `${state.depth} ${m}`;
  $('n-form').textContent = L(`f.${state.formation}`);
  $('n-hammer').textContent = r.recommendedHammer.replace('Serisi', L('hammer.series'));
  $('n-bit').textContent = L(`b.${state.formation}`);
  $('n-rop').textContent = fmt(r.estimatedRopMeterPerHour);
  $('u-rop').textContent = L('unit.mh');
  $('n-cfm').textContent = r.requiredAirFlowCfm.toLocaleString(LOCALE);
  $('n-td').textContent = `${state.depth} ${m} · ${fmt(r.estimatedDrillHours)} ${h}`;
  const marks = [0, 0.25, 0.5, 0.75, 1];
  $('col-depth').innerHTML = marks.map((p) => `<span class="mark" style="top:${p * 96 + 2}%">${Math.round(state.depth * p)}</span>`).join('');
  $('col-time').innerHTML = marks.map((p) => `<span class="mark" style="top:${p * 96 + 2}%">${fmt(r.estimatedDrillHours * p)}</span>`).join('');
  if (redraw) draw();
}

[['dia', 'diameter'], ['bar', 'pressure'], ['dep', 'depth']].forEach(([id, key]) => {
  $(id).addEventListener('input', (e) => {
    state[key] = Number(e.target.value);
    update(false);
  });
  $(id).addEventListener('change', () => {
    if (id === 'dep') draw();
  });
});
update(true);

/* Quote form: pre-filled from the simulator */
const form = $('rfqForm');
const errorBox = $('rfqError');
const receipt = $('rfqReceipt');
let captchaToken = '';
let turnstileKey = '';
let turnstileToken = '';
let turnstileWidget = null;
let turnstileScript = null;

function loadTurnstile() {
  turnstileScript ??= new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    s.async = true;
    s.onload = () => resolve(window.turnstile);
    s.onerror = () => {
      turnstileScript = null;
      s.remove();
      reject(new Error('turnstile load failed'));
    };
    document.head.appendChild(s);
  });
  return turnstileScript;
}

async function mountTurnstile() {
  const api = await loadTurnstile();
  turnstileToken = '';
  if (turnstileWidget === null) {
    turnstileWidget = api.render($('rfqTurnstile'), {
      sitekey: turnstileKey,
      theme: 'dark',
      language: getLanguage(),
      callback: (token) => {
        turnstileToken = token;
      },
      'expired-callback': () => {
        turnstileToken = '';
      },
      'error-callback': () => {
        turnstileToken = '';
      }
    });
  } else {
    api.reset(turnstileWidget);
  }
}

async function refreshCaptcha() {
  $('rfqCaptchaAnswer').value = '';
  try {
    const res = await fetch('/api/rfq', { cache: 'no-store' });
    const data = await res.json().catch(() => ({}));
    if (res.ok && typeof data?.turnstileSiteKey === 'string' && data.turnstileSiteKey) {
      turnstileKey = data.turnstileSiteKey;
      $('rfqCaptchaRow').hidden = true;
      $('rfqTurnstile').hidden = false;
      if (await mountTurnstile().then(() => true, () => false)) return;
      $('rfqTurnstile').hidden = true;
      $('rfqCaptchaRow').hidden = false;
    }
    if (res.ok && data?.challenge?.token) {
      captchaToken = data.challenge.token;
      $('captchaQuestion').textContent = data.challenge.questionText;
      return;
    }
  } catch {
    // Fallback if offline
  }
  captchaToken = '';
  $('captchaQuestion').textContent = '? + ? = ?';
}

function goToForm() {
  receipt.hidden = true;
  form.hidden = false;
  $('teklif-al').scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  $('rfqName').focus({ preventScroll: true });
}

document.addEventListener('click', (e) => {
  const sim = e.target.closest('[data-rfq-sim]');
  const item = e.target.closest('[data-rfq-item]');
  if (!sim && !item) return;
  e.preventDefault();
  if (sim && lastResult) {
    $('rfqCategory').value = 'DTH_HAMMER_BIT';
    $('rfqDiameter').value = state.diameter;
    $('rfqDepth').value = state.depth;
    $('rfqNotes').value = L('rfq.prefillSim', {
      formation: L(`f.${state.formation}`),
      diameter: state.diameter,
      pressure: state.pressure,
      depth: state.depth,
      hammer: lastResult.recommendedHammer.replace('Serisi', L('hammer.series'))
    });
  }
  if (item) {
    const entry = EQUIPMENT_CATALOG.find((x) => x.id === item.dataset.rfqItem);
    if (entry) {
      $('rfqCategory').value = RFQ_CATEGORY[entry.categoryId] || 'SPECIAL_CUSTOM';
      $('rfqNotes').value = L('rfq.prefillItem', { name: localizeCatalogItem(entry).modelName });
    }
  }
  goToForm();
});

$('captchaRefreshBtn').addEventListener('click', refreshCaptcha);

function showError(message) {
  errorBox.textContent = message;
  errorBox.hidden = false;
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  errorBox.hidden = true;

  const submitBtn = form.querySelector('button[type="submit"]');
  const companyName = $('rfqCompany').value;
  const productCategory = $('rfqCategory').value;
  const captchaAnswer = $('rfqCaptchaAnswer').value.trim();
  if (turnstileKey) {
    if (!turnstileToken) {
      showError(L('rfq.captchaFailed'));
      return;
    }
  } else if (!captchaToken || !captchaAnswer) {
    showError(L('rfq.captchaFailed'));
    if (!captchaToken) await refreshCaptcha();
    $('rfqCaptchaAnswer').focus();
    return;
  }

  const rawPayload = {
    full_name: $('rfqName').value,
    company_name: companyName,
    email: $('rfqEmail').value,
    phone: $('rfqPhone').value,
    product_category: productCategory,
    target_diameter_mm: $('rfqDiameter').value,
    target_depth_meters: $('rfqDepth').value,
    project_notes: $('rfqNotes').value,
    kvkk_consent: $('rfqKvkk').checked,
    honeypot: $('rfqHoneypot').value
  };

  const result = validateRfqRequest(rawPayload);
  if (!result.ok) {
    showError(translateEngineText(result.error));
    return;
  }

  if (submitBtn) submitBtn.disabled = true;
  try {
    const res = await fetch('/api/rfq', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...rawPayload,
        challengeToken: captchaToken,
        captchaAnswer,
        turnstileToken
      })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data?.rfq_code) {
      showError(data?.error ? translateEngineText(data.error) : L('rfq.captchaFailed'));
      await refreshCaptcha();
      return;
    }

    $('rfqCode').textContent = data.rfq_code;
    form.reset();
    await refreshCaptcha();
    form.hidden = true;
    receipt.hidden = false;
    receipt.focus();
  } catch {
    showError(L('rfq.networkError'));
    await refreshCaptcha();
  } finally {
    if (submitBtn) submitBtn.disabled = false;
  }
});

$('rfqAgain').addEventListener('click', () => {
  receipt.hidden = true;
  form.hidden = false;
  $('rfqName').focus();
});

refreshCaptcha();

/* One depth axis for the whole sheet: 10 px is one metre; only the first mark carries the unit and long depths are shortened to k so labels fit the ruler */
function ruler() {
  const h = $('sheet').offsetHeight;
  const narrow = window.innerWidth < 720;
  const step = narrow ? 200 : 100;
  const unit = narrow ? '' : ` ${L('unit.m')}`;
  let html = '';
  const long = narrow ? 1000 : 10000;
  for (let y = step; y < h - 20; y += step) {
    const m = y / PX_PER_M;
    if (m >= long && m % 100) continue;
    html += `<span style="top:${y}px">${m >= long ? `${m / 1000}k` : m}${y === step ? unit : ''}</span>`;
  }
  $('ruler').innerHTML = html;
  $('td-label').textContent = `TD ${Math.round(h / PX_PER_M)} ${L('unit.m')}`;
  document.querySelectorAll('.interval').forEach((sec) => {
    if (sec.hidden) return;
    const strip = sec.querySelector('.strip');
    if (!strip) return;
    const lith = ['soil', 'soft', 'medium', 'hard', 'vhard'].find((k) => strip.classList.contains(`lit-${k}`));
    let tag = sec.querySelector('.itag');
    if (!tag) {
      tag = document.createElement('span');
      tag.className = 'itag';
      tag.setAttribute('aria-hidden', 'true');
      sec.appendChild(tag);
    }
    const top = Math.round(sec.offsetTop / PX_PER_M);
    const bottom = Math.round((sec.offsetTop + sec.offsetHeight) / PX_PER_M);
    tag.textContent = `${top}–${bottom} ${L('unit.m')} · ${L(`lith.${lith}`)}`;
  });
}
window.addEventListener('resize', ruler);
window.addEventListener('load', ruler);
new ResizeObserver(ruler).observe($('sheet'));
ruler();
