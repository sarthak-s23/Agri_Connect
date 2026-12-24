# AgriConnect – Complete Build & Change Prompt (`prompt.md`)

> A complete, chronological, start-to-end master prompt capturing **every major feature and minor fix/polish change** implemented to build **AgriConnect – Agriculture Information Portal** exactly as delivered and verified.
>
> Use this file as a single reproducible blueprint if rebuilding the project from scratch, migrating it, or continuing development with an AI coding agent.

---

## Part 1 — Master Build Prompt (Starting Foundation)

### Role & Objective
Act as a Senior Frontend Developer, UI/UX Architect, Frontend Animation Specialist, Three.js Developer, and QA Automation Engineer.

Build **AgriConnect – Agriculture Information Portal**, a production-quality, frontend-only, multilingual (`English`, `Marathi – मराठी`, `Hindi – हिन्दी`), theme-aware (`Light`, `Dark`, `System Default`), fully responsive digital agriculture portal designed for Indian farmers (especially Marathi-speaking users).

### Strict Architecture Rules
- **Frontend-only** — HTML5, CSS3, Vanilla JavaScript, Bootstrap 5.3.3, Bootstrap Icons 1.11.3, Chart.js 4.4.4, Three.js r160, Google Fonts (`Plus Jakarta Sans` + `Noto Sans Devanagari`).
- **No backend, no database, no server framework** (no Flask, Django, PHP, or Node.js APIs).
- Use structured local JSON files under `data/` loaded asynchronously via `fetch()`.
- Use `LocalStorage` for language, theme, reduced-motion preference, bookmarks (crops & schemes), and recently viewed crops. Use `SessionStorage` for demo inquiry form submissions.
- Clearly flag sample/illustrative data (`isSampleData: true` + visible localized warning banner) for weather and mandi market prices — **never** present sample numbers as verified live rates.
- Include an inline SVG data-URI favicon (`<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,...">`) on every HTML page to prevent `/favicon.ico` 404 console errors.

---

## Part 2 — Complete Project Structure

Create the following modular structure:

```text
AgriConnect/
├── index.html
├── pages/
│   ├── crops.html
│   ├── crop-details.html
│   ├── seasonal-farming.html
│   ├── weather.html
│   ├── market.html
│   ├── schemes.html
│   ├── support.html
│   └── dashboard.html
├── assets/
│   └── images/
│       ├── hero-farm.jpg
│       ├── farmer-support.jpg
│       ├── crop-rice.jpg
│       ├── crop-wheat.jpg
│       ├── crop-cotton.jpg
│       ├── crop-sugarcane.jpg
│       ├── crop-soybean.jpg
│       ├── crop-onion.jpg
│       ├── crop-tomato.jpg
│       └── crop-grapes.jpg
├── css/
│   ├── themes.css         # Light, Dark & System CSS variables + Indic typography
│   ├── style.css          # Core layout, glassmorphism system, navbar, hero, footer
│   ├── components.css     # Cards, badges, skeletons, weather widgets, tables, 3D stage, modals, toasts
│   ├── animations.css     # Shimmer, scroll reveals, counters, micro-interactions, reduced-motion
│   └── responsive.css     # Mobile-first rules for 320, 375, 425, 768, 1024, 1440, 1920
├── js/
│   ├── storage.js         # LocalStorage & SessionStorage wrapper
│   ├── theme.js           # Light / Dark / System engine + OS listener + agri:themechange event
│   ├── utils.js           # Path resolver, escapeHtml, pick(obj, lang), fetchData w/ error simulation, toasts
│   ├── language.js        # EN/MR/HI i18n engine + dictionary cache + agri:langchange event
│   ├── animations.js      # IntersectionObserver reveals, rAF counters, reduced-motion toggle
│   ├── skeletons.js       # Shimmer skeletons + error/retry & empty state builders
│   ├── bookmarks.js       # Save/remove/toggle crops & schemes + live navbar badge sync
│   ├── search.js          # Global search overlay indexing crops & schemes in all 3 languages
│   ├── navigation.js      # Shared navbar/footer renderer, active links, scroll progress, back-to-top
│   ├── charts.js          # Theme- and language-adaptive Chart.js manager
│   ├── three-scenes.js    # Interactive Three.js 3D Agronomy Lab (3 scenes + GLTF hook + fallback)
│   └── main.js            # Page router/initializer for all 9 pages
├── data/
│   ├── crops.json         # 8 crops (EN/MR/HI full cultivation details)
│   ├── schemes.json       # 6 Central & Maharashtra govt schemes with official .gov.in links
│   ├── market.json        # Sample mandi rates, MSP refs, 6-month trends, comparison chart data
│   ├── weather.json       # 5 Maharashtra regional sample dashboards, 7-day forecasts, rainfall chart data
│   ├── seasonal.json      # Kharif, Rabi, Zaid guidance + 12-month farming calendar
│   ├── support.json       # FAQs, common crop problems/actions, official helplines
│   └── translations/
│       ├── en.json        # 248 keys
│       ├── mr.json        # 248 keys (100% parity with en.json)
│       └── hi.json        # 248 keys (100% parity with en.json)
├── tests/
│   ├── unit-tests/
│   │   └── test_data_integrity.py
│   └── frontend-tests/
│       └── verify_agriconnect.py
├── README.md
└── prompt.md
```

