/**
 * Created by 11Hopem
 * Copyright (c) 2026 11Hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

import {
  COMPANY_PROFILE,
  PRODUCT_CATEGORIES,
  EQUIPMENT_CATALOG,
  SOCIAL_MEDIA_CHANNELS,
  FIELD_MEDIA_FEED,
  calculateDrillingPerformance,
  generateSingleUseCaptcha,
  verifySingleUseCaptcha,
  validateRfqRequest,
  filterEquipmentCatalog,
  filterMediaFeed
} from './src/lib/drillingEngine.js';

import { logTelemetryEvent } from './src/telemetry/firebaseLogger.js';
import {
  applyStaticTranslations,
  getLanguage,
  localizeCatalogItem,
  localizeMediaItem,
  t,
  translateEngineText
} from './i18n.js';

let currentCaptchaNonce = null;
let currentFilterCategory = 'ALL';
let currentMediaPlatform = 'ALL';

document.addEventListener('DOMContentLoaded', () => {
  applyStaticTranslations();
  initDrillingCalculator();
  initEquipmentCatalog();
  initMediaFeed();
  initRfqForm();
  initMobileMenu();
  refreshCaptcha();

  // Log visitor session telemetry
  logTelemetryEvent('visitor_logs', 'page_view_home', {
    referrer: document.referrer || 'direct',
    screenWidth: window.innerWidth,
    language: navigator.language,
    siteLanguage: getLanguage()
  });
});

/**
 * Initializes drilling performance calculator and live event listeners.
 */
function initDrillingCalculator() {
  const formationSelect = document.getElementById('calcFormation');
  const diameterInput = document.getElementById('calcDiameter');
  const pressureInput = document.getElementById('calcPressure');
  const depthInput = document.getElementById('calcDepth');

  function updateCalculations() {
    const formationType = formationSelect ? formationSelect.value : 'MEDIUM';
    const holeDiameterMm = diameterInput ? Number(diameterInput.value) : 152;
    const compressorPressureBar = pressureInput ? Number(pressureInput.value) : 16;
    const targetDepthMeters = depthInput ? Number(depthInput.value) : 120;

    const result = calculateDrillingPerformance({
      formationType,
      holeDiameterMm,
      compressorPressureBar,
      targetDepthMeters
    });

    document.getElementById('resRop').textContent = `${result.estimatedRopMeterPerHour} ${t('unit.mph')}`;
    document.getElementById('resAirCfm').textContent = `${result.requiredAirFlowCfm} CFM`;
    document.getElementById('resHours').textContent = `${result.estimatedDrillHours} ${t('unit.hours')}`;
    document.getElementById('resHammer').textContent = result.recommendedHammer.replace('Serisi', t('calc.series'));
    document.getElementById('resBit').textContent = translateEngineText(result.recommendedBitGeometry);

    const flushingEl = document.getElementById('resFlushing');
    flushingEl.textContent = t(`flush.${result.annularFlushingStatus}`);
    flushingEl.classList.toggle('status-ok', result.annularFlushingStatus === 'OPTIMAL');
    flushingEl.classList.toggle('status-warn', result.annularFlushingStatus !== 'OPTIMAL');

    syncRangeOutputs();
    publishLiveReadouts(result);
  }

  function syncRangeOutputs() {
    document.querySelectorAll('output[for]').forEach((output) => {
      const source = document.getElementById(output.getAttribute('for'));
      if (!source) return;
      const unit = output.dataset.unit ? t(`unit.${output.dataset.unit}`) : '';
      output.textContent = `${source.value} ${unit}`.trim();
      if (source.type === 'range') {
        const min = Number(source.min) || 0;
        const max = Number(source.max) || 100;
        const fill = ((Number(source.value) - min) / (max - min)) * 100;
        source.style.setProperty('--fill', `${fill}%`);
      }
    });
  }

  function publishLiveReadouts(result) {
    const calcBox = document.getElementById('calculatorBox');
    if (calcBox) {
      calcBox.style.setProperty('--rop-ratio', Math.min(result.estimatedRopMeterPerHour / 40, 1).toFixed(3));
      calcBox.style.setProperty('--cfm-ratio', Math.min(result.requiredAirFlowCfm / 3000, 1).toFixed(3));
    }

    const hammerSeries = (result.recommendedHammer.match(/DTH\s+([\d\s/]+)/) || [])[1];
    const liveValues = {
      hammer: hammerSeries ? `${hammerSeries.trim()} ${t('calc.seriesUpper')}` : result.recommendedHammer
    };
    document.querySelectorAll('[data-live]').forEach((el) => {
      const value = liveValues[el.dataset.live];
      if (value !== undefined) el.textContent = value;
    });
  }

  const inputs = [formationSelect, diameterInput, pressureInput, depthInput];
  inputs.forEach((elem) => {
    if (elem) {
      elem.addEventListener('input', updateCalculations);
      elem.addEventListener('change', updateCalculations);
    }
  });

  updateCalculations();
}

