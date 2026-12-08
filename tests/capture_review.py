import json
import subprocess
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

LIVE_URL = sys.argv[1].rstrip("/")
ROUND_DIR = Path(sys.argv[2])
ROUND_DIR.mkdir(parents=True, exist_ok=True)
VID_DIR = ROUND_DIR / "videos"
VID_DIR.mkdir(exist_ok=True)

def percentile(sorted_vals, p):
    if not sorted_vals:
        return 0.0
    k = (len(sorted_vals) - 1) * (p / 100.0)
    f = int(k)
    c = min(f + 1, len(sorted_vals) - 1)
    return sorted_vals[f] + (sorted_vals[c] - sorted_vals[f]) * (k - f)

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)

    # 1. Desktop 1440x900 screenshots + CSSOM + Console audit
    d_ctx = browser.new_context(viewport={"width": 1440, "height": 900})
    dp = d_ctx.new_page()
    console_errs = []
    page_errs = []
    dp.on("console", lambda m: console_errs.append(m.text) if m.type == "error" else None)
    dp.on("pageerror", lambda e: page_errs.append(str(e)))

    # Clear notice & run loader once cleanly
    dp.goto(f"{LIVE_URL}/index.html", wait_until="networkidle")
    dp.wait_for_timeout(2000)
    dp.click("#pv-notice-ok")
    dp.wait_for_timeout(300)

    cssom = dp.evaluate(r"""() => {
        const b = getComputedStyle(document.body);
        const h1 = document.querySelector('h1');
        const h1cs = h1 ? getComputedStyle(h1) : null;
        const nav = document.querySelector('.nav');
        const navR = nav ? nav.getBoundingClientRect() : null;
        const footer = document.querySelector('.site-footer');
        const fR = footer ? footer.getBoundingClientRect() : null;
        const secs = [...document.querySelectorAll('main section')].map((s, i) => ({
            i,
            h: Math.round(s.getBoundingClientRect().height),
            bg: getComputedStyle(s).backgroundColor
        }));
        return {
            scrollHeight: document.documentElement.scrollHeight,
            body: { bg: b.backgroundColor, color: b.color, font: b.fontFamily, size: b.fontSize, lh: b.lineHeight },
            h1: h1 ? { txt: h1.innerText, font: h1cs.fontFamily, size: h1cs.fontSize } : null,
            navH: navR ? Math.round(navR.height) : null,
            footerH: fR ? Math.round(fR.height) : null,
            secs
        };
    }""")

    sh = cssom["scrollHeight"]
    for st in [0, 0.25, 0.5, 0.75, 1.0]:
        y = max(0, int((sh - 900) * st))
        dp.evaluate(f"window.scrollTo(0, {y})")
        dp.wait_for_timeout(550)
        dp.screenshot(path=str(ROUND_DIR / f"d_home_{int(st*100)}.png"))

    # Menu open
    dp.evaluate("window.scrollTo(0, 0)")
    dp.wait_for_timeout(300)
    dp.click("#pv-menu-toggle")
    dp.wait_for_timeout(600)
    dp.screenshot(path=str(ROUND_DIR / "d_menu_open.png"))
    dp.click("#pv-menu-toggle")
    dp.wait_for_timeout(450)

    # Request to sell drawer
    dp.click('#pv-hero-cta [data-panel-trigger="sell-property"]')
    dp.wait_for_timeout(450)
    dp.screenshot(path=str(ROUND_DIR / "d_sell_drawer.png"))
    dp.click("#pv-drawer-close")
    dp.wait_for_timeout(250)

    # Properties Grid + Ranking + Single Property + Desk + Contact
    dp.goto(f"{LIVE_URL}/properties.html", wait_until="networkidle")
    dp.wait_for_timeout(700)
    dp.screenshot(path=str(ROUND_DIR / "d_properties.png"))
    dp.click('[data-view-mode="ranking"]')
    dp.wait_for_timeout(500)
    dp.screenshot(path=str(ROUND_DIR / "d_properties_ranking.png"))

    dp.goto(f"{LIVE_URL}/property.html?id=mawkasiang-10000", wait_until="networkidle")
    dp.wait_for_timeout(700)
    dp.screenshot(path=str(ROUND_DIR / "d_property_detail.png"))

    dp.goto(f"{LIVE_URL}/contact.html", wait_until="networkidle")
    dp.wait_for_timeout(700)
    dp.screenshot(path=str(ROUND_DIR / "d_contact.png"))

    dp.goto(f"{LIVE_URL}/desk.html", wait_until="networkidle")
    dp.wait_for_timeout(700)
    dp.screenshot(path=str(ROUND_DIR / "d_desk.png"))
    d_ctx.close()

    # 2. Mobile 390x844 iPhone emulation screenshots
    m_ctx = browser.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True)
    mp = m_ctx.new_page()
    mp.goto(f"{LIVE_URL}/index.html", wait_until="networkidle")
    mp.wait_for_timeout(2000)
    mp.click("#pv-notice-ok")
    mp.wait_for_timeout(300)
    mp.screenshot(path=str(ROUND_DIR / "m_home_0.png"))
    mp.evaluate("window.scrollTo(0, document.body.scrollHeight * 0.45)")
    mp.wait_for_timeout(500)
    mp.screenshot(path=str(ROUND_DIR / "m_home_45.png"))
    mp.goto(f"{LIVE_URL}/properties.html", wait_until="networkidle")
    mp.wait_for_timeout(600)
    mp.screenshot(path=str(ROUND_DIR / "m_properties.png"))
    mp.goto(f"{LIVE_URL}/property.html?id=mawkasiang-10000", wait_until="networkidle")
    mp.wait_for_timeout(600)
    mp.screenshot(path=str(ROUND_DIR / "m_property.png"))
    m_ctx.close()

    # 3. Record Desktop Loader + Scroll + Menu + Hover + Page Transition Video
    v_ctx = browser.new_context(viewport={"width": 1440, "height": 900}, record_video_dir=str(VID_DIR), record_video_size={"width": 1280, "height": 800})
    vp = v_ctx.new_page()
    vp.goto(f"{LIVE_URL}/index.html", wait_until="domcontentloaded")
    vp.wait_for_timeout(2800) # Full loader -> hero handover
    for _ in range(10):
        vp.mouse.wheel(0, 650)
        vp.wait_for_timeout(240)
    for _ in range(4):
        vp.mouse.wheel(0, -1500)
        vp.wait_for_timeout(120)
    vp.click("#pv-menu-toggle")
    vp.wait_for_timeout(750)
    vp.click("#pv-menu-toggle")
    vp.wait_for_timeout(500)
    vp.evaluate("window.scrollTo(0, 0)")
    vp.wait_for_timeout(300)
    vp.click('#pv-hero-cta a[href*="properties.html"]')
    vp.wait_for_load_state("networkidle")
    vp.wait_for_timeout(700)
    v_ctx.close()

    # 4. Live smoothness trace (Desktop + 4x CPU Mobile)
    p_ctx = browser.new_context(viewport={"width": 1440, "height": 900})
    pp = p_ctx.new_page()
    pp.goto(f"{LIVE_URL}/index.html", wait_until="networkidle")
    pp.wait_for_timeout(1800)
    pp.evaluate(r"""() => {
        window.__f = []; window.__cls = 0;
        new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({type:'layout-shift', buffered:true});
        let last = performance.now();
        window.__rec = true;
        function t(now){ window.__f.push(now - last); last = now; if (window.__rec) requestAnimationFrame(t); }
        requestAnimationFrame(t);
    }""")
    for _ in range(14):
        pp.mouse.wheel(0, 560)
        pp.wait_for_timeout(80)
    for _ in range(8):
        pp.mouse.wheel(0, -850)
        pp.wait_for_timeout(60)
    d_perf = pp.evaluate("() => { window.__rec = false; return { f: window.__f.slice(2).sort((a,b)=>a-b), cls: window.__cls }; }")
    p_ctx.close()

    m2 = browser.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True)
    mp2 = m2.new_page()
    cdp = m2.new_cdp_session(mp2)
    cdp.send("Emulation.setCPUThrottlingRate", {"rate": 4})
    mp2.goto(f"{LIVE_URL}/index.html", wait_until="networkidle")
    mp2.wait_for_timeout(1800)
    mp2.evaluate(r"""() => {
        window.__f = []; window.__cls = 0;
        new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({type:'layout-shift', buffered:true});
        let last = performance.now();
        window.__rec = true;
        function t(now){ window.__f.push(now - last); last = now; if (window.__rec) requestAnimationFrame(t); }
        requestAnimationFrame(t);
    }""")
    for _ in range(8):
        cdp.send("Input.synthesizeScrollGesture", {"x": 195, "y": 650, "xDistance": 0, "yDistance": -480, "speed": 900})
        mp2.wait_for_timeout(240)
    m_perf = mp2.evaluate("() => { window.__rec = false; return { f: window.__f.slice(2).sort((a,b)=>a-b), cls: window.__cls }; }")
    m2.close()
    browser.close()