---

## Part 3 — Major Feature Prompts

### 1. Design System, Themes & Glassmorphism
- Create centralized CSS custom properties in `css/themes.css` for **Light**, **Dark**, and **System Default** modes (using `[data-theme]` and `[data-bs-theme]`, never inverting colors).
  - Light palette: warm organic ivory `#f4f7f2`, crisp white cards `#ffffff`, primary forest green `#1a6b3c`, secondary leaf `#2d9354`, harvest amber `#d98a1f`.
  - Dark palette: deep forest obsidian `#0c1410`, moss surfaces `#142019` / `#18271e`, bright emerald `#44c477`, warm amber `#f0b14b`, readable chalk-mint text `#edf4ef`.
- Load `Plus Jakarta Sans` + `Noto Sans Devanagari` and increase `line-height` slightly when `html[lang="mr"]` or `html[lang="hi"]` so Devanagari matras never clip.
- Build reusable glassmorphism classes (`.glass-nav`, `.glass-panel`, `.glass-panel-strong`) using `backdrop-filter: blur(...) saturate(...)` plus `@supports not (backdrop-filter: blur(4px))` opaque fallbacks.

### 2. Core Navigation, Footer & Utilities
- Dynamically inject the shared navbar and footer across all 9 pages using `js/navigation.js` with automatic relative path resolution (`../` inside `pages/` vs root).
- Include:
  - Scroll progress bar along the top edge.
  - Skip-to-main accessibility link.
  - Brand logo (`bi-flower2` inside gradient green `.brand-mark`).
  - Animated underline active indicators for nav links (`Home`, `Crops`, `Seasonal`, `Weather`, `Market`, `Schemes`, `Support`).
  - Global search button (`#open-search-btn`), Language dropdown (`#lang-dropdown-toggle`), Theme dropdown (`#theme-dropdown-toggle`), Dashboard bookmark icon with live counter badge (`[data-bookmark-count]`), and mobile hamburger toggler.
  - Auto-closing mobile drawer on link click.
  - Back-to-top floating button (`.back-to-top`) appearing after `320px` scroll.

### 3. Complete Multilingual System (`EN` / `MR` / `HI`)
- Store translations in `data/translations/en.json`, `mr.json`, and `hi.json` with **exact 248-key parity** (English fallback for any missing key).
- Support `data-i18n`, `data-i18n-placeholder`, `data-i18n-aria`, `data-i18n-title`, and `<body data-page-title-key="...">`.
- Switch languages **without page reload**, update `<html lang="...">`, persist in `LocalStorage` (`agriconnect_lang`), and emit `agri:langchange` so dynamic cards, tables, charts, 3D info panels, and forms re-translate immediately.
- Deduplicate translation loading: when active language is `en`, fetch `en.json` once instead of twice in parallel.

### 4. Local Agricultural Imagery Assets
- Store 10 real, verified local JPEG photographs in `assets/images/` (no external hotlinked URLs that can break):
  - `hero-farm.jpg`, `farmer-support.jpg`
  - `crop-rice.jpg`, `crop-wheat.jpg`, `crop-cotton.jpg`, `crop-sugarcane.jpg`, `crop-soybean.jpg`, `crop-onion.jpg`, `crop-tomato.jpg`, `crop-grapes.jpg`
- Update `data/crops.json` image references to `.jpg` extensions matching the downloaded files.
- Apply graceful `onerror="this.style.display='none'"` fallback on supporting editorial photos and `linear-gradient(...)` fallback behind the hero background image.

