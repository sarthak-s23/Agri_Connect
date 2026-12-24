# AgriConnect – Data & Storage Design (`Database_Design.md`)

> **Important Architecture Note:** AgriConnect is strictly a **frontend-only** portal with **no SQL/NoSQL backend database** and no server API.
>
> All structured application data is stored as versioned **static JSON datasets** under `data/`, while user-specific state and preferences persist locally in **Browser Storage** (`LocalStorage` and `SessionStorage`).

---

## 1. Logical Entity-Relationship Overview

```mermaid
erDiagram
    CROP ||--o{ MARKET_PRICE : "referenced by cropId"
    CROP }o--|| SEASON : "belongs to season"
    SEASON ||--o{ CALENDAR_MONTH : "groups"
    CROP ||--o{ BOOKMARK_CROP : "saved by user"
    SCHEME ||--o{ BOOKMARK_SCHEME : "saved by user"
    CROP ||--o{ RECENT_VIEW : "tracked locally"
    REGION ||--o{ FORECAST_DAY : "contains 7 days"
    SUPPORT_INQUIRY {
        string name
        string phone
        string district
        string topic
        string message
        string timestamp
    }
    CROP {
        string id PK
        string category
        string season FK
        string image
        string durationDays
        string waterNeed
        number productionMt
        boolean featured
        object name "en, mr, hi"
        string scientificName
        object shortDesc "en, mr, hi"
        object description "en, mr, hi"
        object soil "en, mr, hi"
        object climate "en, mr, hi"
        object sowing "en, mr, hi"
        object irrigation "en, mr, hi"
        object fertilizer "en, mr, hi"
        object pests "en, mr, hi"
        object harvesting "en, mr, hi"
        object yield "en, mr, hi"
    }
    SCHEME {
        string id PK
        string category
        string level "central | state"
        string officialUrl
        object benefit "en, mr, hi"
        object title "en, mr, hi"
        object description "en, mr, hi"
        object eligibility "en, mr, hi"
        object documents "en[], mr[], hi[]"
        object howToApply "en, mr, hi"
    }
    MARKET_PRICE {
        string id PK
        string cropId FK
        string category
        object market "en, mr, hi"
        number minPrice
        number maxPrice
        number modalPrice
        number msp "nullable"
        number changePct
    }
    REGION {
        string id PK
        object name "en, mr, hi"
        number temp
        number feelsLike
        number humidity
        number rainfallMm
        number windKmh
        number uvIndex
        string conditionIcon
        object condition "en, mr, hi"
        object advisory "en, mr, hi"
    }
    FORECAST_DAY {
        object day "en, mr, hi"
        number high
        number low
        number rain
        string icon
    }
    SEASON {
        string id PK "kharif | rabi | zaid"
        string icon
        object months "en, mr, hi"
        object title "en, mr, hi"
        object summary "en, mr, hi"
        array recommendedCrops
        object soilPrep "en, mr, hi"
        object irrigation "en, mr, hi"
        object fertilizer "en, mr, hi"
    }
    CALENDAR_MONTH {
        object m "en, mr, hi"
        string season FK
        object task "en, mr, hi"
    }
```

---

## 2. Localized Text Value Object Pattern

Every user-facing string inside data JSON files uses a consistent 3-language object so one record serves English, Marathi, and Hindi without duplicating files:

```json
{
  "en": "English text",
  "mr": "मराठी मजकूर",
  "hi": "हिन्दी पाठ"
}
```

Resolved at runtime by `AgriUtils.pick(obj, lang)` with automatic fallback: `obj[activeLang] || obj.en`.

---

## 3. Static JSON Dataset Schemas (`data/`)

### 3.1 `data/crops.json`
- **Root:** `{ "crops": Crop[] }` (currently **8** crops).
- **Primary Key:** `id` (slug string, e.g., `"rice"`, `"wheat"`, `"cotton"`, `"sugarcane"`, `"soybean"`, `"onion"`, `"tomato"`, `"grapes"`).
- **Enums:**
  - `category`: `"cereals" | "cash" | "oilseeds" | "vegetables" | "fruits"`
  - `season`: `"kharif" | "rabi" | "zaid" | "annual"`
  - `waterNeed`: `"low" | "medium" | "high"`
- **Assets:** `image` must resolve to an existing file in `assets/images/*.jpg` (validated by unit tests).

### 3.2 `data/schemes.json`
- **Root:** `{ "schemes": Scheme[] }` (currently **6** schemes).
- **Primary Key:** `id` (e.g., `"pm-kisan"`, `"namo-shetkari"`, `"pmfby"`, `"soil-health"`, `"pm-kusum"`, `"kcc"`).
- **Enums:**
  - `category`: `"income" | "insurance" | "advisory" | "energy" | "credit"`
  - `level`: `"central" | "state"`
- **Validation:** `officialUrl` must begin with `https://`. `documents` stores localized string arrays (`en[]`, `mr[]`, `hi[]`).

