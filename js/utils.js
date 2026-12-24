/* ==========================================================================
   AgriConnect — Core Utilities
   ========================================================================== */
(function (global) {
  'use strict';

  function getBasePath() {
    const p = window.location.pathname.replace(/\\/g, '/');
    return p.includes('/pages/') ? '../' : '';
  }

  function resolvePath(rel) {
    if (!rel) return '';
    if (/^(https?:|data:|#|mailto:|tel:)/.test(rel)) return rel;
    return getBasePath() + rel.replace(/^\/+/, '');
  }

  function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function pick(obj, lang) {
    if (obj === null || obj === undefined) return '';
    if (typeof obj === 'string' || typeof obj === 'number') return String(obj);
    const active = lang || (global.AgriLang ? global.AgriLang.get() : 'en');
    return obj[active] || obj.en || Object.values(obj)[0] || '';
  }

  function formatNumber(n) {
    const num = Number(n);
    if (!Number.isFinite(num)) return String(n);
    return num.toLocaleString('en-IN');
  }

  function getParam(key) {
    return new URLSearchParams(window.location.search).get(key);
  }

  const dataCache = new Map();

  async function fetchData(relativePath, options = {}) {
    const { forceFail = false, delayMs = 240, bypassCache = false } = options;
    const simulate = forceFail || getParam('simulateError') === '1';

    if (delayMs > 0) {
      await new Promise((r) => setTimeout(r, delayMs));
    }

    if (simulate) {
      throw new Error('Simulated data loading failure for testing error state.');
    }

    const url = resolvePath(relativePath);
    if (!bypassCache && dataCache.has(url)) {
      return dataCache.get(url);
    }

    const res = await fetch(url, { cache: 'no-cache' });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} loading ${relativePath}`);
    }
    const json = await res.json();
    dataCache.set(url, json);
    return json;
  }

  function clearCache() {
    dataCache.clear();
  }

  function ensureToastContainer() {
    let container = document.getElementById('agri-toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'agri-toast-container';
      container.className = 'agri-toast-container';
      container.setAttribute('aria-live', 'polite');
      container.setAttribute('aria-atomic', 'true');
      document.body.appendChild(container);
    }
    return container;
  }

  function showToast(message, type = 'success') {
    const container = ensureToastContainer();
    const icons = {
      success: 'bi-check-circle-fill text-success',
      info: 'bi-info-circle-fill text-primary',
      warning: 'bi-exclamation-triangle-fill text-warning',
      danger: 'bi-x-circle-fill text-danger'
    };
    const toast = document.createElement('div');
    toast.className = 'agri-toast';
    toast.setAttribute('role', 'status');
    toast.innerHTML = `<i class="bi ${icons[type] || icons.info} fs-5 flex-shrink-0"></i><span>${escapeHtml(message)}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px)';
      toast.style.transition = 'opacity 220ms ease, transform 220ms ease';
      setTimeout(() => toast.remove(), 240);
    }, 2800);
  }

  global.AgriUtils = {
    getBasePath,
    resolvePath,
    escapeHtml,
    pick,
    formatNumber,
    getParam,
    fetchData,
    clearCache,
    showToast
  };
})(window);