### 5. All 9 Functional Pages
1. **Homepage (`index.html`):** Panoramic hero, glassmorphic Quick Agro Snapshot widget (`Pune 27°C`, active season, Weather/Market/Schemes quick links), 4 animated counter stats, featured crops grid, Kharif/Rabi/Zaid season cards, interactive Three.js 3D Agronomy Lab, insights cards (distinguishing *Sample Data* vs *Official Portal*), 2 Chart.js analytics previews, farmer support banner, and 3 farmer testimonials.
2. **Crop Library (`pages/crops.html`):** Live search (across EN/MR/HI names, soil, category), season filter chips (`All`, `Kharif`, `Rabi`, `Zaid`, `Annual`), sort dropdown (`Name`, `Duration`), skeleton loaders, simulated error button (`#crops-sim-error-btn`), retry recovery, empty state with reset filters, and bookmark toggles.
3. **Crop Details (`pages/crop-details.html?id=...`):** Dynamic crop view with image, scientific name, season badge, duration/water/yield specs, 7 cultivation cards (Soil, Climate, Sowing, Irrigation, Fertilizer, Pests, Harvesting), inline bookmark toggle, related crops, and automatic `Recently Viewed` tracking in `LocalStorage`.
4. **Seasonal Farming (`pages/seasonal-farming.html`):** Interactive Kharif / Rabi / Zaid tab switcher (supports URL hash `#kharif`, `#rabi`, `#zaid`), recommended crop pills, Soil Prep / Irrigation / Fertilizer cards, and a 12-month color-coded farming activity calendar.
5. **Weather Awareness (`pages/weather.html`):** Sample data warning banner, region selector (Pune, Nashik, Nagpur, Kolhapur, Chh. Sambhajinagar), error simulation button, gradient hero weather card + field advisory, 4 glass metric tiles (Humidity, Rainfall, Wind, UV), 7-day sample forecast strip, and monthly rainfall Chart.js bar chart.
6. **Market Awareness (`pages/market.html`):** Sample data warning banner, live crop/mandi search, category filter, responsive APMC comparison table with MSP reference and colored trend arrows, 6-month price trend line chart with crop selector (`onion`, `soybean`, `cotton`, `wheat`), and mandi comparison bar chart.
7. **Government Schemes (`pages/schemes.html`):** Search and level filter (`All`, `Central Govt.`, `State Govt. (MH)`), 6 schemes (PM-KISAN, Namo Shetkari, PMFBY, Soil Health Card, PM-KUSUM, KCC) with benefit highlight, eligibility, document badges, how-to-apply guidance, bookmark button, and verified `.gov.in` external links.
8. **Farmer Support Center (`pages/support.html`):** Toll-free helplines (`1800-180-1551`, `155261`, `1800-270-0224`), 3 common crop problem diagnostic cards, Bootstrap 5 FAQ accordion, and a validated inquiry form (name ≥ 2 chars, Indian 10-digit mobile regex `/^[6-9]\d{9}$/`, message ≥ 10 chars) saving demo confirmations locally in `SessionStorage`.
9. **User Dashboard (`pages/dashboard.html`):** 4 summary stat cards (Saved Crops, Saved Schemes, Recently Viewed, Active Language), Personalization Preferences panel (Theme select, Language select, Reduced Motion switch), saved crops grid, saved schemes list with delete buttons, recently viewed shortcuts with Clear History, Clear Saved Items button, and quick portal tiles.

### 6. Skeleton Loaders, Error & Empty States (`js/skeletons.js`)
- Shimmer skeletons matching exact component dimensions for crop cards, scheme cards, weather dashboard, market table, and crop details.
- Reusable `errorState(message, retryFnId)` with Retry button bound to re-fetch cleanly without infinite loading.
- Reusable `emptyState(titleKey, descKey, resetBtnId)` with optional filter reset.
- Support both button-triggered error simulation and `?simulateError=1` query parameter in `AgriUtils.fetchData()`.

### 7. Interactive Three.js 3D Agronomy Lab (`js/three-scenes.js`)
- Build 3 procedural WebGL 3D scenes requiring zero external `.glb` downloads:
  - **Crop Growth (`crop`):** Soil platform, seed pod, growing stem & leaves, flowering/golden grain head controllable via a 0–4 growth stage slider (`Seed` → `Harvest`) with gentle sway animation.
  - **Soil & Roots (`soil`):** Translucent cut-away earth cube (Topsoil, Subsoil, Bedrock), grass cap & crop shoots, branching 3D root tubes, and animated rising blue moisture droplets.
  - **Smart Farm (`farm`):** Field plot with crop rows, stylized green-and-amber tractor with 4 wheels and exhaust, pulsing rotary sprinkler ring, and tilted blue solar panel pump station.
