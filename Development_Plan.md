# AgriConnect – Development Plan

> Structured implementation plan and execution record for **AgriConnect – Agriculture Information Portal** (frontend-only, multilingual, theme-aware, responsive web application).

---

## 1. Project Scope & Guiding Principles

- **Target Users:** Indian farmers, with strong support for Marathi (`मराठी`) and Hindi (`हिन्दी`) alongside English.
- **Architecture:** Strictly frontend-only (HTML5, CSS3, Vanilla JS, Bootstrap 5.3.3, Bootstrap Icons 1.11.3, Chart.js 4.4.4, Three.js r160, local JSON files, `LocalStorage` / `SessionStorage`).
- **Constraints:** No backend server, no SQL/NoSQL database, clear sample-data disclaimers for weather and market prices, mobile-first accessibility across `320px`–`1920px`.

---

## 2. Phased Development Timeline

| Phase | Milestone | Key Deliverables | Status |
|---|---|---|---|
| **Phase 1** | Project Setup & Inspection | Verified empty workspace, Python 3.13 environment, Chrome availability, folder architecture | Completed |
| **Phase 2** | Design System & Themes | `css/themes.css`, `css/style.css`, `css/components.css`, `css/animations.css`, `css/responsive.css` (Light/Dark/System, Glassmorphism, `Noto Sans Devanagari`) | Completed |
| **Phase 3** | Multilingual Data Layer | `data/crops.json`, `schemes.json`, `market.json`, `weather.json`, `seasonal.json`, `support.json`, `translations/{en,mr,hi}.json` (248 matched keys), 10 local images | Completed |
| **Phase 4** | Core JavaScript Modules | `storage.js`, `theme.js`, `utils.js`, `language.js`, `animations.js`, `skeletons.js`, `bookmarks.js`, `search.js`, `navigation.js` | Completed |
| **Phase 5** | Visualizations & Orchestrator | `charts.js` (5 theme/language-adaptive Chart.js visuals), `three-scenes.js` (3 interactive procedural 3D WebGL scenes + fallback), `main.js` | Completed |
| **Phase 6** | Portal HTML Pages | `index.html` + 8 sub-pages (`crops`, `crop-details`, `seasonal-farming`, `weather`, `market`, `schemes`, `support`, `dashboard`) + inline SVG favicons | Completed |
| **Phase 7** | Responsive & Visual Polish | Single-row 375px mobile navbar, compact back-to-top button, `.d-none`/`.d-flex` 3D slider fix, camera radius tuning, deduplicated `en.json` fetch | Completed |
| **Phase 8** | Automated QA & Testing | `tests/unit-tests/test_data_integrity.py` (all pass), `tests/frontend-tests/verify_agriconnect.py` (17/17 pass, 49/49 overflow clean, 0 console/page errors) | Completed |
| **Phase 9** | Documentation | `README.md`, `prompt.md`, `requirements.txt`, `Development_Plan.md`, `Database_Design.md` | Completed |

---

## 3. Detailed Phase Breakdown

### Phase 1 — Environment & Architecture
- Confirm workspace directory and available tooling (`python`, Chrome/Edge).
- Lock frontend-only modular structure (`pages/`, `css/`, `js/`, `data/`, `assets/images/`, `tests/`).

### Phase 2 — UI/UX & Design System
- Define CSS custom properties for Light Mode (`#f4f7f2` / `#1a6b3c` / `#d98a1f`) and Dark Mode (`#0c1410` / `#44c477` / `#f0b14b`).
- Implement System Default OS theme detection via `prefers-color-scheme`.
- Create reusable glassmorphism panels with `@supports not (backdrop-filter: ...)` fallbacks.
- Configure `Plus Jakarta Sans` + `Noto Sans Devanagari` typography with relaxed Indic line heights.
- Build motion utilities and `@media (prefers-reduced-motion: reduce)` guards.

