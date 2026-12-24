/* ==========================================================================
   AgriConnect — Main Page Orchestrator
   Initializes all 9 portal pages with skeletons, states, filters & i18n sync
   ========================================================================== */
(function (global) {
  'use strict';

  const U = () => global.AgriUtils;
  const L = () => global.AgriLang;
  const Sk = () => global.AgriSkeletons;

  function renderCropCard(crop) {
    const lang = L().get();
    const t = L().t;
    const esc = U().escapeHtml;
    const pick = U().pick;
    const b = U().getBasePath();
    const saved = global.AgriBookmarks.isCropSaved(crop.id);

    return `
      <div class="col-12 col-sm-6 col-lg-4" data-reveal>
        <article class="agri-card crop-card">
          <div class="agri-card-media crop-card-media">
            <img src="${U().resolvePath(crop.image)}" alt="${esc(pick(crop.name, lang))}" loading="lazy" width="600" height="450">
            <div class="crop-card-blur-layer" aria-hidden="true"></div>
            <div class="crop-card-scrim" aria-hidden="true"></div>
            <span class="media-badge-tl"><i class="bi bi-calendar-event me-1"></i>${esc(t(`seasons.${crop.season}`))}</span>
            <button type="button" class="bookmark-btn ${saved ? 'saved' : ''}" data-bookmark-type="crop" data-bookmark-id="${esc(crop.id)}" aria-label="${esc(t('common.bookmark'))}">
              <i class="bi ${saved ? 'bi-bookmark-fill' : 'bi-bookmark'}"></i>
            </button>
          </div>
          <div class="agri-card-body crop-card-body">
            <div class="crop-card-meta">
              <span class="crop-card-cat">${esc(t(`categories.${crop.category}`))}</span>
              <span class="crop-card-dur"><i class="bi bi-clock me-1"></i>${esc(crop.durationDays)} ${esc(t('crops.days'))}</span>
            </div>
            <h3 class="crop-card-title">${esc(pick(crop.name, lang))}</h3>
            <p class="crop-card-desc">${esc(pick(crop.shortDesc, lang))}</p>
            <div class="agri-card-footer crop-card-footer">
              <span class="crop-card-yield">${esc(pick(crop.yield, lang))}</span>
              <a href="${b}pages/crop-details.html?id=${encodeURIComponent(crop.id)}" class="btn crop-card-btn btn-sm">
                <span>${esc(t('common.viewDetails'))}</span>
                <i class="bi bi-arrow-right"></i>
              </a>
            </div>
          </div>
        </article>
      </div>
    `;
  }

  function bindRetry(container, fn) {
    container.querySelectorAll('[data-retry-id]').forEach((btn) => {
      btn.addEventListener('click', () => fn(false));
    });
  }

  /* ---------------------- HOME PAGE ---------------------- */
  async function initHome() {
    const featuredHost = document.getElementById('home-featured-crops');
    const seasonHost = document.getElementById('home-seasonal-cards');
    if (featuredHost) featuredHost.innerHTML = Sk().cropCardsSkeleton(3);

    // Mount Three.js Lab
    global.AgriThree.createLab('home-three-lab');

    async function loadHome(forceFail = false) {
      try {
        const [cropsData, seasonalData, weatherData] = await Promise.all([
          U().fetchData('data/crops.json', { forceFail }),
          U().fetchData('data/seasonal.json', { forceFail }),
          U().fetchData('data/weather.json', { forceFail })
        ]);

        const paint = () => {
          const lang = L().get();
          const featured = (cropsData.crops || []).filter((c) => c.featured).slice(0, 6);
          if (featuredHost) {
            featuredHost.innerHTML = featured.map(renderCropCard).join('');
            global.AgriAnimations.observeElements(featuredHost);
          }

          if (seasonHost) {
            seasonHost.innerHTML = (seasonalData.seasons || []).map((s) => `
              <div class="col-12 col-md-4" data-reveal>
                <div class="feature-tile">
                  <div class="stat-icon"><i class="bi ${U().escapeHtml(s.icon)}"></i></div>
                  <span class="season-pill season-${U().escapeHtml(s.id)} mb-2">${U().escapeHtml(U().pick(s.months, lang))}</span>
                  <h3 class="h5 mb-2">${U().escapeHtml(U().pick(s.title, lang))}</h3>
                  <p class="small mb-3">${U().escapeHtml(U().pick(s.summary, lang))}</p>
                  <a href="pages/seasonal-farming.html#${U().escapeHtml(s.id)}" class="fw-bold small text-agri-primary">
                    ${U().escapeHtml(L().t('common.learnMore'))} <i class="bi bi-arrow-right"></i>
                  </a>
                </div>
              </div>
            `).join('');
            global.AgriAnimations.observeElements(seasonHost);
          }

          const heroTemp = document.getElementById('hero-widget-temp');
          const heroCond = document.getElementById('hero-widget-cond');
          if (heroTemp && weatherData.regions && weatherData.regions[0]) {
            const p = weatherData.regions[0];
            heroTemp.textContent = `${p.temp}°C`;
            heroCond.textContent = U().pick(p.condition, lang);
          }

          global.AgriCharts.renderProductionChart('home-chart-production', cropsData.crops || []);
          global.AgriCharts.renderSeasonDistributionChart('home-chart-seasons', cropsData.crops || []);
          global.AgriBookmarks.syncButtons();
        };

        paint();
        document.addEventListener('agri:langchange', paint);
      } catch (err) {
        if (featuredHost) {
          featuredHost.innerHTML = `<div class="col-12">${Sk().errorState(err.message, 'home-retry')}</div>`;
          bindRetry(featuredHost, loadHome);
        }
      }
    }
    await loadHome();
  }

  /* ---------------------- CROPS LIST PAGE ---------------------- */
  async function initCrops() {
    const grid = document.getElementById('crops-grid');
    const searchInput = document.getElementById('crops-search-input');
    const sortSelect = document.getElementById('crops-sort-select');
    const chipsWrap = document.getElementById('crops-season-chips');
    const simErrBtn = document.getElementById('crops-sim-error-btn');
    if (!grid) return;

    let allCrops = [];
    let activeSeason = 'all';

    function renderList() {
      const lang = L().get();
      const q = (searchInput ? searchInput.value : '').trim().toLowerCase();
      let list = allCrops.filter((c) => {
        const matchSeason = activeSeason === 'all' || c.season === activeSeason;
        const matchQuery = !q || [c.name.en, c.name.mr, c.name.hi, c.soil.en, c.soil.mr, c.soil.hi, c.category]
          .some((v) => String(v || '').toLowerCase().includes(q));
        return matchSeason && matchQuery;
      });

      const sortBy = sortSelect ? sortSelect.value : 'name';
      list.sort((a, b) => {
        if (sortBy === 'duration') return parseInt(a.durationDays, 10) - parseInt(b.durationDays, 10);
        return U().pick(a.name, lang).localeCompare(U().pick(b.name, lang));
      });

      if (list.length === 0) {
        grid.innerHTML = `<div class="col-12">${Sk().emptyState('common.emptyTitle', 'common.emptyDesc', 'reset-crops-btn')}</div>`;
        const resetBtn = document.getElementById('reset-crops-btn');
        if (resetBtn) {
          resetBtn.addEventListener('click', () => {
            if (searchInput) searchInput.value = '';
            activeSeason = 'all';
            syncChips();
            renderList();
          });
        }
        return;
      }

      grid.innerHTML = list.map(renderCropCard).join('');
      global.AgriAnimations.observeElements(grid);
      global.AgriBookmarks.syncButtons(grid);
    }

    function syncChips() {
      if (!chipsWrap) return;
      chipsWrap.querySelectorAll('[data-season-filter]').forEach((btn) => {
        btn.classList.toggle('active', btn.getAttribute('data-season-filter') === activeSeason);
      });
    }

    async function load(forceFail = false) {
      grid.innerHTML = Sk().cropCardsSkeleton(6);
      try {
        const data = await U().fetchData('data/crops.json', { forceFail, delayMs: 280 });
        allCrops = data.crops || [];
        renderList();
      } catch (err) {
        grid.innerHTML = `<div class="col-12">${Sk().errorState(err.message, 'crops-retry')}</div>`;
        bindRetry(grid, load);
      }
    }

    if (searchInput) searchInput.addEventListener('input', renderList);
    if (sortSelect) sortSelect.addEventListener('change', renderList);
    if (chipsWrap) {
      chipsWrap.querySelectorAll('[data-season-filter]').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeSeason = btn.getAttribute('data-season-filter');
          syncChips();
          renderList();
        });
      });
    }
    if (simErrBtn) simErrBtn.addEventListener('click', () => load(true));

    document.addEventListener('agri:langchange', renderList);
    await load();
  }

  /* ---------------------- CROP DETAILS PAGE ---------------------- */
  async function initCropDetails() {
    const host = document.getElementById('crop-detail-host');
    const relatedHost = document.getElementById('crop-related-grid');
    if (!host) return;
    host.innerHTML = Sk().detailSkeleton();

    const cropId = U().getParam('id') || 'rice';

    async function load(forceFail = false) {
      try {
        const data = await U().fetchData('data/crops.json', { forceFail });
        const crops = data.crops || [];
        const crop = crops.find((c) => c.id === cropId);

        if (!crop) {
          host.innerHTML = Sk().emptyState('crops.notFound', 'crops.notFoundDesc');
          return;
        }

        global.AgriStorage.addRecentCrop(crop.id);

        const paint = () => {
          const lang = L().get();
          const t = L().t;
          const esc = U().escapeHtml;
          const pick = U().pick;
          const saved = global.AgriBookmarks.isCropSaved(crop.id);
          document.title = `${pick(crop.name, lang)} | ${t('meta.siteName')}`;

          const waterMap = {
            low: t('crops.waterLow'),
            medium: t('crops.waterMedium'),
            high: t('crops.waterHigh')
          };

          host.innerHTML = `
            <div class="row g-4 align-items-start">
              <div class="col-12 col-lg-5">
                <div class="agri-card">
                  <div class="agri-card-media" style="aspect-ratio: 4/3;">
                    <img src="${U().resolvePath(crop.image)}" alt="${esc(pick(crop.name, lang))}">
                    <span class="media-badge-tl">${esc(t(`seasons.${crop.season}`))}</span>
                  </div>
                  <div class="p-3 d-flex justify-content-between align-items-center gap-2">
                    <span class="small fst-italic text-agri-muted">${esc(crop.scientificName)}</span>
                    <button type="button" class="btn btn-agri-outline btn-sm bookmark-btn-inline ${saved ? 'saved' : ''}" data-bookmark-type="crop" data-bookmark-id="${esc(crop.id)}">
                      <i class="bi ${saved ? 'bi-bookmark-fill' : 'bi-bookmark'}"></i>
                      <span data-bookmark-label>${esc(saved ? t('common.bookmarked') : t('common.bookmark'))}</span>
                    </button>
                  </div>
                </div>
              </div>
              <div class="col-12 col-lg-7">
                <span class="season-pill season-${esc(crop.season)} mb-2">${esc(t(`categories.${crop.category}`))}</span>
                <h1 class="display-6 fw-bold mb-2">${esc(pick(crop.name, lang))}</h1>
                <p class="lead fs-6 mb-4">${esc(pick(crop.description, lang))}</p>
                <div class="row g-3 mb-4">
                  <div class="col-6 col-md-4"><div class="spec-item"><div class="spec-label">${esc(t('crops.duration'))}</div><div class="spec-value">${esc(crop.durationDays)} ${esc(t('crops.days'))}</div></div></div>
                  <div class="col-6 col-md-4"><div class="spec-item"><div class="spec-label">${esc(t('crops.waterNeed'))}</div><div class="spec-value">${esc(waterMap[crop.waterNeed] || crop.waterNeed)}</div></div></div>
                  <div class="col-12 col-md-4"><div class="spec-item"><div class="spec-label">${esc(t('crops.expectedYield'))}</div><div class="spec-value text-agri-primary">${esc(pick(crop.yield, lang))}</div></div></div>
                </div>
                <div class="row g-3">
                  ${[
                    ['bi-layers', 'crops.soil', crop.soil],
                    ['bi-thermometer-sun', 'crops.climate', crop.climate],
                    ['bi-calendar-check', 'crops.sowing', crop.sowing],
                    ['bi-droplet', 'crops.irrigation', crop.irrigation],
                    ['bi-flask', 'crops.fertilizer', crop.fertilizer],
                    ['bi-shield-check', 'crops.pests', crop.pests],
                    ['bi-scissors', 'crops.harvesting', crop.harvesting]
                  ].map(([icon, labelKey, val]) => `
                    <div class="col-12 col-md-6">
                      <div class="feature-tile p-3">
                        <div class="d-flex align-items-center gap-2 mb-1">
                          <i class="bi ${icon} text-agri-primary"></i>
                          <h2 class="h6 mb-0">${esc(t(labelKey))}</h2>
                        </div>
                        <p class="small mb-0">${esc(pick(val, lang))}</p>
                      </div>
                    </div>
                  `).join('')}
                </div>
              </div>
            </div>
          `;

          if (relatedHost) {
            relatedHost.innerHTML = crops.filter((c) => c.id !== crop.id).slice(0, 3).map(renderCropCard).join('');
            global.AgriAnimations.observeElements(relatedHost);
          }
          global.AgriBookmarks.syncButtons();
        };

        paint();
        document.addEventListener('agri:langchange', paint);
      } catch (err) {
        host.innerHTML = Sk().errorState(err.message, 'detail-retry');
        bindRetry(host, load);
      }
    }
    await load();
  }

  /* ---------------------- SEASONAL FARMING PAGE ---------------------- */
  async function initSeasonal() {
    const tabsHost = document.getElementById('seasonal-tabs-host');
    const detailHost = document.getElementById('seasonal-detail-host');
    const calHost = document.getElementById('seasonal-calendar-grid');
    if (!detailHost) return;

    let activeId = (window.location.hash || '#kharif').replace('#', '');
    if (!['kharif', 'rabi', 'zaid'].includes(activeId)) activeId = 'kharif';

    try {
      const data = await U().fetchData('data/seasonal.json');

      const paint = () => {
        const lang = L().get();
        const t = L().t;
        const esc = U().escapeHtml;
        const pick = U().pick;

        if (tabsHost) {
          tabsHost.innerHTML = data.seasons.map((s) => `
            <button type="button" class="agri-tab-btn ${s.id === activeId ? 'active' : ''}" data-season-tab="${esc(s.id)}">
              <i class="bi ${esc(s.icon)}"></i>
              <span>${esc(t(`seasons.${s.id}`))}</span>
            </button>
          `).join('');
          tabsHost.querySelectorAll('[data-season-tab]').forEach((btn) => {
            btn.addEventListener('click', () => {
              activeId = btn.getAttribute('data-season-tab');
              paint();
            });
          });
        }

        const current = data.seasons.find((s) => s.id === activeId) || data.seasons[0];
        detailHost.innerHTML = `
          <div class="glass-panel-strong p-4 p-lg-5" id="${esc(current.id)}">
            <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
              <span class="season-pill season-${esc(current.id)}"><i class="bi ${esc(current.icon)}"></i>${esc(pick(current.months, lang))}</span>
            </div>
            <h2 class="h3 mb-2">${esc(pick(current.title, lang))}</h2>
            <p class="mb-4">${esc(pick(current.summary, lang))}</p>

            <h3 class="h6 text-uppercase text-agri-muted fw-bold mb-2">${esc(t('seasonal.recommendedCrops'))}</h3>
            <div class="d-flex flex-wrap gap-2 mb-4">
              ${current.recommendedCrops.map((rc) => `<span class="badge rounded-pill bg-success-subtle text-success-emphasis px-3 py-2">${esc(pick(rc, lang))}</span>`).join('')}
            </div>

            <div class="row g-3">
              <div class="col-12 col-md-4"><div class="feature-tile"><div class="stat-icon"><i class="bi bi-layers"></i></div><h4 class="h6">${esc(t('seasonal.soilPrep'))}</h4><p class="small mb-0">${esc(pick(current.soilPrep, lang))}</p></div></div>
              <div class="col-12 col-md-4"><div class="feature-tile"><div class="stat-icon"><i class="bi bi-droplet"></i></div><h4 class="h6">${esc(t('seasonal.irrigationGuide'))}</h4><p class="small mb-0">${esc(pick(current.irrigation, lang))}</p></div></div>
              <div class="col-12 col-md-4"><div class="feature-tile"><div class="stat-icon"><i class="bi bi-flower1"></i></div><h4 class="h6">${esc(t('seasonal.fertilizerGuide'))}</h4><p class="small mb-0">${esc(pick(current.fertilizer, lang))}</p></div></div>
            </div>
          </div>
        `;

        if (calHost) {
          calHost.innerHTML = data.calendar.map((item) => `
            <div class="col-12 col-sm-6 col-lg-3" data-reveal>
              <div class="month-card season-border-${esc(item.season)}">
                <div class="d-flex justify-content-between align-items-center mb-2">
                  <span class="fw-bold">${esc(pick(item.m, lang))}</span>
                  <span class="season-pill season-${esc(item.season)}">${esc(t(`seasons.${item.season}`))}</span>
                </div>
                <p class="small mb-0">${esc(pick(item.task, lang))}</p>
              </div>
            </div>
          `).join('');
          global.AgriAnimations.observeElements(calHost);
        }
      };

      paint();
      document.addEventListener('agri:langchange', paint);
    } catch (err) {
      detailHost.innerHTML = Sk().errorState(err.message);
    }
  }

  /* ---------------------- WEATHER PAGE ---------------------- */
  async function initWeather() {
    const host = document.getElementById('weather-dashboard-host');
    const selectEl = document.getElementById('weather-region-select');
    const simErrBtn = document.getElementById('weather-sim-error-btn');
    if (!host) return;

    let data = null;
    let activeRegionId = 'pune';

    function paint() {
      if (!data) return;
      const lang = L().get();
      const t = L().t;
      const esc = U().escapeHtml;
      const pick = U().pick;
      const region = data.regions.find((r) => r.id === activeRegionId) || data.regions[0];

      if (selectEl) {
        selectEl.innerHTML = data.regions.map((r) => `<option value="${esc(r.id)}" ${r.id === region.id ? 'selected' : ''}>${esc(pick(r.name, lang))}</option>`).join('');
      }

      const discEl = document.getElementById('weather-disclaimer');
      if (discEl) discEl.textContent = pick(data.disclaimer, lang);

      host.innerHTML = `
        <div class="row g-4">
          <div class="col-12 col-lg-7">
            <div class="weather-hero-card h-100 d-flex flex-column justify-content-between">
              <div class="d-flex justify-content-between align-items-start gap-2 position-relative">
                <div>
                  <span class="badge bg-warning text-dark mb-2"><i class="bi bi-info-circle me-1"></i>${esc(t('common.sampleBadge'))}</span>
                  <h2 class="h3 text-white mb-1">${esc(pick(region.name, lang))}</h2>
                  <p class="weather-muted mb-0">${esc(pick(region.condition, lang))}</p>
                </div>
                <i class="bi ${esc(region.conditionIcon)} display-4 text-warning"></i>
              </div>
              <div class="d-flex flex-wrap align-items-end justify-content-between gap-3 mt-4 position-relative">
                <div class="weather-temp-xl">${region.temp}°C</div>
                <div class="text-end">
                  <div class="small weather-muted">${esc(t('weather.feelsLike'))}: <strong class="text-white">${region.feelsLike}°C</strong></div>
                  <div class="small weather-muted">${esc(t('weather.uvIndex'))}: <strong class="text-white">${region.uvIndex}</strong></div>
                </div>
              </div>
              <div class="mt-4 p-3 rounded-3 position-relative" style="background: rgba(255,255,255,0.14);">
                <div class="small fw-bold text-warning mb-1"><i class="bi bi-lightbulb me-1"></i>${esc(t('weather.advisoryTitle'))}</div>
                <p class="small mb-0 text-white">${esc(pick(region.advisory, lang))}</p>
              </div>
            </div>
          </div>

          <div class="col-12 col-lg-5">
            <div class="row g-3 h-100">
              ${[
                ['bi-droplet-half', 'weather.humidity', `${region.humidity}%`],
                ['bi-cloud-rain', 'weather.rainfall', `${region.rainfallMm} mm`],
                ['bi-wind', 'weather.wind', `${region.windKmh} km/h`],
                ['bi-brightness-high', 'weather.uvIndex', `${region.uvIndex} / 11`]
              ].map(([icon, k, val]) => `
                <div class="col-6">
                  <div class="glass-panel stat-card d-flex flex-column justify-content-center">
                    <div class="stat-icon"><i class="bi ${icon}"></i></div>
                    <div class="stat-value fs-4">${esc(val)}</div>
                    <div class="stat-label">${esc(t(k))}</div>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>

        <h3 class="h5 mt-5 mb-3">${esc(t('weather.forecastTitle'))}</h3>
        <div class="row g-3">
          ${region.forecast.map((d) => `
            <div class="col-6 col-sm-4 col-lg">
              <div class="weather-day-tile">
                <div class="fw-bold mb-2">${esc(pick(d.day, lang))}</div>
                <i class="bi ${esc(d.icon)} fs-2 text-agri-accent d-block mb-2"></i>
                <div class="fw-bold">${d.high}° <span class="text-agri-muted fw-normal">/ ${d.low}°</span></div>
                <div class="small text-agri-muted mt-1"><i class="bi bi-umbrella me-1"></i>${d.rain}%</div>
              </div>
            </div>
          `).join('')}
        </div>
      `;

      global.AgriCharts.renderRainfallChart('weather-rain-chart', data);
    }

    async function load(forceFail = false) {
      host.innerHTML = Sk().weatherSkeleton();
      try {
        data = await U().fetchData('data/weather.json', { forceFail, delayMs: 280 });
        paint();
      } catch (err) {
        host.innerHTML = Sk().errorState(err.message, 'weather-retry');
        bindRetry(host, load);
      }
    }

    if (selectEl) {
      selectEl.addEventListener('change', (e) => {
        activeRegionId = e.target.value;
        paint();
      });
    }
    if (simErrBtn) simErrBtn.addEventListener('click', () => load(true));

    document.addEventListener('agri:langchange', paint);
    await load();
  }

  /* ---------------------- MARKET PAGE ---------------------- */
  async function initMarket() {
    const tableHost = document.getElementById('market-table-host');
    const searchEl = document.getElementById('market-search-input');
    const catEl = document.getElementById('market-category-select');
    const trendSel = document.getElementById('market-trend-crop-select');
    if (!tableHost) return;

    let marketData = null;
    let cropsMap = {};

    function paintTable() {
      if (!marketData) return;
      const lang = L().get();
      const t = L().t;
      const esc = U().escapeHtml;
      const pick = U().pick;
      const q = (searchEl ? searchEl.value : '').trim().toLowerCase();
      const cat = catEl ? catEl.value : 'all';

      const discEl = document.getElementById('market-disclaimer');
      if (discEl) discEl.textContent = pick(marketData.disclaimer, lang);

      const rows = marketData.prices.filter((p) => {
        const c = cropsMap[p.cropId];
        const cropNames = c ? [c.name.en, c.name.mr, c.name.hi] : [p.cropId];
        const matchCat = cat === 'all' || p.category === cat;
        const matchQ = !q || [...cropNames, p.market.en, p.market.mr, p.market.hi].some((v) => String(v || '').toLowerCase().includes(q));
        return matchCat && matchQ;
      });

      if (rows.length === 0) {
        tableHost.innerHTML = Sk().emptyState('common.emptyTitle', 'common.emptyDesc');
        return;
      }

      tableHost.innerHTML = `
        <div class="agri-table-wrap">
          <table class="agri-table">
            <thead>
              <tr>
                <th>${esc(t('market.cropCol'))}</th>
                <th>${esc(t('market.marketCol'))}</th>
                <th>${esc(t('market.minCol'))}</th>
                <th>${esc(t('market.maxCol'))}</th>
                <th>${esc(t('market.modalCol'))}</th>
                <th>${esc(t('market.mspCol'))}</th>
                <th>${esc(t('market.trendCol'))}</th>
              </tr>
            </thead>
            <tbody>
              ${rows.map((p) => {
                const c = cropsMap[p.cropId];
                const trendClass = p.changePct > 0 ? 'trend-up' : (p.changePct < 0 ? 'trend-down' : 'trend-flat');
                const trendIcon = p.changePct > 0 ? 'bi-arrow-up-right' : (p.changePct < 0 ? 'bi-arrow-down-right' : 'bi-dash');
                return `
                  <tr>
                    <td class="fw-bold">${esc(c ? pick(c.name, lang) : p.cropId)}</td>
                    <td>${esc(pick(p.market, lang))}</td>
                    <td>₹${U().formatNumber(p.minPrice)}</td>
                    <td>₹${U().formatNumber(p.maxPrice)}</td>
                    <td class="fw-bold text-agri-primary">₹${U().formatNumber(p.modalPrice)}</td>
                    <td>${p.msp ? `₹${U().formatNumber(p.msp)}` : `<span class="small text-agri-muted">${esc(t('market.mspNotSet'))}</span>`}</td>
                    <td class="${trendClass}"><i class="bi ${trendIcon} me-1"></i>${p.changePct > 0 ? '+' : ''}${p.changePct}%</td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      `;
    }

    function paintCharts() {
      if (!marketData) return;
      const cropKey = trendSel ? trendSel.value : 'onion';
      global.AgriCharts.renderPriceTrendChart('market-trend-chart', marketData, cropKey);
      global.AgriCharts.renderMarketComparisonChart('market-compare-chart', marketData);
    }

    async function load(forceFail = false) {
      tableHost.innerHTML = Sk().tableSkeleton(6, 7);
      try {
        const [mData, cData] = await Promise.all([
          U().fetchData('data/market.json', { forceFail, delayMs: 260 }),
          U().fetchData('data/crops.json', { forceFail, delayMs: 0 })
        ]);
        marketData = mData;
        cropsMap = Object.fromEntries((cData.crops || []).map((c) => [c.id, c]));
        paintTable();
        paintCharts();
      } catch (err) {
        tableHost.innerHTML = Sk().errorState(err.message, 'market-retry');
        bindRetry(tableHost, load);
      }
    }

    if (searchEl) searchEl.addEventListener('input', paintTable);
    if (catEl) catEl.addEventListener('change', paintTable);
    if (trendSel) trendSel.addEventListener('change', paintCharts);

    document.addEventListener('agri:langchange', () => {
      paintTable();
      paintCharts();
    });
    await load();
  }

  /* ---------------------- SCHEMES PAGE ---------------------- */
  async function initSchemes() {
    const grid = document.getElementById('schemes-grid');
    const searchEl = document.getElementById('schemes-search-input');
    const levelEl = document.getElementById('schemes-level-select');
    if (!grid) return;

    let schemes = [];

    function render() {
      const lang = L().get();
      const t = L().t;
      const esc = U().escapeHtml;
      const pick = U().pick;
      const q = (searchEl ? searchEl.value : '').trim().toLowerCase();
      const level = levelEl ? levelEl.value : 'all';

      const list = schemes.filter((s) => {
        const matchLvl = level === 'all' || s.level === level;
        const matchQ = !q || [s.title.en, s.title.mr, s.title.hi, s.description.en, s.benefit.en, s.category]
          .some((v) => String(v || '').toLowerCase().includes(q));
        return matchLvl && matchQ;
      });

      if (list.length === 0) {
        grid.innerHTML = `<div class="col-12">${Sk().emptyState('common.emptyTitle', 'common.emptyDesc')}</div>`;
        return;
      }

      grid.innerHTML = list.map((s) => {
        const saved = global.AgriBookmarks.isSchemeSaved(s.id);
        const docs = s.documents[lang] || s.documents.en || [];
        return `
          <div class="col-12 col-lg-6" id="${esc(s.id)}" data-reveal>
            <article class="agri-card p-4">
              <div class="d-flex justify-content-between align-items-start gap-2 mb-3">
                <div class="d-flex flex-wrap gap-2">
                  <span class="season-pill ${s.level === 'central' ? 'season-rabi' : 'season-zaid'}">${esc(s.level === 'central' ? t('schemes.levelCentral') : t('schemes.levelState'))}</span>
                  <span class="season-pill season-kharif">${esc(t(`categories.${s.category}`))}</span>
                </div>
                <button type="button" class="bookmark-btn bookmark-btn-inline ${saved ? 'saved' : ''}" data-bookmark-type="scheme" data-bookmark-id="${esc(s.id)}" aria-label="${esc(t('common.bookmark'))}">
                  <i class="bi ${saved ? 'bi-bookmark-fill' : 'bi-bookmark'}"></i>
                </button>
              </div>
              <h2 class="h5 mb-2">${esc(pick(s.title, lang))}</h2>
              <div class="fw-bold text-agri-primary mb-2"><i class="bi bi-award me-1"></i>${esc(pick(s.benefit, lang))}</div>
              <p class="small mb-3">${esc(pick(s.description, lang))}</p>

              <div class="p-3 rounded-3 bg-agri-alt mb-3">
                <div class="small fw-bold mb-1">${esc(t('schemes.eligibility'))}</div>
                <div class="small text-agri-muted mb-2">${esc(pick(s.eligibility, lang))}</div>
                <div class="small fw-bold mb-1">${esc(t('schemes.documents'))}</div>
                <div class="d-flex flex-wrap gap-1 mb-2">
                  ${docs.map((d) => `<span class="badge bg-body text-body border border-agri fw-normal">${esc(d)}</span>`).join('')}
                </div>
                <div class="small fw-bold mb-1">${esc(t('schemes.howToApply'))}</div>
                <div class="small text-agri-muted">${esc(pick(s.howToApply, lang))}</div>
              </div>

              <div class="mt-auto">
                <a href="${esc(s.officialUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-agri-primary btn-sm">
                  <span>${esc(t('schemes.visitOfficial'))}</span>
                  <i class="bi bi-box-arrow-up-right"></i>
                </a>
              </div>
            </article>
          </div>
        `;
      }).join('');

      global.AgriAnimations.observeElements(grid);
      global.AgriBookmarks.syncButtons(grid);
    }

    async function load(forceFail = false) {
      grid.innerHTML = Sk().schemeCardsSkeleton(4);
      try {
        const data = await U().fetchData('data/schemes.json', { forceFail, delayMs: 260 });
        schemes = data.schemes || [];
        render();
      } catch (err) {
        grid.innerHTML = `<div class="col-12">${Sk().errorState(err.message, 'schemes-retry')}</div>`;
        bindRetry(grid, load);
      }
    }

    if (searchEl) searchEl.addEventListener('input', render);
    if (levelEl) levelEl.addEventListener('change', render);
    document.addEventListener('agri:langchange', render);
    await load();
  }

  /* ---------------------- SUPPORT PAGE ---------------------- */
  async function initSupport() {
    const probHost = document.getElementById('support-problems-grid');
    const faqHost = document.getElementById('support-faq-accordion');
    const helpHost = document.getElementById('support-helplines-grid');
    const form = document.getElementById('support-inquiry-form');
    const feedback = document.getElementById('support-form-feedback');

    if (probHost) {
      try {
        const data = await U().fetchData('data/support.json');
        const paint = () => {
          const lang = L().get();
          const t = L().t;
          const esc = U().escapeHtml;
          const pick = U().pick;

          probHost.innerHTML = data.problems.map((p) => `
            <div class="col-12 col-md-4" data-reveal>
              <div class="feature-tile">
                <span class="season-pill season-zaid mb-2"><i class="bi ${esc(p.icon)}"></i>${esc(pick(p.badge, lang))}</span>
                <h3 class="h5 mb-2">${esc(pick(p.title, lang))}</h3>
                <p class="small mb-2"><strong>${esc(t('support.symptom'))}:</strong> ${esc(pick(p.symptom, lang))}</p>
                <p class="small mb-0 text-agri-primary"><strong>${esc(t('support.action'))}:</strong> ${esc(pick(p.action, lang))}</p>
              </div>
            </div>
          `).join('');

          if (faqHost) {
            faqHost.innerHTML = data.faqs.map((f, idx) => `
              <div class="accordion-item">
                <h2 class="accordion-header" id="faq-h-${idx}">
                  <button class="accordion-button ${idx === 0 ? '' : 'collapsed'}" type="button" data-bs-toggle="collapse" data-bs-target="#faq-c-${idx}" aria-expanded="${idx === 0 ? 'true' : 'false'}" aria-controls="faq-c-${idx}">
                    ${esc(pick(f.q, lang))}
                  </button>
                </h2>
                <div id="faq-c-${idx}" class="accordion-collapse collapse ${idx === 0 ? 'show' : ''}" aria-labelledby="faq-h-${idx}" data-bs-parent="#support-faq-accordion">
                  <div class="accordion-body small">${esc(pick(f.a, lang))}</div>
                </div>
              </div>
            `).join('');
          }

          if (helpHost) {
            helpHost.innerHTML = data.helplines.map((h) => `
              <div class="col-12 col-md-4">
                <div class="glass-panel p-4 h-100">
                  <h3 class="h6 fw-bold mb-1">${esc(pick(h.name, lang))}</h3>
                  <a href="tel:${esc(h.number.replace(/[^0-9]/g, ''))}" class="fs-4 fw-extrabold text-agri-primary d-block my-2">${esc(h.number)}</a>
                  <p class="small mb-0">${esc(pick(h.note, lang))}</p>
                </div>
              </div>
            `).join('');
          }

          global.AgriAnimations.observeElements(probHost);
        };
        paint();
        document.addEventListener('agri:langchange', paint);
      } catch (err) {
        probHost.innerHTML = `<div class="col-12">${Sk().errorState(err.message)}</div>`;
      }
    }

    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const t = L().t;
        const name = document.getElementById('inq-name').value.trim();
        const phone = document.getElementById('inq-phone').value.trim();
        const district = document.getElementById('inq-district').value.trim();
        const topic = document.getElementById('inq-topic').value;
        const message = document.getElementById('inq-message').value.trim();

        const setErr = (id, msg) => {
          const el = document.getElementById(id);
          if (el) el.textContent = msg;
        };
        setErr('err-name', '');
        setErr('err-phone', '');
        setErr('err-message', '');
        if (feedback) feedback.innerHTML = '';

        let valid = true;
        if (name.length < 2) { setErr('err-name', t('support.valName')); valid = false; }
        if (!/^[6-9]\d{9}$/.test(phone)) { setErr('err-phone', t('support.valPhone')); valid = false; }
        if (message.length < 10) { setErr('err-message', t('support.valMessage')); valid = false; }
        if (!valid) return;

        global.AgriStorage.addInquiry({ name, phone, district, topic, message });
        if (feedback) {
          feedback.innerHTML = `
            <div class="alert alert-success border-0 rounded-3 mt-3" role="alert">
              <div class="fw-bold"><i class="bi bi-check-circle-fill me-2"></i>${U().escapeHtml(t('support.successTitle'))}</div>
              <div class="small mt-1">${U().escapeHtml(t('support.successDesc'))}</div>
            </div>
          `;
        }
        form.reset();
        U().showToast(t('support.successTitle'), 'success');
      });
    }
  }

  /* ---------------------- USER DASHBOARD PAGE ---------------------- */
  async function initDashboard() {
    const savedCropsHost = document.getElementById('dash-saved-crops');
    const savedSchemesHost = document.getElementById('dash-saved-schemes');
    const recentHost = document.getElementById('dash-recent-crops');
    const themeSel = document.getElementById('dash-theme-select');
    const langSel = document.getElementById('dash-lang-select');
    const motionToggle = document.getElementById('dash-motion-toggle');
    if (!savedCropsHost) return;

    let crops = [];
    let schemes = [];

    function renderDash() {
      const lang = L().get();
      const t = L().t;
      const esc = U().escapeHtml;
      const pick = U().pick;

      const sCropIds = global.AgriStorage.getSavedCrops();
      const sSchemeIds = global.AgriStorage.getSavedSchemes();
      const recentIds = global.AgriStorage.getRecentCrops();

      document.getElementById('dash-count-crops').textContent = sCropIds.length;
      document.getElementById('dash-count-schemes').textContent = sSchemeIds.length;
      document.getElementById('dash-count-recent').textContent = recentIds.length;
      document.getElementById('dash-active-lang').textContent = L().LABELS[lang].native;

      const savedCrops = sCropIds.map((id) => crops.find((c) => c.id === id)).filter(Boolean);
      savedCropsHost.innerHTML = savedCrops.length
        ? savedCrops.map(renderCropCard).join('')
        : `<div class="col-12"><div class="state-box py-4"><p class="mb-0 small">${esc(t('dashboard.noSavedCrops'))}</p></div></div>`;

      const savedSchemes = sSchemeIds.map((id) => schemes.find((s) => s.id === id)).filter(Boolean);
      savedSchemesHost.innerHTML = savedSchemes.length
        ? savedSchemes.map((s) => `
          <div class="col-12 col-md-6">
            <div class="glass-panel p-3 d-flex justify-content-between align-items-center gap-3">
              <div class="min-w-0">
                <div class="fw-bold text-truncate">${esc(pick(s.title, lang))}</div>
                <div class="small text-agri-primary">${esc(pick(s.benefit, lang))}</div>
              </div>
              <button type="button" class="btn btn-sm btn-outline-danger flex-shrink-0" data-bookmark-type="scheme" data-bookmark-id="${esc(s.id)}">
                <i class="bi bi-trash"></i>
              </button>
            </div>
          </div>
        `).join('')
        : `<div class="col-12"><div class="state-box py-4"><p class="mb-0 small">${esc(t('dashboard.noSavedSchemes'))}</p></div></div>`;

      const recentCrops = recentIds.map((id) => crops.find((c) => c.id === id)).filter(Boolean);
      recentHost.innerHTML = recentCrops.length
        ? recentCrops.map((c) => `
          <div class="col-12 col-sm-6 col-lg-4">
            <a href="crop-details.html?id=${encodeURIComponent(c.id)}" class="quick-link-tile">
              <img src="${U().resolvePath(c.image)}" alt="" width="48" height="48" style="border-radius:10px; object-fit:cover; flex-shrink:0;">
              <div class="min-w-0">
                <div class="fw-bold text-truncate">${esc(pick(c.name, lang))}</div>
                <div class="small text-agri-muted">${esc(t(`seasons.${c.season}`))}</div>
              </div>
            </a>
          </div>
        `).join('')
        : `<div class="col-12"><div class="state-box py-4"><p class="mb-0 small">${esc(t('dashboard.noRecent'))}</p></div></div>`;

      if (themeSel) themeSel.value = global.AgriTheme.getMode();
      if (langSel) langSel.value = lang;
      if (motionToggle) motionToggle.checked = global.AgriStorage.getReducedMotion();

      global.AgriAnimations.observeElements(document);
      global.AgriBookmarks.syncButtons();
    }

    try {
      const [cData, sData] = await Promise.all([
        U().fetchData('data/crops.json', { delayMs: 120 }),
        U().fetchData('data/schemes.json', { delayMs: 120 })
      ]);
      crops = cData.crops || [];
      schemes = sData.schemes || [];
      renderDash();
    } catch (err) {
      savedCropsHost.innerHTML = `<div class="col-12">${Sk().errorState(err.message)}</div>`;
    }

    if (themeSel) themeSel.addEventListener('change', (e) => global.AgriTheme.setMode(e.target.value));
    if (langSel) langSel.addEventListener('change', (e) => L().setLanguage(e.target.value, true));
    if (motionToggle) motionToggle.addEventListener('change', (e) => global.AgriAnimations.setReducedMotion(e.target.checked));

    const clearRecentBtn = document.getElementById('dash-clear-recent');
    if (clearRecentBtn) clearRecentBtn.addEventListener('click', () => { global.AgriStorage.clearRecentCrops(); renderDash(); });

    const clearBookmarksBtn = document.getElementById('dash-clear-bookmarks');
    if (clearBookmarksBtn) clearBookmarksBtn.addEventListener('click', () => { global.AgriBookmarks.clearAll(); renderDash(); });

    document.addEventListener('agri:bookmarkschange', renderDash);
    document.addEventListener('agri:langchange', renderDash);
    document.addEventListener('agri:themechange', () => {
      if (themeSel) themeSel.value = global.AgriTheme.getMode();
    });
  }

  /* ---------------------- BOOTSTRAP APP ---------------------- */
  async function boot() {
    await L().init();
    global.AgriNav.init();
    global.AgriBookmarks.init();
    global.AgriAnimations.observeElements(document);

    const page = document.body.getAttribute('data-page') || 'home';
    const routes = {
      home: initHome,
      crops: initCrops,
      'crop-details': initCropDetails,
      seasonal: initSeasonal,
      weather: initWeather,
      market: initMarket,
      schemes: initSchemes,
      support: initSupport,
      dashboard: initDashboard
    };
    if (routes[page]) await routes[page]();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})(window);