- Include pointer/touch drag orbit, wheel zoom, Reset Camera button, Pause/Rotate toggle, clickable raycast glowing amber hotspots showing localized title/description inside the glass info card, theme-aware lighting & fog (`agri:themechange`), offscreen `IntersectionObserver` loop pause, mobile pixelRatio clamp (`1.5`), reduced-motion auto-stop, `dispose()` cleanup, optional `loadCustomGLTF(url)` hook, and graceful WebGL/CDN fallback screen.

### 8. Theme- & Language-Adaptive Chart.js (`js/charts.js`)
- Implement 5 charts: Production Comparison (bar), Seasonal Crop Distribution (doughnut), 6-Month Price Trend (line w/ area fill), Onion Mandi Comparison (bar), and Monthly Rainfall Comparison (grouped bar).
- Register every active Chart.js instance in a `Map` and dynamically update legend colors, tick colors, grid colors, tooltip backgrounds, and doughnut borders whenever `agri:themechange` fires.
- Re-render translated labels on `agri:langchange`. Respect `prefers-reduced-motion` by disabling chart animations when reduced motion is active.

### 9. Animations & Accessibility (`js/animations.js`, `css/animations.css`)
- Scroll reveals (`[data-reveal]`, `left`, `right`, `zoom`) and staggered delays via `IntersectionObserver`.
- Animated numeric counters via `requestAnimationFrame` with cubic ease-out.
- Respect both OS `@media (prefers-reduced-motion: reduce)` and the dashboard's manual `Reduced Motion` switch (`html.reduced-motion`).
- Provide visible `:focus-visible` outlines, semantic landmarks, ARIA labels, keyboard `Escape` dismissal for the global search overlay, and sufficient contrast in both themes.

---

## Part 4 — Minor Fixes, Refinements & Polish Changes Applied During QA

1. **Image Asset Extension Update:** Changed `data/crops.json` image paths from `.png` to `.jpg` to match the 10 locally downloaded real agricultural JPEG photographs in `assets/images/` (switching from failed `generate_image` DNS errors to verified Wikimedia Commons photos downloaded locally).
2. **Inline SVG Favicon on All 9 Pages:** Added a lightweight inline SVG leaf favicon data URI to `index.html` and all 8 `pages/*.html` files after Playwright caught a `404 (File not found)` console error on `/favicon.ico`. Result: **0 console errors, 0 page errors**.
3. **Brand Icon Clean-up in `js/navigation.js`:** Replaced the temporary double icon class (`bi-sprout bi-tree-fill`) inside `.brand-mark` with the valid Bootstrap Icon `bi-flower2`.
4. **Deduplicated Initial Translation Fetch in `js/language.js`:** Updated `init()` and `setLanguage()` so when the active language is `'en'`, `data/translations/en.json` is fetched **once** instead of firing two duplicate parallel requests (`Promise.all([loadDict('en'), loadDict('en')])`).
5. **Single-Row Compact Mobile Navbar (`<= 575.98px`) in `css/responsive.css`:** Tightened `.brand-text`, `.brand-mark`, `.nav-icon-btn`, `.navbar-toggler`, and `.lang-dropdown-btn` sizes (and hid the dropdown caret and translate icon inside the compact language button) so all navbar controls fit cleanly on **one single header row at 375px** instead of wrapping onto two lines.
6. **Compact Mobile Back-to-Top Button:** Resized `.back-to-top` to `38px × 38px` (`right: 0.8rem; bottom: 0.8rem`) on compact mobile (`<= 480px`) to reduce overlap with card footer text.
7. **Three.js Stage Slider Visibility Bug Fix in `js/three-scenes.js`:** Fixed a visual bug spotted in `three-lab-soil.png` and `three-lab-farm.png` where Bootstrap's `.d-flex` (`display: flex !important`) overrode `stageBar.style.display = 'none'`. Switched to `stageBar.classList.toggle('d-none', !isCrop)` and `stageBar.classList.toggle('d-flex', isCrop)` so the Seed–Harvest slider appears **only** in the *Crop Growth* scene.
8. **Three.js Camera Distance Framing per Scene in `js/three-scenes.js`:** Tuned `state.targetRadius` when switching scenes (`crop: 7.2`, `soil: 8.4`, `farm: 8.8`) for balanced framing around the bottom HUD card.
9. **Playwright QA Harness Fixes in `tests/frontend-tests/verify_agriconnect.py`:**
   - Added automatic `channel="chrome"` fallback when bundled Playwright Chromium isn't downloaded.
   - Upgraded test server from single-threaded `socketserver.TCPServer` to `socketserver.ThreadingTCPServer` (`daemon_threads = True`) to prevent occasional queued-fetch timeouts.
   - Added HTTP `>= 400` response logging alongside console/page error listeners.
   - Added explicit wait for `#lang-dropdown-toggle` on initial load.
   - Added extra automated checks for 3D scene switching + screenshots (`crop`, `soil`, `farm`) and the Global Search overlay (`Wheat`).