/**
 * Initializes equipment catalog rendering, search, and category filtering.
 */
function initEquipmentCatalog() {
  const gridContainer = document.getElementById('equipmentGrid');
  const searchInput = document.getElementById('catalogSearchInput');
  const tabButtons = document.querySelectorAll('.catalog-tab-btn');

  function renderGrid() {
    if (!gridContainer) return;

    const query = searchInput ? searchInput.value : '';
    const filtered = filterEquipmentCatalog(EQUIPMENT_CATALOG.map(localizeCatalogItem), {
      categoryId: currentFilterCategory,
      searchQuery: query
    });

    if (filtered.length === 0) {
      gridContainer.innerHTML = `
        <div class="grid-empty">
          ${t('card.empty')}
        </div>
      `;
      return;
    }

    gridContainer.innerHTML = filtered
      .map(
        (item) => `
        <article class="equipment-card">
          <div class="equip-header">
            <span class="equip-code mono">${item.id.toUpperCase()}</span>
            <span class="equip-badge mono">${item.sizeInches}</span>
          </div>
          <h4 class="equip-title">${item.modelName}</h4>
          <table class="equip-spec-table">
            <tbody>
              <tr>
                <td>${t('card.shank')}</td>
                <td>${item.shankType}</td>
              </tr>
              <tr>
                <td>${t('card.hole')}</td>
                <td>${item.recommendedHoleMm}</td>
              </tr>
              <tr>
                <td>${t('card.pressure')}</td>
                <td>${item.operatingPressureBar}</td>
              </tr>
              <tr>
                <td>${t('card.air')}</td>
                <td>${item.airConsumptionCfm}</td>
              </tr>
              <tr>
                <td>${t('card.weight')}</td>
                <td>${item.weightKg} kg</td>
              </tr>
              <tr>
                <td>${t('card.topSub')}</td>
                <td>${item.topSubThread}</td>
              </tr>
            </tbody>
          </table>
          <div class="equip-footer">
            <span class="equip-highlight">${item.highlight}</span>
            <button class="btn-primary btn-sm" onclick="prefillRfq('${item.id}')">
              <span>${t('card.quote')}</span>
            </button>
          </div>
        </article>
      `
      )
      .join('');
  }

  tabButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      tabButtons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      currentFilterCategory = btn.getAttribute('data-category');
      renderGrid();

      logTelemetryEvent('telemetry_logs', 'filter_equipment_category', {
        selectedCategory: currentFilterCategory
      });
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', () => {
      renderGrid();
    });
  }

  renderGrid();
}

/**
 * Returns inline SVG for social platforms.
 * @param {string} platform
 * @returns {string}
 */
function getPlatformIcon(platform) {
  if (platform === 'youtube') {
    return `<svg width="16" height="16" viewBox="0 0 24 24" fill="#EF4444" aria-hidden="true"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>`;
  }
  if (platform === 'instagram') {
    return `<svg width="16" height="16" viewBox="0 0 24 24" fill="#E1306C" aria-hidden="true"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>`;
  }
  return `<svg width="16" height="16" viewBox="0 0 24 24" fill="#1877F2" aria-hidden="true"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>`;
}

/**
 * Initializes social media & field operations feed rendering and tabs.
 */
function initMediaFeed() {
  const gridContainer = document.getElementById('mediaFeedGrid');
  const tabButtons = document.querySelectorAll('.media-tab-btn');

  function renderFeed() {
    if (!gridContainer) return;

    const filtered = filterMediaFeed(FIELD_MEDIA_FEED, currentMediaPlatform).map(localizeMediaItem);

    if (filtered.length === 0) {
      gridContainer.innerHTML = `
        <div class="grid-empty">
          ${t('media.empty')}
        </div>
      `;
      return;
    }

    gridContainer.innerHTML = filtered
      .map((item) => {
        const iconSvg = getPlatformIcon(item.platform);
        return `
          <article class="media-card" data-platform="${item.platform}" style="--platform: ${item.accentColor};">
            <div class="media-card-top">
              <span class="media-badge mono">
                ${item.badgeText}
              </span>
              <span class="media-platform-tag mono">${item.tag}</span>
            </div>
            <div class="media-card-body">
              <h4 class="media-card-title">${item.title}</h4>
              <p class="media-card-desc">${item.description}</p>
            </div>
            <div class="media-card-footer">
              <span class="media-stat-pill">
                ${iconSvg}
                <span>${item.stats}</span>
              </span>
              <a href="${item.targetUrl}" target="_blank" rel="noopener noreferrer" class="media-action-btn" data-title="${encodeURIComponent(item.title)}" data-platform="${item.platform}">
                <span>${t('media.view')}</span>
                <svg class="icon-arrow" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8"/></svg>
              </a>
            </div>
          </article>
        `;
      })
      .join('');

    // Attach outbound click telemetry
    gridContainer.querySelectorAll('.media-action-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const platform = btn.getAttribute('data-platform');
        const title = decodeURIComponent(btn.getAttribute('data-title') || '');
        logTelemetryEvent('telemetry_logs', 'social_media_outbound_click', {
          platform,
          title
        });
      });
    });
  }

  tabButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      tabButtons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      currentMediaPlatform = btn.getAttribute('data-platform') || 'ALL';
      renderFeed();
      logTelemetryEvent('telemetry_logs', 'social_media_tab_switch', {
        platform: currentMediaPlatform
      });
    });
  });

  renderFeed();
}

