/* ==========================================================================
   AgriConnect — Bookmark System (LocalStorage Persistence)
   ========================================================================== */
(function (global) {
  'use strict';

  function isCropSaved(id) {
    return global.AgriStorage.getSavedCrops().includes(id);
  }

  function isSchemeSaved(id) {
    return global.AgriStorage.getSavedSchemes().includes(id);
  }

  function getTotalCount() {
    return global.AgriStorage.getSavedCrops().length + global.AgriStorage.getSavedSchemes().length;
  }

  function syncBadges() {
    const count = getTotalCount();
    document.querySelectorAll('[data-bookmark-count]').forEach((badge) => {
      badge.textContent = String(count);
      badge.style.display = count > 0 ? 'inline-flex' : 'none';
    });
  }

  function syncButtons(root = document) {
    const t = global.AgriLang ? global.AgriLang.t : (k, f) => f || k;
    root.querySelectorAll('[data-bookmark-type][data-bookmark-id]').forEach((btn) => {
      const type = btn.getAttribute('data-bookmark-type');
      const id = btn.getAttribute('data-bookmark-id');
      const saved = type === 'scheme' ? isSchemeSaved(id) : isCropSaved(id);
      btn.classList.toggle('saved', saved);
      btn.setAttribute('aria-pressed', saved ? 'true' : 'false');
      btn.setAttribute('title', saved ? t('common.bookmarked', 'Saved') : t('common.bookmark', 'Bookmark'));
      const icon = btn.querySelector('i');
      if (icon) icon.className = saved ? 'bi bi-bookmark-fill' : 'bi bi-bookmark';
      const label = btn.querySelector('[data-bookmark-label]');
      if (label) label.textContent = saved ? t('common.bookmarked', 'Saved') : t('common.bookmark', 'Bookmark');
    });
  }

  function toggle(type, id) {
    const isScheme = type === 'scheme';
    const current = isScheme ? global.AgriStorage.getSavedSchemes() : global.AgriStorage.getSavedCrops();
    let added = false;
    let next;
    if (current.includes(id)) {
      next = current.filter((x) => x !== id);
    } else {
      next = [id, ...current];
      added = true;
    }

    if (isScheme) global.AgriStorage.setSavedSchemes(next);
    else global.AgriStorage.setSavedCrops(next);

    syncBadges();
    syncButtons();

    const t = global.AgriLang.t;
    global.AgriUtils.showToast(
      added ? t('common.bookmarked', 'Saved') : t('common.remove', 'Removed'),
      added ? 'success' : 'info'
    );

    document.dispatchEvent(new CustomEvent('agri:bookmarkschange', {
      detail: { type, id, added, total: getTotalCount() }
    }));
    return added;
  }

  function clearAll() {
    global.AgriStorage.setSavedCrops([]);
    global.AgriStorage.setSavedSchemes([]);
    syncBadges();
    syncButtons();
    document.dispatchEvent(new CustomEvent('agri:bookmarkschange', { detail: { cleared: true, total: 0 } }));
  }

  function bindDelegated() {
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-bookmark-type][data-bookmark-id]');
      if (!btn) return;
      e.preventDefault();
      e.stopPropagation();
      toggle(btn.getAttribute('data-bookmark-type'), btn.getAttribute('data-bookmark-id'));
    });
  }

  global.AgriBookmarks = {
    isCropSaved,
    isSchemeSaved,
    getTotalCount,
    syncBadges,
    syncButtons,
    toggle,
    clearAll,
    init: () => {
      syncBadges();
      syncButtons();
      bindDelegated();
    }
  };
})(window);
