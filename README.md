# AgriConnect – Agriculture Information Portal

**AgriConnect** is a modern, frontend-only, multilingual, responsive agricultural information portal built for Indian farmers — with complete support for **English**, **Marathi (मराठी)**, and **Hindi (हिन्दी)**.

> **Important Note on Sample Data:** Because AgriConnect runs strictly in the browser with no backend server or database, weather forecasts (`data/weather.json`) and APMC mandi market rates (`data/market.json`) are clearly labeled **illustrative sample datasets** for demonstration and awareness. Always verify live rates on [Agmarknet](https://agmarknet.gov.in/) / e-NAM and official forecasts on IMD.

---

## Features Implemented

- **9 Complete Responsive Pages:**
  - `index.html` — Hero, quick agro snapshot widget, animated counters, featured crops, seasonal recommendations, **Three.js 3D Agronomy Lab**, Chart.js analytics, farmer support CTA & stories.
  - `pages/crops.html` — Live search, season filter chips (`All`, `Kharif`, `Rabi`, `Zaid`, `Annual`), sorting, skeleton loaders, simulated error + retry recovery, and bookmarking.
  - `pages/crop-details.html` — Dynamic crop guide (`?id=...`) with soil, climate, sowing, irrigation, NPK fertilizer, pest/disease care, harvesting, expected yield, bookmark button, and recently viewed tracking.
  - `pages/seasonal-farming.html` — Interactive Kharif / Rabi / Zaid tabs + 12-month farming calendar.
  - `pages/weather.html` — Sample regional weather dashboard (Pune, Nashik, Nagpur, Kolhapur, Chh. Sambhajinagar), 7-day forecast cards, field advisories, and monthly rainfall comparison chart.
  - `pages/market.html` — Sample mandi comparison table with MSP reference values, search/category filters, 6-month historical price trend chart, and mandi comparison bar chart.
  - `pages/schemes.html` — 6 key Central & Maharashtra government schemes (PM-KISAN, Namo Shetkari, PMFBY, Soil Health Card, PM-KUSUM, KCC) with eligibility, documents, how-to-apply steps, bookmarks, and official `.gov.in` links.
  - `pages/support.html` — Important helplines (Kisan Call Centre `1800-180-1551`), common crop problems & actions, FAQ accordion, and a validated browser-local demo inquiry form.
  - `pages/dashboard.html` — Personal farmer dashboard showing saved crops, bookmarked schemes, recently viewed crops, theme/language/reduced-motion controls, and quick shortcuts.

- **Complete Multilingual System (EN / MR / HI):**
  - Centralized dictionaries (`data/translations/en.json`, `mr.json`, `hi.json`) with **248 matching keys**.
  - Instant switching without reload, UTF-8 + `Noto Sans Devanagari`, English fallback, and `LocalStorage` persistence.

- **Light / Dark / System Theme System:**
  - Centralized CSS variables in `css/themes.css`, smooth transitions, OS preference detection, `LocalStorage` persistence, plus dynamic adaptation across Chart.js charts and Three.js scene lighting.

- **Glassmorphism Design System:**
  - Reusable `.glass-nav`, `.glass-panel`, and `.glass-panel-strong` classes with `@supports not (backdrop-filter: ...)` fallbacks.

- **Skeleton Loaders & State Management:**
  - Reusable shimmer skeletons matching card/table/detail/weather layouts, plus empty, error, and retry recovery views.

- **Interactive Three.js 3D Agronomy Lab:**
  - Procedural WebGL 3D scenes: **Crop Growth Stages** (0–4 slider from seed to harvest), **Soil Structure & Roots**, and **Smart Farm with Tractor, Sprinkler & Solar Pump**.
  - Pointer/touch drag orbit, wheel zoom, pause/resume rotation, reset camera, clickable raycast hotspots, reduced-motion support, offscreen pause, `dispose()`, optional `loadCustomGLTF(url)` hook, and graceful WebGL fallback.

- **Theme-Adaptive Chart.js Dashboards:**
  - Crop production bar chart, seasonal distribution doughnut, 6-month price trend line chart, mandi comparison bar chart, and rainfall comparison chart.

- **Accessibility & Animations:**
  - Semantic HTML, skip link, ARIA labels, keyboard-accessible overlays/menus, IntersectionObserver scroll reveals, animated counters, and full `prefers-reduced-motion` + manual toggle support.

---

## Project Structure

```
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
├── assets/images/          (10 locally stored agricultural JPEG images)
├── css/
│   ├── themes.css
│   ├── style.css
│   ├── components.css
│   ├── animations.css
│   └── responsive.css
├── js/
│   ├── storage.js
│   ├── theme.js
│   ├── utils.js
│   ├── language.js
│   ├── animations.js
│   ├── skeletons.js
│   ├── bookmarks.js
│   ├── search.js
│   ├── navigation.js
│   ├── charts.js
│   ├── three-scenes.js
│   └── main.js
├── data/
│   ├── crops.json
│   ├── schemes.json
│   ├── market.json
│   ├── weather.json
│   ├── seasonal.json
│   ├── support.json
│   └── translations/
│       ├── en.json
│       ├── mr.json
│       └── hi.json
├── tests/
│   ├── unit-tests/test_data_integrity.py
│   └── frontend-tests/verify_agriconnect.py
└── README.md
```

---

## How to Run Locally

Because the portal fetches local JSON datasets dynamically using `fetch()`, run it via any lightweight static HTTP server (rather than double-clicking `index.html` over `file://`):

```powershell
# Using Python (included)
python -m http.server 8080
```

Then open **http://localhost:8080** in your browser.

---

## Running Automated Tests

```powershell
# Unit & data integrity checks (translation parity, assets, HTML i18n keys, links)
python tests/unit-tests/test_data_integrity.py

# Playwright E2E, i18n, theme, skeleton, error/retry, forms, charts, 3D & 7-width responsive suite
python tests/frontend-tests/verify_agriconnect.py
```

---

## Known Limitations

- Weather and mandi price figures are illustrative sample data (not live external APIs).
- The Farmer Support inquiry form saves demo submissions to `SessionStorage` only; no server emails or tickets are transmitted.
- Three.js visualizations use procedural 3D geometry so the lab runs reliably without external `.glb` downloads; `AgriThree.loadCustomGLTF(url)` is provided if custom `.glb` assets are added later.
- External CDN libraries (Bootstrap 5, Bootstrap Icons, Chart.js, Three.js, Google Fonts) require internet access on first load; graceful fallbacks handle Chart.js/Three.js unavailability.
