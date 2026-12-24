/* ==========================================================================
   AgriConnect — Global Search Overlay (Crops, Schemes, Markets)
   ========================================================================== */
(function (global) {
  'use strict';

  let overlay = null;
  let indexCache = null;

  function ensureOverlay() {
    if (overlay) return overlay;
    overlay = document.createElement('div');
    overlay.className = 'search-overlay';
    overlay.id = 'global-search-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', 'Search AgriConnect');
    overlay.innerHTML = `
      <div class="search-overlay-card glass-panel-strong">
        <div class="d-flex justify-content-between align-items-center mb-3">
          <h2 class="h5 mb-0" data-i18n="nav.searchTitle">Search AgriConnect</h2>
          <button type="button" class="btn-close" id="close-search-btn" aria-label="Close"></button>
        </div>
        <div class="input-group">
          <span class="input-group-text"><i class="bi bi-search"></i></span>
          <input type="search" class="form-control form-control-lg" id="global-search-input" data-i18n-placeholder="nav.searchPlaceholder" placeholder="Search crops, schemes, markets..." autocomplete="off">
        </div>
        <div class="search-results-list" id="global-search-results"></div>
      </div>
    `;
    document.body.appendChild(overlay);
    global.AgriLang.applyDomTranslations(overlay);

    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) close();
    });
    overlay.querySelector('#close-search-btn').addEventListener('click', close);
    overlay.querySelector('#global-search-input').addEventListener('input', (e) => {
      renderResults(e.target.value);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && overlay.classList.contains('open')) close();
    });
    return overlay;
  }

  async function ensureIndex() {
    if (indexCache) return indexCache;
    try {
      const [cropsData, schemesData] = await Promise.all([
        global.AgriUtils.fetchData('data/crops.json', { delayMs: 0 }),
        global.AgriUtils.fetchData('data/schemes.json', { delayMs: 0 })
      ]);
      indexCache = { crops: cropsData.crops || [], schemes: schemesData.schemes || [] };
    } catch {
      indexCache = { crops: [], schemes: [] };
    }
    return indexCache;
  }

  async function renderResults(query) {
    const listEl = document.getElementById('global-search-results');
    if (!listEl) return;
    const data = await ensureIndex();
    const lang = global.AgriLang.get();
    const t = global.AgriLang.t;
    const q = (query || '').trim().toLowerCase();
    const b = global.AgriUtils.getBasePath();
    const esc = global.AgriUtils.escapeHtml;
    const pick = global.AgriUtils.pick;

    const cropHits = data.crops.filter((c) => {
      if (!q) return true;
      return [c.name.en, c.name.mr, c.name.hi, c.shortDesc.en, c.shortDesc.mr, c.shortDesc.hi, c.category, c.season]
        .some((v) => String(v || '').toLowerCase().includes(q));
    }).slice(0, 5);

    const schemeHits = data.schemes.filter((s) => {
      if (!q) return true;
      return [s.title.en, s.title.mr, s.title.hi, s.description.en, s.description.mr, s.description.hi, s.category]
        .some((v) => String(v || '').toLowerCase().includes(q));
    }).slice(0, 4);

    if (cropHits.length === 0 && schemeHits.length === 0) {
      listEl.innerHTML = `<div class="text-center py-4 text-agri-muted"><i class="bi bi-search fs-3 d-block mb-2"></i>${esc(t('common.searchNoResults'))}</div>`;
      return;
    }

    const parts = [];
    cropHits.forEach((c) => {
      parts.push(`
        <a class="search-result-item" href="${b}pages/crop-details.html?id=${encodeURIComponent(c.id)}">
          <img src="${global.AgriUtils.resolvePath(c.image)}" alt="" width="44" height="44" style="object-fit:cover; border-radius:10px; flex-shrink:0;">
          <div class="min-w-0">
            <div class="fw-bold text-truncate">${esc(pick(c.name, lang))}</div>
            <div class="small text-agri-muted text-truncate">${esc(t(`seasons.${c.season}`))} • ${esc(t(`categories.${c.category}`))}</div>
          </div>
          <i class="bi bi-arrow-right ms-auto text-agri-muted"></i>
        </a>
      `);
    });

    schemeHits.forEach((s) => {
      parts.push(`
        <a class="search-result-item" href="${b}pages/schemes.html#${encodeURIComponent(s.id)}">
          <span class="stat-icon mb-0 flex-shrink-0" style="width:44px; height:44px; font-size:1.15rem;"><i class="bi bi-bank"></i></span>
          <div class="min-w-0">
            <div class="fw-bold text-truncate">${esc(pick(s.title, lang))}</div>
            <div class="small text-agri-muted text-truncate">${esc(pick(s.benefit, lang))}</div>
          </div>
          <i class="bi bi-arrow-right ms-auto text-agri-muted"></i>
        </a>
      `);
    });

    listEl.innerHTML = parts.join('');
  }

  async function open() {
    ensureOverlay();
    global.AgriLang.applyDomTranslations(overlay);
    overlay.classList.add('open');
    const input = document.getElementById('global-search-input');
    input.value = '';
    setTimeout(() => input.focus(), 60);
    await renderResults('');
  }

  function close() {
    if (overlay) overlay.classList.remove('open');
  }

  global.AgriSearch = { open, close };
})(window);