# Extract loader + transition strip from recorded video
vids = list(VID_DIR.glob("*.webm"))
if vids:
    subprocess.run([
        "ffmpeg", "-y", "-v", "error", "-i", str(vids[0]),
        "-ss", "0", "-t", "3.5", "-vf", "fps=2.5,scale=400:-1,tile=3x3",
        "-frames:v", "1", "-q:v", "4", str(ROUND_DIR / "live_loader_strip.jpg")
    ], check=False)

summary = {
    "live_url": LIVE_URL,
    "console_errors": console_errs,
    "page_errors": page_errs,
    "cssom": cssom,
    "perf": {
        "desktop_wheel": {
            "p50": round(percentile(d_perf["f"], 50), 2),
            "p95": round(percentile(d_perf["f"], 95), 2),
            "max": round(d_perf["f"][-1], 2) if d_perf["f"] else 0,
            "cls": round(d_perf["cls"], 4)
        },
        "mobile_4x_touch": {
            "p50": round(percentile(m_perf["f"], 50), 2),
            "p95": round(percentile(m_perf["f"], 95), 2),
            "max": round(m_perf["f"][-1], 2) if m_perf["f"] else 0,
            "cls": round(m_perf["cls"], 4)
        }
    }
}
(ROUND_DIR / "review_metrics.json").write_text(json.dumps(summary, indent=2), encoding="utf-8")
print(json.dumps(summary, indent=2))