---

## Part 5 — Automated Verification & QA Prompt

Run both test suites and confirm zero failures:

### Unit & Data Integrity Tests (`tests/unit-tests/test_data_integrity.py`)
```powershell
python tests/unit-tests/test_data_integrity.py
```
Must verify:
- 100% translation key parity across `en.json`, `mr.json`, and `hi.json` (**248 keys**).
- Valid schemas and existing local image assets for `crops.json`, `schemes.json`, `market.json`, `weather.json`, `seasonal.json`, and `support.json`.
- Every `data-i18n*` and `data-page-title-key` attribute in all 9 HTML files exists in `en.json`.
- Zero broken local CSS/JS/image/page references across all 9 HTML files.

### Playwright E2E & Responsive Suite (`tests/frontend-tests/verify_agriconnect.py`)
```powershell
python tests/frontend-tests/verify_agriconnect.py
```
Must pass **17/17 checks**:
- `TEST 1`: Switch English → Marathi and verify translated hero content.
- `TEST 2`: Refresh and verify `html[lang]="mr"` persists.
- `TEST 3`: Switch to Hindi and verify translated interface.
- `TEST 4`: Enable Dark Mode and confirm across all 8 checked pages.
- `TEST 5`: Refresh and verify Dark Mode persists.
- `TEST 6`: Verify skeleton shimmer appears during load and disappears after render.
- `TEST 7`: Simulate data-loading error, verify `.state-box-error`, click Retry, confirm recovery.
- `TEST 8`: Verify Rabi season filter and live `Onion` search.
- `TEST 9`: Verify empty form validation errors and valid demo submission alert.
- `TEST 10`: Verify bookmarking persists in `LocalStorage` across reload.
- `TEST 11`: Verify Chart.js renders (`>= 2` charts on Market page) and updates on theme switch.
- `TEST 12`: Verify Three.js WebGL canvas renders and switches across `crop`, `soil`, and `farm` (or shows graceful fallback).
- `EXTRA`: Verify Global Search Overlay returns results for `Wheat`.
- `TEST 13`: Verify mobile hamburger menu toggles cleanly at `375px`.
- `TEST 14`: Verify `prefers-reduced-motion: reduce` is honored by `AgriAnimations.prefersReduced()`.
- `RESPONSIVE`: Zero horizontal overflow across **7 viewports × 7 pages (49 checks)**: `320px`, `375px`, `425px`, `768px`, `1024px`, `1440px`, `1920px`.
- `TEST 15`: **0 critical JS/console errors, 0 page errors, 0 HTTP 4xx/5xx responses**.

### Post-Fix Targeted Check
After fixing the 3D stage slider toggle, confirm `SLIDER_HIDDEN_ON_SOIL: True`, `ERRORS: 0`, and re-run `test_data_integrity.py`.

---

## Part 6 — Local Run & Live Preview Prompt

1. Start a local static HTTP server (never rely on `file://` because `fetch()` is blocked):
   ```powershell
   python -m http.server 8080 --bind 127.0.0.1
   ```
2. Open **http://127.0.0.1:8080** in the browser preview and confirm the homepage renders cleanly (navbar, language selector, theme toggle, hero, CTAs, and Quick Agro Snapshot card).

---

## Part 7 — Known Limitations & Documentation (`README.md`)

Document accurately in `README.md`:
- Weather and mandi price figures are illustrative sample datasets (`isSampleData: true`), not live external APIs.
- Farmer Support inquiry submissions save locally in `SessionStorage` only.
- Three.js scenes use procedural WebGL geometry; `AgriThree.loadCustomGLTF(url)` is wired as an optional hook (untested without local `.glb` files).
- External CDN libraries (Bootstrap, Bootstrap Icons, Chart.js, Three.js, Google Fonts) require internet access on first load; Chart.js and Three.js include graceful unavailability fallbacks.
- Three.js r160 logs one benign CDN deprecation warning about `build/three.min.js` (prefers ES modules), with zero runtime errors.
- Physical touchscreen pinch-zoom gestures were not manually tested outside headless Chrome emulation.
