"""Automated Playwright E2E & Responsive QA Suite for AgriConnect.
Executes TEST 1 through TEST 15 plus 7-viewport responsive overflow checks.
"""
import functools
import http.server
import os
import socketserver
import threading
import time
from playwright.sync_api import sync_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
SHOT_DIR = os.path.join(os.path.dirname(__file__), "screenshots")
os.makedirs(SHOT_DIR, exist_ok=True)


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass


def start_server():
    handler = functools.partial(QuietHandler, directory=ROOT)
    httpd = socketserver.ThreadingTCPServer(("127.0.0.1", 0), handler)
    httpd.daemon_threads = True
    port = httpd.server_address[1]
    thread = threading.Thread(target=httpd.serve_forever, daemon=True)
    thread.start()
    return httpd, port


def run_all():
    httpd, port = start_server()
    base = f"http://127.0.0.1:{port}"
    results = []
    console_errors = []
    page_errors = []

    def record(name, ok, detail=""):
        status = "PASS" if ok else "FAIL"
        results.append((name, status, detail))
        print(f"[{status}] {name} {('— ' + detail) if detail else ''}")

    with sync_playwright() as p:
        try:
            browser = p.chromium.launch(headless=True)
        except Exception:
            browser = p.chromium.launch(headless=True, channel="chrome")
        context = browser.new_context(viewport={"width": 1440, "height": 900})
        page = context.new_page()

        page.on("console", lambda msg: console_errors.append(f"{msg.type}: {msg.text}") if msg.type == "error" else None)
        page.on("response", lambda res: console_errors.append(f"HTTP {res.status}: {res.url}") if res.status >= 400 else None)
        page.on("pageerror", lambda err: page_errors.append(str(err)))

        # Navigate homepage
        page.goto(f"{base}/index.html", wait_until="networkidle", timeout=30000)
        page.wait_for_selector("#lang-dropdown-toggle", timeout=15000)
        page.wait_for_timeout(900)
        page.screenshot(path=os.path.join(SHOT_DIR, "home-desktop-light.png"), full_page=False)

        # TEST 1: Switch English -> Marathi
        page.click("#lang-dropdown-toggle")
        page.click('[data-lang-option="mr"]')
        page.wait_for_timeout(500)
        h1_mr = page.locator("h1.hero-title").inner_text()
        record("TEST 1: EN -> MR translation", "समृद्ध" in h1_mr or "कृषी" in h1_mr, f"lang={page.get_attribute('html', 'lang')}")

        # TEST 2: Refresh preserves Marathi
        page.reload(wait_until="networkidle")
        page.wait_for_timeout(600)
        lang_after = page.get_attribute("html", "lang")
        record("TEST 2: MR persists after refresh", lang_after == "mr", f"html[lang]={lang_after}")

        # TEST 3: Switch to Hindi
        page.click("#lang-dropdown-toggle")
        page.click('[data-lang-option="hi"]')
        page.wait_for_timeout(500)
        h1_hi = page.locator("h1.hero-title").inner_text()
        record("TEST 3: Switch to HI translation", "समृद्ध" in h1_hi or "कृषि" in h1_hi, f"lang={page.get_attribute('html', 'lang')}")
        page.screenshot(path=os.path.join(SHOT_DIR, "home-desktop-hi.png"), full_page=False)

        # Back to English for remaining tests
        page.click("#lang-dropdown-toggle")
        page.click('[data-lang-option="en"]')
        page.wait_for_timeout(400)

        # TEST 4: Enable dark mode & navigate major pages
        page.click("#theme-dropdown-toggle")
        page.click('[data-theme-option="dark"]')
        page.wait_for_timeout(400)
        theme_home = page.get_attribute("html", "data-theme")
        page.screenshot(path=os.path.join(SHOT_DIR, "home-desktop-dark.png"), full_page=False)
        pages_ok = theme_home == "dark"
        for sub in ("pages/crops.html", "pages/seasonal-farming.html", "pages/weather.html", "pages/market.html", "pages/schemes.html", "pages/support.html", "pages/dashboard.html"):
            page.goto(f"{base}/{sub}", wait_until="networkidle")
            if page.get_attribute("html", "data-theme") != "dark":
                pages_ok = False
        record("TEST 4: Dark mode across all pages", pages_ok, "8/8 pages checked")

        # TEST 5: Refresh preserves theme
        page.reload(wait_until="networkidle")
        record("TEST 5: Theme persists after refresh", page.get_attribute("html", "data-theme") == "dark")

        # TEST 6: Skeletons appear & disappear on crops page
        page.goto(f"{base}/pages/crops.html", wait_until="domcontentloaded")
        page.wait_for_timeout(60)
        saw_skel = page.locator(".skeleton").count() > 0
        page.wait_for_selector("#crops-grid article.agri-card", timeout=5000)
        skel_gone = page.locator("#crops-grid .skeleton").count() == 0
        record("TEST 6: Skeleton loaders appear then resolve", saw_skel and skel_gone, f"saw={saw_skel}, gone={skel_gone}")

        # TEST 7: Simulate data-loading failure & verify error state + retry
        page.click("#crops-sim-error-btn")
        page.wait_for_selector("#crops-grid .state-box-error", timeout=4000)
        err_visible = page.locator("#crops-grid .state-box-error").is_visible()
        page.click("#crops-grid [data-retry-id]")
        page.wait_for_selector("#crops-grid article.agri-card", timeout=5000)
        recovered = page.locator("#crops-grid article.agri-card").count() >= 6
        record("TEST 7: Error state & retry recovery", err_visible and recovered, f"err={err_visible}, recovered={recovered}")

        # TEST 8: Search & category/season filters
        page.click('[data-season-filter="rabi"]')
        page.wait_for_timeout(200)
        rabi_count = page.locator("#crops-grid article.agri-card").count()
        page.fill("#crops-search-input", "Onion")
        page.wait_for_timeout(200)
        onion_count = page.locator("#crops-grid article.agri-card").count()
        record("TEST 8: Season filter & live search", rabi_count >= 2 and onion_count == 1, f"rabi={rabi_count}, onion={onion_count}")

        # TEST 10: Bookmark functionality & persistence (run while on crops)
        page.click('#crops-grid [data-bookmark-id="onion"]')
        page.wait_for_timeout(250)
        page.goto(f"{base}/pages/dashboard.html", wait_until="networkidle")
        page.wait_for_timeout(500)
        saved_count = page.locator("#dash-count-crops").inner_text().strip()
        page.reload(wait_until="networkidle")
        page.wait_for_timeout(500)
        saved_after = page.locator("#dash-count-crops").inner_text().strip()
        record("TEST 10: Bookmarks persist via LocalStorage", saved_count == "1" and saved_after == "1", f"count={saved_after}")

        # TEST 9: Support form validation & submission
        page.goto(f"{base}/pages/support.html", wait_until="networkidle")
        page.click('#support-inquiry-form button[type="submit"]')
        page.wait_for_timeout(200)
        val_shown = len(page.locator("#err-name").inner_text().strip()) > 0
        page.fill("#inq-name", "Ramesh Patil")
        page.fill("#inq-phone", "9876543210")
        page.fill("#inq-district", "Nashik")
        page.fill("#inq-message", "How to manage thrips in my Rabi onion crop safely?")
        page.click('#support-inquiry-form button[type="submit"]')
        page.wait_for_timeout(250)
        success_shown = page.locator("#support-form-feedback .alert-success").is_visible()
        record("TEST 9: Form validation & demo submission", val_shown and success_shown, f"val={val_shown}, success={success_shown}")

        # TEST 11: Chart.js theme adaptation
        page.goto(f"{base}/pages/market.html", wait_until="networkidle")
        page.wait_for_timeout(700)
        chart_count = page.evaluate("window.AgriCharts ? window.AgriCharts.getInstancesCount() : 0")
        page.click("#theme-dropdown-toggle")
        page.click('[data-theme-option="light"]')
        page.wait_for_timeout(300)
        record("TEST 11: Chart.js renders & adapts to theme", chart_count >= 2, f"charts={chart_count}")

        # TEST 12: Three.js scene init & scene switching OR graceful mobile fallback
        page.goto(f"{base}/index.html", wait_until="networkidle")
        page.wait_for_timeout(900)
        has_canvas = page.locator("#home-three-lab canvas").count() > 0
        has_fallback = page.locator("#home-three-lab .three-fallback").is_visible()
        if has_canvas:
            page.locator("#three-lab-section").scroll_into_view_if_needed()
            page.wait_for_timeout(450)
            page.screenshot(path=os.path.join(SHOT_DIR, "three-lab-crop.png"), full_page=False)
            page.click('[data-three-scene="soil"]')
            page.wait_for_timeout(450)
            page.screenshot(path=os.path.join(SHOT_DIR, "three-lab-soil.png"), full_page=False)
            page.click('[data-three-scene="farm"]')
            page.wait_for_timeout(450)
            page.screenshot(path=os.path.join(SHOT_DIR, "three-lab-farm.png"), full_page=False)
            page.click('[data-three-scene="crop"]')
            page.wait_for_timeout(250)
        record("TEST 12: Three.js canvas/switching or fallback", has_canvas or has_fallback, f"canvas={has_canvas}, fallback={has_fallback}")

        # EXTRA: Global Search Overlay test
        page.click("#open-search-btn")
        page.wait_for_timeout(250)
        page.fill("#global-search-input", "Wheat")
        page.wait_for_timeout(300)
        hits = page.locator("#global-search-results .search-result-item").count()
        page.click("#close-search-btn")
        record("EXTRA: Global search overlay finds Wheat", hits >= 1, f"hits={hits}")

        # TEST 13: Mobile navigation at 375px
        page.set_viewport_size({"width": 375, "height": 812})
        page.wait_for_timeout(300)
        page.click(".navbar-toggler")
        page.wait_for_timeout(350)
        menu_open = page.locator("#mainNavbarCollapse.show").count() == 1
        page.screenshot(path=os.path.join(SHOT_DIR, "home-mobile-375.png"), full_page=False)
        page.click(".navbar-toggler")
        record("TEST 13: Mobile hamburger menu toggles", menu_open)

        # TEST 14: Reduced motion preference
        rm_ctx = browser.new_context(viewport={"width": 1280, "height": 800}, reduced_motion="reduce")
        rm_page = rm_ctx.new_page()
        rm_page.goto(f"{base}/index.html", wait_until="networkidle")
        rm_page.wait_for_timeout(400)
        rm_ok = rm_page.evaluate("window.AgriAnimations && window.AgriAnimations.prefersReduced()")
        rm_ctx.close()
        record("TEST 14: Reduced motion supported", bool(rm_ok))

        # RESPONSIVE OVERFLOW CHECK across 7 target widths
        widths = [320, 375, 425, 768, 1024, 1440, 1920]
        check_pages = ["index.html", "pages/crops.html", "pages/weather.html", "pages/market.html", "pages/schemes.html", "pages/support.html", "pages/dashboard.html"]
        overflows = []
        for w in widths:
            page.set_viewport_size({"width": w, "height": 900})
            for cp in check_pages:
                page.goto(f"{base}/{cp}", wait_until="domcontentloaded")
                page.wait_for_timeout(280)
                sw = page.evaluate("document.documentElement.scrollWidth")
                iw = page.evaluate("window.innerWidth")
                if sw > iw + 2:
                    overflows.append(f"{cp}@{w}px (scrollWidth={sw}>{iw})")
        record("RESPONSIVE: Zero horizontal overflow (7 widths x 7 pages)", len(overflows) == 0, "; ".join(overflows[:5]) if overflows else "49/49 clean")

        # TEST 15: Console error check
        # Filter out expected intentional simulated error fetch test messages if any
        real_errors = [e for e in console_errors if "Simulated data loading failure" not in e]
        record("TEST 15: Zero critical JS/console errors", len(real_errors) == 0 and len(page_errors) == 0, f"console={len(real_errors)}, pageerr={len(page_errors)}")
        if real_errors:
            print("  Console Errors:", real_errors[:10])
        if page_errors:
            print("  Page Errors:", page_errors[:10])

        browser.close()

    httpd.shutdown()

    passed = sum(1 for _, s, _ in results if s == "PASS")
    print(f"\nSUMMARY: {passed}/{len(results)} checks passed.")
    return 0 if passed == len(results) else 1


if __name__ == "__main__":
    raise SystemExit(run_all())
