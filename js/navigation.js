/* ==========================================================================
   AgriConnect — Shared Navigation, Footer, Scroll Progress & Mobile Menu
   ========================================================================== */
(function (global) {
  'use strict';

  function getNavLinks() {
    const b = global.AgriUtils.getBasePath();
    return [
      { id: 'home', href: `${b}index.html`, key: 'nav.home', icon: 'bi-house-door' },
      { id: 'crops', href: `${b}pages/crops.html`, key: 'nav.crops', icon: 'bi-flower1' },
      { id: 'seasonal', href: `${b}pages/seasonal-farming.html`, key: 'nav.seasonal', icon: 'bi-calendar3' },
      { id: 'weather', href: `${b}pages/weather.html`, key: 'nav.weather', icon: 'bi-cloud-sun' },
      { id: 'market', href: `${b}pages/market.html`, key: 'nav.market', icon: 'bi-graph-up-arrow' },
      { id: 'schemes', href: `${b}pages/schemes.html`, key: 'nav.schemes', icon: 'bi-bank' },
      { id: 'support', href: `${b}pages/support.html`, key: 'nav.support', icon: 'bi-headset' }
    ];
  }

  function renderNavbar() {
    const host = document.getElementById('site-navbar-host');
    if (!host) return;
    const b = global.AgriUtils.getBasePath();
    const activePage = document.body.getAttribute('data-page') || 'home';
    const linksHtml = getNavLinks().map((item) => `
      <li class="nav-item">
        <a class="nav-link ${item.id === activePage ? 'active' : ''}" href="${item.href}" ${item.id === activePage ? 'aria-current="page"' : ''}>
          <span data-i18n="${item.key}">${item.id}</span>
        </a>
      </li>
    `).join('');

    host.innerHTML = `
      <div class="scroll-progress" id="scroll-progress" aria-hidden="true"></div>
      <a class="skip-link" href="#main-content" data-i18n="nav.skipToMain">Skip to main content</a>
      <nav class="navbar navbar-expand-lg fixed-top glass-nav site-navbar" aria-label="Main navigation">
        <div class="container">
          <a class="navbar-brand" href="${b}index.html">
            <span class="brand-mark" aria-hidden="true"><i class="bi bi-sprout bi-tree-fill"></i></span>
            <span class="brand-text" data-i18n="meta.siteName">AgriConnect</span>
          </a>

          <div class="d-flex align-items-center gap-2 order-lg-3 nav-controls">
            <button type="button" class="nav-icon-btn" id="open-search-btn" data-i18n-aria="nav.searchTitle" aria-label="Search AgriConnect">
              <i class="bi bi-search"></i>
            </button>

            <div class="dropdown">
              <button class="lang-dropdown-btn dropdown-toggle" type="button" data-bs-toggle="dropdown" aria-expanded="false" data-i18n-aria="nav.language" aria-label="Language" id="lang-dropdown-toggle">
                <i class="bi bi-translate"></i>
                <span data-lang-current>EN</span>
              </button>
              <ul class="dropdown-menu dropdown-menu-end" aria-labelledby="lang-dropdown-toggle">
                <li><button type="button" class="dropdown-item" data-lang-option="en"><span>English</span><small class="opacity-75">EN</small></button></li>
                <li><button type="button" class="dropdown-item" data-lang-option="mr"><span>मराठी</span><small class="opacity-75">MR</small></button></li>
                <li><button type="button" class="dropdown-item" data-lang-option="hi"><span>हिन्दी</span><small class="opacity-75">HI</small></button></li>
              </ul>
            </div>

            <div class="dropdown">
              <button type="button" class="nav-icon-btn" data-bs-toggle="dropdown" aria-expanded="false" data-i18n-aria="nav.theme" aria-label="Theme" id="theme-dropdown-toggle">
                <i class="bi bi-moon-stars-fill" data-theme-toggle-icon></i>
              </button>
              <ul class="dropdown-menu dropdown-menu-end" aria-labelledby="theme-dropdown-toggle">
                <li><button type="button" class="dropdown-item" data-theme-option="light"><span><i class="bi bi-sun me-2"></i><span data-i18n="nav.themeLight">Light Mode</span></span></button></li>
                <li><button type="button" class="dropdown-item" data-theme-option="dark"><span><i class="bi bi-moon-stars me-2"></i><span data-i18n="nav.themeDark">Dark Mode</span></span></button></li>
                <li><button type="button" class="dropdown-item" data-theme-option="system"><span><i class="bi bi-laptop me-2"></i><span data-i18n="nav.themeSystem">System Default</span></span></button></li>
              </ul>
            </div>

            <a href="${b}pages/dashboard.html" class="nav-icon-btn ${activePage === 'dashboard' ? 'border-success text-agri-primary' : ''}" data-i18n-aria="nav.dashboard" aria-label="Dashboard">
              <i class="bi bi-bookmark-heart"></i>
              <span class="nav-badge-count" data-bookmark-count style="display:none;">0</span>
            </a>

            <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#mainNavbarCollapse" aria-controls="mainNavbarCollapse" aria-expanded="false" data-i18n-aria="nav.toggleMenu" aria-label="Toggle navigation menu">
              <i class="bi bi-list fs-5"></i>
            </button>
          </div>

          <div class="collapse navbar-collapse order-lg-2" id="mainNavbarCollapse">
            <ul class="navbar-nav mx-auto mb-2 mb-lg-0 gap-lg-1">
              ${linksHtml}
            </ul>
          </div>
        </div>
      </nav>
    `;

    // Bind brand icon fallback (Bootstrap Icons doesn't have bi-sprout, use bi-flower2/bi-leaf clean glyph)
    const mark = host.querySelector('.brand-mark');
    if (mark) mark.innerHTML = `<i class="bi bi-flower2"></i>`;

    // Language switch handlers
    host.querySelectorAll('[data-lang-option]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const lang = btn.getAttribute('data-lang-option');
        await global.AgriLang.setLanguage(lang, true);
        global.AgriUtils.showToast(global.AgriLang.LABELS[lang].native, 'info');
      });
    });

    // Theme switch handlers
    host.querySelectorAll('[data-theme-option]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.getAttribute('data-theme-option');
        global.AgriTheme.setMode(mode);
      });
    });

    // Close mobile menu when clicking a nav link
    host.querySelectorAll('#mainNavbarCollapse .nav-link').forEach((link) => {
      link.addEventListener('click', () => {
        const collapse = document.getElementById('mainNavbarCollapse');
        if (collapse && collapse.classList.contains('show') && global.bootstrap) {
          global.bootstrap.Collapse.getOrCreateInstance(collapse).hide();
        }
      });
    });

    // Search trigger
    const searchBtn = document.getElementById('open-search-btn');
    if (searchBtn) {
      searchBtn.addEventListener('click', () => {
        if (global.AgriSearch) global.AgriSearch.open();
      });
    }
  }

  function renderFooter() {
    const host = document.getElementById('site-footer-host');
    if (!host) return;
    const b = global.AgriUtils.getBasePath();

    host.innerHTML = `
      <footer class="site-footer">
        <div class="container">
          <div class="row g-4">
            <div class="col-12 col-lg-4">
              <a href="${b}index.html" class="footer-brand d-inline-flex align-items-center gap-2 fs-4 fw-bold mb-3">
                <span class="brand-mark"><i class="bi bi-flower2"></i></span>
                <span data-i18n="meta.siteName">AgriConnect</span>
              </a>
              <p class="small mb-3" data-i18n="meta.footerDesc">Empowering Indian farmers with reliable agricultural guidance.</p>
              <div class="d-inline-flex align-items-center gap-2 px-3 py-2 rounded-pill small" style="background: rgba(240,177,75,0.14); color: #f6cf8a;">
                <i class="bi bi-info-circle"></i>
                <span data-i18n="footer.sampleNote">Weather & mandi rates are sample datasets.</span>
              </div>
            </div>

            <div class="col-6 col-md-4 col-lg-2 offset-lg-1">
              <h5 class="h6 fw-bold mb-3" data-i18n="footer.quickLinks">Quick Links</h5>
              <ul class="footer-links">
                <li><a href="${b}index.html"><i class="bi bi-chevron-right small"></i><span data-i18n="nav.home">Home</span></a></li>
                <li><a href="${b}pages/crops.html"><i class="bi bi-chevron-right small"></i><span data-i18n="nav.crops">Crops</span></a></li>
                <li><a href="${b}pages/seasonal-farming.html"><i class="bi bi-chevron-right small"></i><span data-i18n="nav.seasonal">Seasonal</span></a></li>
                <li><a href="${b}pages/dashboard.html"><i class="bi bi-chevron-right small"></i><span data-i18n="nav.dashboard">Dashboard</span></a></li>
              </ul>
            </div>

            <div class="col-6 col-md-4 col-lg-2">
              <h5 class="h6 fw-bold mb-3" data-i18n="footer.resources">Farmer Resources</h5>
              <ul class="footer-links">
                <li><a href="${b}pages/weather.html"><i class="bi bi-chevron-right small"></i><span data-i18n="nav.weather">Weather</span></a></li>
                <li><a href="${b}pages/market.html"><i class="bi bi-chevron-right small"></i><span data-i18n="nav.market">Market</span></a></li>
                <li><a href="${b}pages/schemes.html"><i class="bi bi-chevron-right small"></i><span data-i18n="nav.schemes">Schemes</span></a></li>
                <li><a href="${b}pages/support.html"><i class="bi bi-chevron-right small"></i><span data-i18n="nav.support">Support</span></a></li>
              </ul>
            </div>

            <div class="col-12 col-md-4 col-lg-3">
              <h5 class="h6 fw-bold mb-3" data-i18n="footer.contact">Helplines & Info</h5>
              <ul class="footer-links">
                <li><a href="tel:18001801551"><i class="bi bi-telephone-fill text-success"></i><span>Kisan Call: 1800-180-1551</span></a></li>
                <li><a href="https://pmkisan.gov.in/" target="_blank" rel="noopener noreferrer"><i class="bi bi-box-arrow-up-right text-warning"></i><span>pmkisan.gov.in</span></a></li>
                <li><a href="https://pmfby.gov.in/" target="_blank" rel="noopener noreferrer"><i class="bi bi-box-arrow-up-right text-warning"></i><span>pmfby.gov.in</span></a></li>
                <li><a href="https://agmarknet.gov.in/" target="_blank" rel="noopener noreferrer"><i class="bi bi-box-arrow-up-right text-warning"></i><span>agmarknet.gov.in</span></a></li>
              </ul>
            </div>
          </div>

          <div class="footer-bottom d-flex flex-column flex-md-row justify-content-between align-items-center gap-2 text-center text-md-start">
            <span data-i18n="footer.rights">© 2026 AgriConnect – Agriculture Information Portal.</span>
            <span class="small opacity-75">EN • मराठी • हिन्दी</span>
          </div>
        </div>
      </footer>

      <button type="button" class="back-to-top" id="back-to-top-btn" aria-label="Back to top">
        <i class="bi bi-arrow-up"></i>
      </button>
    `;
  }

  function bindScrollEffects() {
    const nav = document.querySelector('.site-navbar');
    const bar = document.getElementById('scroll-progress');
    const btt = document.getElementById('back-to-top-btn');

    function onScroll() {
      const y = window.scrollY || document.documentElement.scrollTop;
      if (nav) nav.classList.toggle('scrolled', y > 24);
      if (btt) btt.classList.toggle('visible', y > 320);
      if (bar) {
        const max = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
        bar.style.width = `${Math.min((y / max) * 100, 100)}%`;
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    if (btt) {
      btt.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: global.AgriAnimations.prefersReduced() ? 'auto' : 'smooth' });
      });
    }
  }

  global.AgriNav = {
    init: () => {
      renderNavbar();
      renderFooter();
      global.AgriLang.applyDomTranslations(document);
      global.AgriTheme.setMode(global.AgriTheme.getMode());
      bindScrollEffects();
    }
  };
})(window);
