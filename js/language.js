/* ==========================================================================
   AgriConnect — Complete Multilingual i18n Engine (EN / MR / HI)
   ========================================================================== */
(function (global) {
  'use strict';

  const SUPPORTED = ['en', 'mr', 'hi'];
  const LABELS = {
    en: { native: 'English', short: 'EN' },
    mr: { native: 'मराठी', short: 'मर' },
    hi: { native: 'हिन्दी', short: 'हिं' }
  };

  const dicts = {};
  let activeLang = 'en';

  function getNested(obj, path) {
    return path.split('.').reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), obj);
  }

  function t(key, fallback) {
    const val = getNested(dicts[activeLang], key);
    if (val !== undefined) return val;
    const enVal = getNested(dicts.en, key);
    if (enVal !== undefined) return enVal;
    return fallback !== undefined ? fallback : key;
  }

  async function loadDict(lang) {
    if (dicts[lang]) return dicts[lang];
    const url = global.AgriUtils.resolvePath(`data/translations/${lang}.json`);
    const res = await fetch(url, { cache: 'no-cache' });
    if (!res.ok) throw new Error(`Failed loading dictionary: ${lang}`);
    dicts[lang] = await res.json();
    return dicts[lang];
  }

  function applyDomTranslations(root = document) {
    document.documentElement.setAttribute('lang', activeLang);

    root.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      const translated = t(key);
      if (translated && translated !== key) {
        el.textContent = translated;
      }
    });

    root.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      const key = el.getAttribute('data-i18n-placeholder');
      el.setAttribute('placeholder', t(key));
    });

    root.querySelectorAll('[data-i18n-aria]').forEach((el) => {
      const key = el.getAttribute('data-i18n-aria');
      el.setAttribute('aria-label', t(key));
    });

    root.querySelectorAll('[data-i18n-title]').forEach((el) => {
      const key = el.getAttribute('data-i18n-title');
      el.setAttribute('title', t(key));
    });

    // Update page title if page key exists
    const titleKey = document.body ? document.body.getAttribute('data-page-title-key') : null;
    if (titleKey) {
      document.title = `${t(titleKey)} | ${t('meta.siteName')}`;
    }

    // Update language selectors
    document.querySelectorAll('[data-lang-current]').forEach((el) => {
      el.textContent = LABELS[activeLang].short;
    });
    document.querySelectorAll('[data-lang-option]').forEach((el) => {
      const code = el.getAttribute('data-lang-option');
      el.classList.toggle('active', code === activeLang);
    });
  }

  async function setLanguage(lang, notify = true) {
    const target = SUPPORTED.includes(lang) ? lang : 'en';
    await (target === 'en' ? loadDict('en') : Promise.all([loadDict('en'), loadDict(target)]));
    activeLang = target;
    global.AgriStorage.setLang(target);
    applyDomTranslations(document);

    if (notify) {
      document.dispatchEvent(new CustomEvent('agri:langchange', { detail: { lang: activeLang } }));
    }
    return activeLang;
  }

  async function init() {
    const saved = global.AgriStorage.getLang();
    activeLang = SUPPORTED.includes(saved) ? saved : 'en';
    try {
      await (activeLang === 'en' ? loadDict('en') : Promise.all([loadDict('en'), loadDict(activeLang)]));
    } catch (err) {
      console.warn('Translation load issue:', err);
    }
    applyDomTranslations(document);
  }

  global.AgriLang = {
    SUPPORTED,
    LABELS,
    init,
    t,
    setLanguage,
    applyDomTranslations,
    get: () => activeLang
  };
})(window);