### 3.3 `data/market.json`
- **Flags:** `isSampleData: true`, `lastUpdated: "2026-12-23"`, `disclaimer: LocalizedString`.
- **Collections:**
  - `prices[]` (**8** rows): links to `crops.json` via `cropId`; `msp` is numeric or `null` (displayed as market-driven).
  - `monthlyTrends`: `{ labels: LocalizedArray, series: { onion, soybean, cotton, wheat } }`.
  - `marketComparison`: `{ crop, labels: LocalizedArray, values: number[] }`.

### 3.4 `data/weather.json`
- **Flags:** `isSampleData: true`, `lastUpdated: "2026-12-23"`, `disclaimer: LocalizedString`.
- **Collections:**
  - `regions[]` (**5** hubs: `pune`, `nashik`, `nagpur`, `kolhapur`, `sambhajinagar`), each embedding a 7-entry `forecast[]` array.
  - `monthlyRainfall`: `{ labels: LocalizedArray, pune: number[], nagpur: number[] }`.

### 3.5 `data/seasonal.json`
- **Collections:**
  - `seasons[]` (**3** records: `kharif`, `rabi`, `zaid`).
  - `calendar[]` (**12** monthly activity records referencing `season`).

### 3.6 `data/support.json`
- **Collections:**
  - `faqs[]` (**5** `{ q, a }` localized objects).
  - `problems[]` (**3** `{ icon, badge, title, symptom, action }` objects).
  - `helplines[]` (**3** `{ name, number, note }` objects).

### 3.7 `data/translations/{en,mr,hi}.json`
- Nested key-value UI dictionaries (**248 leaf keys** per file).
- **Integrity Constraint:** `flatten_keys(en.json) == flatten_keys(mr.json) == flatten_keys(hi.json)`.
- Enforced automatically by `tests/unit-tests/test_data_integrity.py`.

---

## 4. Browser Storage Schema (`js/storage.js`)

| Storage Engine | Key | Data Type | Default | Max / Limit | Purpose |
|---|---|---|---|---|---|
| `LocalStorage` | `agriconnect_lang` | `string` (`"en" \| "mr" \| "hi"`) | `"en"` | 1 value | Persists active UI language |
| `LocalStorage` | `agriconnect_theme` | `string` (`"light" \| "dark" \| "system"`) | `"system"` | 1 value | Persists theme preference |
| `LocalStorage` | `agriconnect_reduced_motion` | `boolean` (JSON) | `false` | 1 value | Manual reduced-motion override |
| `LocalStorage` | `agriconnect_saved_crops` | `string[]` (crop IDs) | `[]` | Unbounded (8 max) | Bookmarked crops |
| `LocalStorage` | `agriconnect_saved_schemes` | `string[]` (scheme IDs) | `[]` | Unbounded (6 max) | Bookmarked govt. schemes |
| `LocalStorage` | `agriconnect_recent_crops` | `string[]` (crop IDs) | `[]` | Latest **6** (FIFO) | Recently viewed crop guides |
| `SessionStorage` | `agriconnect_demo_inquiries` | `Inquiry[]` (JSON) | `[]` | Latest **10** | Local demo support submissions |

All reads/writes are wrapped in `try/catch` blocks so private browsing or storage quota errors fail safely without crashing the app.

---

## 5. Data Access & Caching Layer (`js/utils.js`)

- In-memory `Map` cache (`dataCache`) keyed by resolved URL prevents duplicate fetches during navigation/interaction on the same page.
- `AgriUtils.fetchData(relativePath, { forceFail, delayMs, bypassCache })`:
  - Supports intentional error simulation (`forceFail: true` or `?simulateError=1`) for verifying skeleton → error → retry states.
  - Throws explicit errors on non-2xx HTTP responses.
- `AgriLang` maintains its own `dicts` cache and avoids duplicate fetching when `activeLang === 'en'`.

---

## 6. Data Validation & Integrity Rules

- **Unit Test Enforced (`test_data_integrity.py`):**
  - 100% key parity across EN/MR/HI dictionaries.
  - Every `crops[].image` exists on disk.
  - Every `schemes[].officialUrl` uses HTTPS.
  - `market.isSampleData === true` and `weather.isSampleData === true`.
  - Every `data-i18n*` HTML attribute matches an existing translation key.
- **Client-Side Form Validation (`pages/support.html`):**
  - `name`: trimmed length `>= 2`.
  - `phone`: matches `/^[6-9]\d{9}$/` (10-digit Indian mobile number).
  - `message`: trimmed length `>= 10`.
- **XSS Prevention:** All dynamic JSON text rendered via `innerHTML` is escaped through `AgriUtils.escapeHtml()`.

---

## 7. Optional Future Backend Migration Notes

If AgriConnect is ever upgraded to a full-stack system (out of scope for V1), the JSON schemas above map cleanly to relational tables (e.g., PostgreSQL) or document collections (e.g., MongoDB):
- `crops` + `crop_translations` (FK `crop_id`, `lang`)
- `schemes` + `scheme_translations`
- `market_prices` (time-series indexed on `(crop_id, market_id, recorded_date)`)
- `weather_snapshots` & `weather_forecasts` (TTL-cached from official IMD feeds)
- `users`, `user_bookmarks`, `user_recent_views`, `support_inquiries`