/**
 * Pre-fills RFQ form notes with the selected catalog item in the active language.
 * @param {string} itemId
 */
window.prefillRfq = function (itemId) {
  const item = EQUIPMENT_CATALOG.find((entry) => entry.id === itemId);
  const notesField = document.getElementById('rfqNotes');
  if (notesField && item) {
    notesField.value = t('rfq.prefill', { name: localizeCatalogItem(item).modelName });
  }
  const rfqSection = document.getElementById('teklif-al');
  if (rfqSection) {
    rfqSection.scrollIntoView({ behavior: 'smooth' });
  }
};

/**
 * Generates fresh single-use cryptographic CAPTCHA challenge.
 */
function refreshCaptcha() {
  const challenge = generateSingleUseCaptcha();
  currentCaptchaNonce = challenge.nonce;
  const questionEl = document.getElementById('captchaQuestion');
  if (questionEl) {
    questionEl.textContent = challenge.questionText;
  }
  const answerEl = document.getElementById('rfqCaptchaAnswer');
  if (answerEl) {
    answerEl.value = '';
  }
}

/**
 * Initializes RFQ form submission, validation, and feedback modal.
 */
function initRfqForm() {
  const form = document.getElementById('rfqForm');
  const refreshBtn = document.getElementById('captchaRefreshBtn');

  if (refreshBtn) {
    refreshBtn.addEventListener('click', (e) => {
      e.preventDefault();
      refreshCaptcha();
    });
  }

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const fullName = document.getElementById('rfqName')?.value || '';
      const companyName = document.getElementById('rfqCompany')?.value || '';
      const email = document.getElementById('rfqEmail')?.value || '';
      const phone = document.getElementById('rfqPhone')?.value || '';
      const productCategory = document.getElementById('rfqCategory')?.value || '';
      const targetDiameter = document.getElementById('rfqDiameter')?.value || 0;
      const targetDepth = document.getElementById('rfqDepth')?.value || 0;
      const notes = document.getElementById('rfqNotes')?.value || '';
      const captchaAnswer = document.getElementById('rfqCaptchaAnswer')?.value || '';
      const kvkkConsent = document.getElementById('rfqKvkk')?.checked || false;
      const honeypot = document.getElementById('rfqHoneypot')?.value || '';

      const captchaCheck = verifySingleUseCaptcha(currentCaptchaNonce, captchaAnswer);
      if (!captchaCheck.ok) {
        alert(captchaCheck.error ? translateEngineText(captchaCheck.error) : t('rfq.captchaFailed'));
        refreshCaptcha();
        return;
      }

      const rfqValidation = validateRfqRequest({
        full_name: fullName,
        company_name: companyName,
        email,
        phone,
        product_category: productCategory,
        target_diameter_mm: targetDiameter,
        target_depth_meters: targetDepth,
        project_notes: notes,
        kvkk_consent: kvkkConsent,
        honeypot
      });

      if (!rfqValidation.ok) {
        alert(translateEngineText(rfqValidation.error));
        refreshCaptcha();
        return;
      }

      // Log RFQ event to Firebase
      logTelemetryEvent('telemetry_logs', 'rfq_submission_success', {
        rfqCode: rfqValidation.rfqCode,
        category: productCategory,
        company: companyName
      });

      // Show receipt modal
      const modal = document.getElementById('rfqSuccessModal');
      const codeSpan = document.getElementById('modalRfqCode');
      if (codeSpan) codeSpan.textContent = rfqValidation.rfqCode;
      if (modal) modal.classList.add('active');

      form.reset();
      refreshCaptcha();
    });
  }
}

/**
 * Initializes mobile hamburger navigation toggle.
 */
function initMobileMenu() {
  const toggleBtn = document.getElementById('mobileMenuBtn');
  const navMenu = document.getElementById('navMenu');

  const header = document.getElementById('header');

  if (toggleBtn && navMenu && header) {
    const setOpen = (open) => {
      header.classList.toggle('nav-open', open);
      toggleBtn.setAttribute('aria-expanded', String(open));
    };

    toggleBtn.addEventListener('click', () => {
      setOpen(!header.classList.contains('nav-open'));
    });

    navMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setOpen(false));
    });
  }
}

/**
 * Global modal toggle helpers.
 */
window.closeModal = function (modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.remove('active');
  }
};

window.openKvkkModal = function () {
  const modal = document.getElementById('kvkkModal');
  if (modal) {
    modal.classList.add('active');
  }
};
