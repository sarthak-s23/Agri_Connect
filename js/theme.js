/* ==========================================================================
   AgriConnect — Theme System (Light / Dark / System Default)
   ========================================================================== */
(function (global) {
  'use strict';

  const mediaQuery = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  let currentMode = 'system';

  function resolveTheme(mode) {
    if (mode === 'light' || mode === 'dark') return mode;
    return mediaQuery && mediaQuery.matches ? 'dark' : 'light';
  }

  function applyTheme(mode, notify = true) {
    currentMode = ['light', 'dark', 'system'].includes(mode) ? mode : 'system';
    const effective = resolveTheme(currentMode);
    document.documentElement.setAttribute('data-theme', effective);
    document.documentElement.setAttribute('data-theme-mode', currentMode);
    document.documentElement.setAttribute('data-bs-theme', effective);

    // Update toggle buttons & dropdown states
    document.querySelectorAll('[data-theme-option]').forEach((el) => {
      el.classList.toggle('active', el.getAttribute('data-theme-option') === currentMode);
    });

    document.querySelectorAll('[data-theme-toggle-icon]').forEach((icon) => {
      icon.className = effective === 'dark' ? 'bi bi-sun-fill' : 'bi bi-moon-stars-fill';
    });

    if (notify) {
      document.dispatchEvent(new CustomEvent('agri:themechange', {
        detail: { mode: currentMode, effective }
      }));
    }
  }

  function setMode(mode) {
    global.AgriStorage.setTheme(mode);
    applyTheme(mode, true);
  }

  function toggleQuick() {
    const effective = resolveTheme(currentMode);
    setMode(effective === 'dark' ? 'light' : 'dark');
  }

  function init() {
    const saved = global.AgriStorage ? global.AgriStorage.getTheme() : 'system';
    applyTheme(saved, false);

    if (mediaQuery && mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', () => {
        if (currentMode === 'system') applyTheme('system', true);
      });
    }
  }

  global.AgriTheme = {
    init,
    setMode,
    toggleQuick,
    getMode: () => currentMode,
    getEffective: () => resolveTheme(currentMode)
  };

  // Run immediately to prevent theme flash
  init();
})(window);
