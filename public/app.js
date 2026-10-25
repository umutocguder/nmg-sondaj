/**
 * Created by 11Hopem
 * Copyright (c) 2026 11Hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

import {
  COMPANY_PROFILE,
  PRODUCT_CATEGORIES,
  EQUIPMENT_CATALOG,
  calculateDrillingPerformance,
  generateSingleUseCaptcha,
  verifySingleUseCaptcha,
  validateRfqRequest,
  filterEquipmentCatalog
} from './src/lib/drillingEngine.js';

import { logTelemetryEvent } from './src/telemetry/firebaseLogger.js';

let currentCaptchaNonce = null;
let currentFilterCategory = 'ALL';

document.addEventListener('DOMContentLoaded', () => {
  initDrillingCalculator();
  initEquipmentCatalog();
  initRfqForm();
  initMobileMenu();
  refreshCaptcha();

  // Log visitor session telemetry
  logTelemetryEvent('visitor_logs', 'page_view_home', {
    referrer: document.referrer || 'direct',
    screenWidth: window.innerWidth,
    language: navigator.language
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

    document.getElementById('resRop').textContent = `${result.estimatedRopMeterPerHour} m/saat`;
    document.getElementById('resAirCfm').textContent = `${result.requiredAirFlowCfm} CFM`;
    document.getElementById('resHours').textContent = `${result.estimatedDrillHours} Saat`;
    document.getElementById('resHammer').textContent = result.recommendedHammer;
    document.getElementById('resBit').textContent = result.recommendedBitGeometry;
    document.getElementById('resFlushing').textContent = result.annularFlushingStatus;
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
  const tabButtons = document.querySelectorAll('.filter-tab-btn');

  function renderGrid() {
    if (!gridContainer) return;

    const query = searchInput ? searchInput.value : '';
    const filtered = filterEquipmentCatalog(EQUIPMENT_CATALOG, {
      categoryId: currentFilterCategory,
      searchQuery: query
    });

    if (filtered.length === 0) {
      gridContainer.innerHTML = `
        <div style="grid-column: 1/-1; text-align: center; padding: 40px; color: var(--steel-muted);">
          Arama kriterinize uygun ekipman bulunamadı. Lütfen filtreleri güncelleyiniz.
        </div>
      `;
      return;
    }

    gridContainer.innerHTML = filtered
      .map(
        (item) => `
        <article class="equipment-card">
          <div class="equip-header">
            <h4>${item.modelName}</h4>
            <span class="equip-badge">${item.sizeInches}</span>
          </div>
          <table class="equip-spec-table">
            <tbody>
              <tr>
                <td>Şaft / Diş Standardı:</td>
                <td>${item.shankType}</td>
              </tr>
              <tr>
                <td>Önerilen Delgi Çapı:</td>
                <td>${item.recommendedHoleMm}</td>
              </tr>
              <tr>
                <td>Çalışma Basıncı:</td>
                <td>${item.operatingPressureBar}</td>
              </tr>
              <tr>
                <td>Hava Tüketimi:</td>
                <td>${item.airConsumptionCfm}</td>
              </tr>
              <tr>
                <td>Net Ağırlık:</td>
                <td>${item.weightKg} kg</td>
              </tr>
              <tr>
                <td>Bağlantı Pini (Top Sub):</td>
                <td>${item.topSubThread}</td>
              </tr>
            </tbody>
          </table>
          <div class="equip-footer">
            <span class="equip-highlight">${item.highlight}</span>
            <button class="btn-primary" style="padding: 6px 14px; font-size: 0.8rem;" onclick="prefillRfq('${item.modelName}')">
              Teklif Al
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
 * Pre-fills RFQ form notes with specific product name.
 * @param {string} productName
 */
window.prefillRfq = function (productName) {
  const notesField = document.getElementById('rfqNotes');
  if (notesField) {
    notesField.value = `İlgilenilen Ürün: ${productName}. Teknik detay ve fiyat teklifi talep ediyorum.`;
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
        alert(captchaCheck.error || 'CAPTCHA doğrulaması başarısız oldu. Lütfen tekrar deneyin.');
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
        alert(rfqValidation.error);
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

  if (toggleBtn && navMenu) {
    toggleBtn.addEventListener('click', () => {
      const isVisible = navMenu.style.display === 'flex';
      navMenu.style.display = isVisible ? 'none' : 'flex';
      if (!isVisible) {
        navMenu.style.flexDirection = 'column';
        navMenu.style.position = 'absolute';
        navMenu.style.top = '80px';
        navMenu.style.left = '0';
        navMenu.style.width = '100%';
        navMenu.style.background = '#090B10';
        navMenu.style.padding = '20px';
        navMenu.style.borderBottom = '1px solid var(--border-color)';
      }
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
