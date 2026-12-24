/* ==========================================================================
   AgriConnect — Browser Storage Layer (LocalStorage & SessionStorage)
   ========================================================================== */
(function (global) {
  'use strict';

  const KEYS = {
    LANG: 'agriconnect_lang',
    THEME: 'agriconnect_theme',
    REDUCED_MOTION: 'agriconnect_reduced_motion',
    BOOKMARK_CROPS: 'agriconnect_saved_crops',
    BOOKMARK_SCHEMES: 'agriconnect_saved_schemes',
    RECENT_CROPS: 'agriconnect_recent_crops',
    INQUIRIES: 'agriconnect_demo_inquiries'
  };

  function safeRead(storage, key, fallback) {
    try {
      const raw = storage.getItem(key);
      if (raw === null) return fallback;
      return JSON.parse(raw);
    } catch {
      return fallback;
    }
  }

  function safeWrite(storage, key, value) {
    try {
      storage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  }

  function safeReadStr(key, fallback) {
    try {
      return localStorage.getItem(key) || fallback;
    } catch {
      return fallback;
    }
  }

  function safeWriteStr(key, val) {
    try {
      localStorage.setItem(key, val);
      return true;
    } catch {
      return false;
    }
  }

  global.AgriStorage = {
    KEYS,
    getLang: () => safeReadStr(KEYS.LANG, 'en'),
    setLang: (lang) => safeWriteStr(KEYS.LANG, lang),

    getTheme: () => safeReadStr(KEYS.THEME, 'system'),
    setTheme: (theme) => safeWriteStr(KEYS.THEME, theme),

    getReducedMotion: () => safeRead(localStorage, KEYS.REDUCED_MOTION, false),
    setReducedMotion: (val) => safeWrite(localStorage, KEYS.REDUCED_MOTION, !!val),

    getSavedCrops: () => safeRead(localStorage, KEYS.BOOKMARK_CROPS, []),
    setSavedCrops: (arr) => safeWrite(localStorage, KEYS.BOOKMARK_CROPS, arr),

    getSavedSchemes: () => safeRead(localStorage, KEYS.BOOKMARK_SCHEMES, []),
    setSavedSchemes: (arr) => safeWrite(localStorage, KEYS.BOOKMARK_SCHEMES, arr),

    getRecentCrops: () => safeRead(localStorage, KEYS.RECENT_CROPS, []),
    addRecentCrop: (cropId) => {
      const list = safeRead(localStorage, KEYS.RECENT_CROPS, []).filter((id) => id !== cropId);
      list.unshift(cropId);
      safeWrite(localStorage, KEYS.RECENT_CROPS, list.slice(0, 6));
    },
    clearRecentCrops: () => safeWrite(localStorage, KEYS.RECENT_CROPS, []),

    addInquiry: (entry) => {
      const list = safeRead(sessionStorage, KEYS.INQUIRIES, []);
      list.unshift({ ...entry, timestamp: new Date().toISOString() });
      safeWrite(sessionStorage, KEYS.INQUIRIES, list.slice(0, 10));
    },
    getInquiries: () => safeRead(sessionStorage, KEYS.INQUIRIES, [])
  };
})(window);