### Phase 3 — Structured Data & Multilingual Dictionaries
- Author rich multilingual (`en`, `mr`, `hi`) JSON datasets:
  - 8 crops with full agronomic lifecycle details.
  - 6 Central & Maharashtra government schemes with official `.gov.in` links.
  - 8 sample mandi prices, MSP references, 6-month trend series, and comparison sets.
  - 5 Maharashtra regional sample weather hubs, 7-day forecasts, and monthly rainfall data.
  - 3 seasons (Kharif, Rabi, Zaid) + 12-month activity calendar.
  - 5 FAQs, 3 common crop problem guides, and 3 official helplines.
- Build centralized translation dictionaries (`en.json`, `mr.json`, `hi.json`) with **248 identical keys**.
- Store 10 real agricultural JPEG photos locally inside `assets/images/`.

### Phase 4 — Reusable Frontend Modules
- `storage.js`: Safe `LocalStorage` / `SessionStorage` wrappers.
- `theme.js`: Immediate pre-paint theme init, dropdown sync, `agri:themechange` event.
- `utils.js`: Relative path resolution (`../` vs root), HTML escaping, localized field picker, `fetchData()` with cache & error simulation (`?simulateError=1`), toast notifications.
- `language.js`: Zero-reload switching, English fallback, single-fetch optimization for `'en'`, `agri:langchange` event.
- `skeletons.js`: Shimmer skeleton templates + error/retry & empty states.
- `bookmarks.js`: Delegated save/remove toggles for crops & schemes + live badge count.
- `search.js`: Accessible global search modal indexing crops & schemes across all 3 languages.
- `navigation.js`: Shared navbar/footer injection, scroll progress bar, auto-closing mobile menu, back-to-top button.
- `animations.js`: `IntersectionObserver` scroll reveals, `requestAnimationFrame` counters, reduced-motion API.

### Phase 5 — Interactive 3D & Data Visualizations
- `charts.js`: Centralized Chart.js instance registry updating grids, ticks, legends, borders, and tooltips live on theme switch.
- `three-scenes.js`: Three procedural WebGL scenes (*Crop Growth*, *Soil & Roots*, *Smart Farm*) with orbit/zoom, raycast hotspots, theme-adapted lighting/fog, offscreen pause, mobile DPR cap, `dispose()`, optional `loadCustomGLTF(url)` hook, and graceful WebGL fallback.
- `main.js`: Route-based initialization across all 9 pages.

### Phase 6 — Page Implementation
- Build semantic, accessible HTML templates for all 9 pages with shared navbar/footer mount points and inline SVG data-URI favicons.

### Phase 7 — Defect Fixes & Polish
- Resolved `/favicon.ico` 404 console error across all 9 pages.
- Fixed Bootstrap `.d-flex` overriding inline `style.display` on the 3D Crop Growth stage slider.
- Refined compact mobile header (`<= 575.98px`) to sit on one clean row at `375px`.
- Deduplicated initial `en.json` fetch in `language.js`.
- Tuned per-scene 3D camera distances and compact mobile back-to-top size.

### Phase 8 — Quality Assurance Strategy
- **Static & Unit Checks:** Translation key parity, JSON schema/asset checks, HTML i18n key verification, local link integrity.
- **Browser Automation (Playwright):** All 15 prompt test scenarios + 3D scene switching + Global Search + 49 responsive overflow checks (`320`, `375`, `425`, `768`, `1024`, `1440`, `1920`) + console/page/HTTP error monitoring.
- **Visual Inspection:** Screenshot review of Light Mode, Dark Mode, Hindi Devanagari rendering, mobile `375px`, and all 3 Three.js scenes.

---

## 4. Recommended Future Enhancements (Post-V1 Roadmap)

- Migrate Three.js CDN import from legacy `build/three.min.js` to ES Modules to silence the r160 deprecation warning.
- Add optional real `.glb` agricultural assets under `assets/models/` wired through `AgriThree.loadCustomGLTF(url)`.
- Add offline PWA support (Service Worker + `manifest.webmanifest`) for rural low-connectivity areas.
- Add print-friendly PDF styling for crop guides and scheme document checklists.
- Bundle Bootstrap, Icons, Chart.js, and Three.js locally for 100% offline classroom/kiosk usage.
- If a backend is ever introduced in a future version, replace static `weather.json` / `market.json` reads with verified official IMD / Agmarknet / e-NAM API proxies.
