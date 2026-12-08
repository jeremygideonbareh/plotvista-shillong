import json
import subprocess
import sys
import time
import urllib.request
from pathlib import Path
from playwright.sync_api import sync_playwright

BASE_URL = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:4173"
LOCAL_MODE = "127.0.0.1" in BASE_URL or "localhost" in BASE_URL

def percentile(sorted_vals, p):
    if not sorted_vals:
        return 0.0
    k = (len(sorted_vals) - 1) * (p / 100.0)
    f = int(k)
    c = min(f + 1, len(sorted_vals) - 1)
    return sorted_vals[f] + (sorted_vals[c] - sorted_vals[f]) * (k - f)

def run_suite():
    srv = None
    if LOCAL_MODE:
        serve_path = Path(__file__).resolve().parent.parent / "scripts" / "serve.mjs"
        srv = subprocess.Popen(["node", str(serve_path)], stdout=subprocess.PIPE, stderr=subprocess.PIPE)
        for _ in range(30):
            try:
                urllib.request.urlopen(BASE_URL, timeout=1)
                break
            except Exception:
                time.sleep(0.25)

    results = {"base_url": BASE_URL, "checks": {}, "overflow": {}, "perf": {}, "errors": []}

    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(headless=True)

            # 1. E2E Flow Tests at 1440x900
            ctx = browser.new_context(viewport={"width": 1440, "height": 900})
            page = ctx.new_page()
            console_errs = []
            page_errs = []
            failed_reqs = []
            page.on("console", lambda m: console_errs.append(m.text) if m.type == "error" else None)
            page.on("pageerror", lambda e: page_errs.append(str(e)))
            page.on("response", lambda r: failed_reqs.append((r.status, r.url)) if r.status >= 400 and "favicon" not in r.url else None)

            # A. Home & Loader + FitWidth Hero H1 + Refresh/Back partway down
            page.goto(f"{BASE_URL}/index.html", wait_until="networkidle")
            page.wait_for_timeout(1800)
            hero_h1 = page.locator("h1").inner_text().strip().lower()
            assert "plot vista" in hero_h1, f"Unexpected H1: {hero_h1}"
            h1_size = page.evaluate("() => parseFloat(getComputedStyle(document.querySelector('h1')).fontSize)")
            assert h1_size >= 220, f"Hero H1 collapsed! Measured: {h1_size}px"
            results["checks"]["hero_fit_width_h1_px"] = round(h1_size, 1)

            # Scroll partway down, refresh, verify revealed opacity > 0.9
            page.evaluate("window.scrollTo(0, document.body.scrollHeight * 0.52)")
            page.wait_for_timeout(700)
            page.reload(wait_until="networkidle")
            page.wait_for_timeout(800)
            vis_ok = page.evaluate(r"""() => {
                const vh = window.innerHeight;
                const els = [...document.querySelectorAll('[data-reveal]')].filter(el => {
                    const r = el.getBoundingClientRect();
                    return r.top < vh * 0.9 && r.bottom > 0;
                });
                return els.every(el => parseFloat(getComputedStyle(el).opacity) > 0.9);
            }""")
            assert vis_ok, "Mid-page refresh left a visible section transparent!"

            # Navigate to property then Back
            page.goto(f"{BASE_URL}/property.html?id=lariti-4150-urgent", wait_until="networkidle")
            page.wait_for_timeout(600)
            page.go_back(wait_until="networkidle")
            page.wait_for_timeout(600)
            vis_back_ok = page.evaluate(r"""() => {
                const vh = window.innerHeight;
                const els = [...document.querySelectorAll('[data-reveal]')].filter(el => {
                    const r = el.getBoundingClientRect();
                    return r.top < vh * 0.9 && r.bottom > 0;
                });
                return els.every(el => parseFloat(getComputedStyle(el).opacity) > 0.9);
            }""")
            assert vis_back_ok, "Browser Back left a visible section transparent!"
            results["checks"]["home_refresh_back"] = "PASS"

            # B. Properties: Search autocomplete, Filters, Sort (incl. locality), Ranking, Quick-sort link, Shortlist & Compare
            page.goto(f"{BASE_URL}/index.html", wait_until="networkidle")
            page.wait_for_timeout(500)
            page.click('#pv-home-quick-sort a[href*="sort=locality"]')
            page.wait_for_load_state("networkidle")
            page.wait_for_timeout(500)
            assert page.locator("#pv-sort-select").input_value() == "locality", "Quick-sort link did not hydrate sort=locality"

            page.click("#pv-reset-filters")
            page.wait_for_timeout(400)
            initial_txt = page.locator("#pv-results-count").inner_text()
            assert "34" in initial_txt, f"Expected 34 listings, got {initial_txt}"

            page.fill("#pv-search-input", "Secretariat")
            page.wait_for_timeout(350)
            assert page.locator("#pv-search-suggestions.is-open .search-suggestion-item").count() >= 1, "Autocomplete suggestions missing"
            sec_count = page.locator(".property-card").count()
            assert 1 <= sec_count <= 12, f"Unexpected Secretariat filter count: {sec_count}"

            page.click("#pv-reset-filters")
            page.wait_for_timeout(350)
            page.click('[data-filter-flag="urgent"]')
            page.wait_for_timeout(450)
            assert page.locator(".property-card").count() >= 3, "Urgent filter returned too few items"

            page.click("#pv-reset-filters")
            page.wait_for_timeout(350)
            page.select_option("#pv-sort-select", "lowest_rate")
            page.wait_for_timeout(400)
            first_rate_title = page.locator(".property-card__title").first.inner_text()
            assert "Ummir" in first_rate_title or "Umbir" in first_rate_title, f"Lowest rate sort unexpected: {first_rate_title}"

            # Ranking view
            page.click('[data-view-mode="ranking"]')
            page.wait_for_timeout(400)
            assert page.locator(".ranking-row").count() >= 25, "Ranking bars missing"
            assert "8 Dec 2026" in page.locator(".ranking-panel").inner_text(), "Missing read date on ranking panel"
            page.click('[data-view-mode="grid"]')
            page.wait_for_timeout(400)

            # Shortlist 2 properties & Compare
            hearts = page.locator("[data-shortlist-toggle]")
            hearts.nth(0).click()
            hearts.nth(1).click()
            page.wait_for_timeout(200)
            assert page.locator("#pv-nav-shortlist-count").inner_text() == "2", "Shortlist count mismatch"
            page.click("#pv-shortlist-bar [data-panel-trigger='shortlist-compare']")
            page.wait_for_timeout(300)
            assert page.locator(".pv-compare-col").count() == 2, "Compare drawer columns mismatch"
            page.click("#pv-drawer-close")
            results["checks"]["properties_search_filter_sort_ranking_compare"] = "PASS"

            # C. Single Property: Cost slider (incl. banuin-3000) + WhatsApp URL + Copy link
            page.goto(f"{BASE_URL}/property.html?id=banuin-3000", wait_until="networkidle")
            page.wait_for_timeout(400)
            banuin_max = int(page.locator("#pv-plot-sqft-range").get_attribute("max"))
            assert banuin_max > 3000, f"Banuin slider locked at {banuin_max}"

            page.goto(f"{BASE_URL}/property.html?id=mawkasiang-10000", wait_until="networkidle")
            page.wait_for_timeout(500)
            slider = page.locator("#pv-plot-sqft-range")
            assert slider.count() == 1, "Cost slider missing on soldInPlots listing"
            before_total = page.locator("#pv-slider-total").inner_text()
            slider.fill("8000")
            slider.dispatch_event("input")
            after_total = page.locator("#pv-slider-total").inner_text()
            assert before_total != after_total and "1.20 Cr" in after_total, f"Slider calc unexpected: {before_total} -> {after_total}"
            wa_link = page.locator('main a[href*="wa.me/916009507116"]').first.get_attribute("href")
            assert "Mawkasiang" in urllib.parse.unquote(wa_link) and "8,000" in urllib.parse.unquote(wa_link), "WhatsApp link missing live slider size"
            results["checks"]["property_slider_and_links"] = "PASS"

            # C2. Request to sell your property drawer -> validation -> Desk seller lead + publish
            page.goto(f"{BASE_URL}/index.html", wait_until="networkidle")
            page.wait_for_timeout(400)
            page.click('#pv-hero-cta [data-panel-trigger="sell-property"]')
            page.wait_for_timeout(300)
            page.fill("#pv-sell-name", "Bah Test Seller")
            page.fill("#pv-sell-phone", "111")
            page.fill("#pv-sell-locality", "Mawpat Near Church")
            page.click('#pv-sell-drawer-form button[type="submit"]')
            assert page.locator("#pv-sell-phone").get_attribute("aria-invalid") == "true", "Sell drawer did not reject invalid phone"
            page.fill("#pv-sell-phone", "9863077665")
            assert page.locator("#pv-sell-phone").get_attribute("aria-invalid") is None, "Sell phone aria-invalid did not clear"
            page.fill("#pv-sell-area", "4500 sq ft")
            page.fill("#pv-sell-price", "₹1,400 / sq ft")
            page.click('#pv-sell-drawer-form button[type="submit"]')
            page.wait_for_timeout(250)
            assert page.locator('#pv-sell-result a[href*="wa.me/916009507116"]').count() == 1, "Sell WhatsApp CTA missing after submit"
            page.click("#pv-drawer-close")
            results["checks"]["sell_property_request_flow"] = "PASS"

            # D. Booking Validation (reject Sunday + bad phone, clear aria-invalid, repeat-phone merge)
            page.goto(f"{BASE_URL}/contact.html", wait_until="networkidle")
            page.wait_for_timeout(500)
            page.locator('input[name="visitProps"]').first.check()
            # Find an upcoming Sunday
            sunday_iso = page.evaluate(r"""() => {
                const d = new Date();
                for (let i = 1; i <= 14; i++) {
                    const x = new Date(d.getFullYear(), d.getMonth(), d.getDate() + i);
                    if (x.getDay() === 0) {
                        return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
                    }
                }
                return '';
            }""")
            page.fill("#pv-visit-date-input", sunday_iso)
            page.fill("#pv-visit-name", "Test Buyer")
            page.fill("#pv-visit-phone", "12345")
            page.click('#pv-visit-form button[type="submit"]')
            assert page.locator("#pv-visit-date-input").get_attribute("aria-invalid") == "true", "Sunday was not rejected"
            assert page.locator("#pv-visit-phone").get_attribute("aria-invalid") == "true", "Invalid phone was not rejected"

            # Fix fields and assert aria-invalid clears immediately
            page.locator(".visit-date-btn").first.click()
            page.fill("#pv-visit-phone", "9863099887")
            assert page.locator("#pv-visit-date-input").get_attribute("aria-invalid") is None, "Date aria-invalid did not clear"
            assert page.locator("#pv-visit-phone").get_attribute("aria-invalid") is None, "Phone aria-invalid did not clear"
            page.click('#pv-visit-form button[type="submit"]')
            page.wait_for_timeout(300)
            wa_res = page.locator("#pv-wa-launch-link").get_attribute("href")
            assert "9863099887" in urllib.parse.unquote(wa_res), "Visit WhatsApp link missing phone"

            # Submit second enquiry with SAME phone to verify merge
            page.locator('input[name="visitProps"]').nth(2).check()
            page.click('#pv-visit-form button[type="submit"]')
            page.wait_for_timeout(250)
            results["checks"]["booking_validation_and_whatsapp"] = "PASS"

            # E. Owner's Desk: verify merge, edit price, add new property -> reflects on public pages
            page.goto(f"{BASE_URL}/desk.html", wait_until="networkidle")
            page.wait_for_timeout(500)
            board_txt = page.locator("#pv-desk-content").inner_text()
            assert "Test Buyer" in board_txt and "2× merged" in board_txt, "Repeat phone enquiry merge not shown on Desk"

            page.click('[data-desk-tab="properties"]')
            page.wait_for_timeout(300)
            first_price = page.locator('[data-edit-price]').first
            first_price.fill("₹48.5 lakh (Updated)")
            first_price.dispatch_event("change")
            page.click("#pv-toggle-add-prop")
            page.fill("#pv-new-title", "Desk Added Shillong Test Plot")
            page.fill("#pv-new-price", "₹55 lakh")
            page.click('#pv-add-prop-form button[type="submit"]')
            page.wait_for_timeout(350)

            page.goto(f"{BASE_URL}/index.html", wait_until="networkidle")
            page.wait_for_timeout(500)
            home_txt = page.locator("#pv-selected-grid").inner_text()
            assert "Desk Added Shillong Test Plot" in home_txt, "Desk added property did not appear on Home"
            page.goto(f"{BASE_URL}/properties.html", wait_until="networkidle")
            page.wait_for_timeout(500)
            props_txt = page.locator("#pv-results-container").inner_text()
            assert "₹48.5 lakh (Updated)" in props_txt and "Desk Added Shillong Test Plot" in props_txt, "Desk edits did not sync to Properties"
            results["checks"]["desk_merge_and_public_sync"] = "PASS"

            # F. Footer Motion Toggle
            page.click("#pv-motion-toggle")
            page.wait_for_load_state("networkidle")
            page.wait_for_timeout(400)
            has_off = page.evaluate("() => document.documentElement.classList.contains('motion-off')")
            assert has_off, "Turn animation off switch did not persist"
            page.click("#pv-motion-toggle")
            page.wait_for_load_state("networkidle")
            results["checks"]["motion_toggle"] = "PASS"

            # Visit remaining editorial pages to ensure zero errors
            for sub in ["solutions.html", "process.html", "shillong.html", "about.html", "privacy.html", "legal.html"]:
                page.goto(f"{BASE_URL}/{sub}", wait_until="networkidle")
                page.wait_for_timeout(300)

            assert not console_errs, f"Console errors: {console_errs}"
            assert not page_errs, f"Page errors: {page_errs}"
            assert not failed_reqs, f"Failed network reqs: {failed_reqs}"
            results["checks"]["zero_console_and_network_errors"] = "PASS"

            # 2. Horizontal Overflow Audit across 360, 820, 1024, 1920
            for w in [360, 820, 1024, 1920]:
                page.set_viewport_size({"width": w, "height": 900})
                results["overflow"][str(w)] = {}
                for pg in ["index.html", "properties.html", "property.html?id=lariti-4150-urgent", "contact.html", "desk.html"]:
                    page.goto(f"{BASE_URL}/{pg}", wait_until="networkidle")
                    page.wait_for_timeout(350)
                    ov = page.evaluate("() => ({sw: document.documentElement.scrollWidth, iw: window.innerWidth})")
                    assert ov["sw"] <= ov["iw"], f"Overflow at {w}px on {pg}: {ov}"
                    results["overflow"][str(w)][pg] = ov
            ctx.close()

            # 3. Scroll Smoothness Trace: Desktop Wheel (1440x900)
            d_ctx = browser.new_context(viewport={"width": 1440, "height": 900})
            dp = d_ctx.new_page()
            dp.goto(f"{BASE_URL}/index.html", wait_until="networkidle")
            dp.wait_for_timeout(1600)
            dp.evaluate(r"""() => {
                window.__frames = [];
                window.__cls = 0;
                new PerformanceObserver((list) => {
                    for (const entry of list.getEntries()) {
                        if (!entry.hadRecentInput) window.__cls += entry.value;
                    }
                }).observe({type: 'layout-shift', buffered: true});
                let last = performance.now();
                function tick(now) {
                    window.__frames.push(now - last);
                    last = now;
                    if (window.__recording) requestAnimationFrame(tick);
                }
                window.__recording = true;
                requestAnimationFrame(tick);
            }""")
            for _ in range(16):
                dp.mouse.wheel(0, 520)
                dp.wait_for_timeout(80)
            for _ in range(10):
                dp.mouse.wheel(0, -820)
                dp.wait_for_timeout(60)
            d_metrics = dp.evaluate(r"""() => {
                window.__recording = false;
                const f = window.__frames.slice(2).sort((a,b) => a - b);
                return { count: f.length, frames: f, cls: window.__cls };
            }""")
            d_ctx.close()
            df = d_metrics["frames"]
            results["perf"]["desktop_wheel"] = {
                "samples": len(df),
                "p50_ms": round(percentile(df, 50), 2),
                "p95_ms": round(percentile(df, 95), 2),
                "max_ms": round(df[-1], 2) if df else 0,
                "cls": round(d_metrics["cls"], 4)
            }

            # 4. Scroll Smoothness Trace: Mobile 390x844 with 4x CPU Throttling & Touch Swipes
            m_ctx = browser.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True)
            mp = m_ctx.new_page()
            cdp = m_ctx.new_cdp_session(mp)
            cdp.send("Emulation.setCPUThrottlingRate", {"rate": 4})
            mp.goto(f"{BASE_URL}/index.html", wait_until="networkidle")
            mp.wait_for_timeout(1800)
            mp.evaluate(r"""() => {
                window.__frames = [];
                window.__cls = 0;
                new PerformanceObserver((list) => {
                    for (const entry of list.getEntries()) {
                        if (!entry.hadRecentInput) window.__cls += entry.value;
                    }
                }).observe({type: 'layout-shift', buffered: true});
                let last = performance.now();
                function tick(now) {
                    window.__frames.push(now - last);
                    last = now;
                    if (window.__recording) requestAnimationFrame(tick);
                }
                window.__recording = true;
                requestAnimationFrame(tick);
            }""")
            for _ in range(8):
                cdp.send("Input.synthesizeScrollGesture", {"x": 195, "y": 650, "xDistance": 0, "yDistance": -480, "speed": 900})
                mp.wait_for_timeout(250)
            for _ in range(4):
                cdp.send("Input.synthesizeScrollGesture", {"x": 195, "y": 300, "xDistance": 0, "yDistance": 550, "speed": 1100})
                mp.wait_for_timeout(250)
            m_metrics = mp.evaluate(r"""() => {
                window.__recording = false;
                const f = window.__frames.slice(2).sort((a,b) => a - b);
                return { count: f.length, frames: f, cls: window.__cls };
            }""")
            m_ctx.close()
            mf = m_metrics["frames"]
            results["perf"]["mobile_4x_touch"] = {
                "samples": len(mf),
                "p50_ms": round(percentile(mf, 50), 2),
                "p95_ms": round(percentile(mf, 95), 2),
                "max_ms": round(mf[-1], 2) if mf else 0,
                "cls": round(m_metrics["cls"], 4)
            }

            browser.close()
    finally:
        if srv:
            srv.terminate()

    print(json.dumps(results, indent=2))

if __name__ == "__main__":
    import urllib.parse
    run_suite()
