# Plot Vista Shillong — Pitch Demo Website

**Live Site:** [https://jeremygideonbareh.github.io/plotvista-shillong/](https://jeremygideonbareh.github.io/plotvista-shillong/)  
**Repository:** [https://github.com/jeremygideonbareh/plotvista-shillong](https://github.com/jeremygideonbareh/plotvista-shillong)

A high-craft, 2D-only, maximum-motion real estate showcase built for **Plot Vista Shillong** (`@plotvista_shillong`, Shillong & New Shillong, Meghalaya), rebuilding the layout architecture, proportions, palette, typography scale, scroll choreography, and tactile interactions of **https://www.mejuma-tuscany.com** one-to-one while adapting every listing, workflow, and visual for the Shillong land and property market.

---

## 1. Reference Architecture & Design Fidelity

All CSSOM measurements, scroll timings, and section compositions were audited directly against `mejuma-tuscany.com` at `1440×900` and `390×844` (documented in [research/reference.md](research/reference.md)):

- **Color Palette (1:1 Match):**
  - `--sand-50` (`#f1f1f1`): Primary canvas, hero wordmark/UI ink
  - `--sand-100` (`#e8e4e1`): Property cards, scrolled nav island, Why Choose cards
  - `--sand-300` (`#c5beb4`): Process walkthrough band, fullscreen `.nav-base` overlay, hairline separators
  - `--green-950` (`#38352c`): Primary dark ink, `.p-transition` page-wipe curtain, demo notice card
  - `--green-600` (`#82886e`) decorative sage; `--ink-muted` darkened to `#565a47` on light cards/body for WCAG AA contrast (`>= 4.6:1`)
  - `--yellow` (`#ffca4f`): Highlight CTAs, urgent badges, shortlist badges, cursor pills
- **Font Substitutions (100% Self-Hosted OFL `.woff2` in `assets/fonts/`):**
  - **Roxale Story 400** (commercial display serif on Mejuma) → **`Cormorant Garamond` Regular & Italic** (self-hosted WOFF2)
  - **Golos Text** (open-source body/UI sans on Mejuma) → **`Golos Text` Regular–Bold** (self-hosted WOFF2)
- **Self-Hosted Animation & UI Stack (`vendor/`):**
  - `GSAP 3.13` (`gsap`, `ScrollTrigger`, `CustomEase` (`navEase: 0.65,0.05,0,1` and `slideshow-wipe: 0.6,0.08,0.02,0.99`), `SplitText`, `Flip`, `Observer`)
  - `Lenis 1.3.1` (smooth wheel scroll on desktop fine-pointer devices; native OS touch scrolling on phones)
  - `Swiper 11` (4-up desktop / 1.15–2.2-up responsive corridor carousel)
- **2D Only:** No Three.js, WebGL, Blender scenes, or 3D models.
- **Maximum Motion + User Switch:** Animations run dynamically by default, paired with a persistent footer `"Turn animation off"` toggle (`localStorage`) plus zero-jump pre-paint `<head>` guards.

---

## 2. Vibrant Awwwards Inspirations (Layered Inside Mejuma's Frame)

1. **[FIND Real Estate (by Cuberto)](https://www.awwwards.com/sites/find-real-estate)** — *Borrowed:* Instant typeahead locality suggestions and springy grid filter reflow via GSAP `Flip`.
2. **[ERA Residence (by The First The Last)](https://www.awwwards.com/sites/era-residence)** — *Borrowed:* Architectural gallery rhythm and interactive property unit breakdown (`subParcels` table + plot size × rate calculator slider).
3. **[Belgrade Arbor (by Square43)](https://www.awwwards.com/sites/belgrade-arbor)** — *Borrowed:* Nature-framed editorial backdrop pacing and smooth clipped image wipes.
4. **[Sobha Privy Collection (by Vide Infra)](https://www.awwwards.com/sites/sobha-privy-collection)** — *Borrowed:* Monumental edge-to-edge serif display headers contrasted with crisp numerical facts.
5. **[Dropbox Brand (by Daybreak Studio)](https://www.awwwards.com/sites/dropbox-brand-1) & [Mastering Web Animations (Victor Work)](https://www.awwwards.com/sites/mastering-web-animations)** — *Borrowed:* Playful magnetic pill pull, rolling `.button-040` icon choreography (`-280% → 0 → +280%`), contextual desktop cursor pills (`View`, `Drag`, `Explore`), odometer stat counters, and growing bar charts on the Most Watched view.

---

## 3. Client Data & Honest Media Provenance

All business facts, listings, and engagement metrics were collected directly from **[@plotvista_shillong](https://www.instagram.com/plotvista_shillong/)** on **8 Dec 2026**:

- **Contact:** `+91 60095 07116` (`tel:+916009507116` & `https://wa.me/916009507116`).
- **Followers:** `1,052` (read on 8 Dec 2026); zero fabricated awards, years in business, or fake testimonials; owner's personal name and private bio omitted per brief.
- **Complete 34-Listing Dataset (`js/data.js`):** Covers all 30 property reels scraped on 8 Dec 2026 (including the 23 Aug 2026 Mawkasiang house, 27 Aug 2026 2,700 sq ft urgent plot, and both Lyngkien 3,900 sq ft @ ₹4,500/sq ft reels—`DfWVtgAO0Fo` on 5 Nov and `DelLxSHO6wS` on 17 Oct, explicitly flagged to confirm with the client whether they depict the same parcel) plus 4 photo/text posts (including Golf Links 3-storey guesthouse on 23 Aug 2026 and Kench's Trace shop for rent on 3 Dec 2026). Every view count is stamped `"views on Instagram, read on 8 Dec 2026"` (`65,755` total reel views across active reels).
- **Khasi Terminology Used Accurately:**
  - *Ka jaka ban die* = land for sale (*jaka* = land/plot)
  - *Dor / shi sqft / lkh* = price / per sq ft / lakh
  - *Kyrkieh* = urgent · *Dang duna / Dang long ban ia kren* = negotiable / open for discussion
  - *Ban ai plot / Kah shi plot na khmat* = subdivided into smaller plots / carve one front plot
  - *Hajan* = near · *Kumba* = approximately (explicitly never treated as a place name)
- **Visual Media Separation:**
  - **Listed Properties (`assets/listings/`, 124 WebPs):** Authentic frames extracted directly from Plot Vista Shillong's own Instagram reels and photo posts (`960w` / `480w`), cropped cleanly to remove overlay text; the text-heavy Kench's Trace shop notice is displayed honestly as a typographic card (`"No unobstructed photo"`).
  - **Atmospheric Editorial Backdrops (`assets/editorial/`, 8 WebPs + `hero-khasi-ambient.mp4`):** 4 illustrative 2D Khasi Hills scenes (`hero-khasi-hills`, `editorial-shillong-ridge`, `interlude-pine-valley`, `about-landscape`) generated specifically for non-property scenic sections, plus a `187 KB` looping 2D ambient hero video (`hero-khasi-ambient.mp4`, paused/stripped on coarse mobile touch & disabled animation mode). Clearly labeled as **illustrative 2D artworks (not listed properties)** in UI captions and footer credits.

---

## 4. Key Pages & Features Delivered

- **Home (`index.html`):** Full-bleed Khasi Hills ambient hero, survey-parcel SVG loader (`sessionStorage` once per session + `2800ms` failsafe), `Cormorant Garamond` `361px` fit-width wordmark, live counters, quick-sort jump bar (`Most watched`, `By location`, `Most recent`, `Lowest price`, `Urgent`, `Views chart`), Selected Properties grid, `Send to WhatsApp` / **Request to sell your property** CTAs, hovered preview-follower workflow, interactive Shillong Corridors Swiper, full-bleed Why Choose band, and full-screen `--sand-300` navigation overlay.
- **All Properties (`properties.html`):** URL-synced search, locality dropdown + clickable locality quick-pills with live counts, type filters (`Plot`, `House`, `Shop`), budget filter (accounting for `soldInPlots` minimum plot pricing and `umbir-viewpoint-22000` sub-parcels), size filter, boolean tags (`Sold in plots`, `Negotiable`, `Urgent`), 6 sorts (`Most watched`, `Most recent`, `By location A–Z`, `Lowest total price`, `Lowest rate / sq ft`, `Largest`), animated `Most watched` ranking bars stamped 8 Dec 2026, GSAP `Flip` grid transitions, and a `Recently viewed` bar.
- **Property Detail (`property.html`):** Parallax wipe gallery wipe with touch swipe + thumbnail deck, Copy Link button, Instagram Reel & Google Maps search links, pre-filled WhatsApp CTA (dynamically updated by the interactive **Plot Size × Rate Cost Calculator** on `soldInPlots` listings), full Khasi poster notes, and multi-parcel breakdown table where applicable.
- **Shortlist & Compare Drawer + Request to Sell Drawer (`js/components.js`):** Slide-over side-by-side comparison bar + drawer, and an on-brand **Request to Sell Your Property** slide-over form validating 10-digit Indian mobile numbers, saving/merging seller requests directly into `/desk.html`, and building a ready WhatsApp message for `6009507116`.
- **Contact & Site Visit Scheduler (`contact.html`):** Multi-property filterable checklist, 21-day Monday–Saturday date selector (Sundays strictly blocked in HTML bounds and JS submit validation), daylight-aware time slots, immediate `aria-invalid` error clearing, repeat-phone merge into `/desk.html`, and pre-filled WhatsApp confirmation handoff.
- **Owner's Desk Demo (`/desk.html`):** Browser-only `localStorage` CRM (visibly marked Demo Mode) with 6-column Kanban board, `+ Log call / WhatsApp lead`, `Seller Lead` badge + **1-click Publish to public listings**, chronological visits schedule, inline-editable properties table (recalculating numeric budgets/rates cleanly + client-side WebP upload), customer detail panel with edit/delete & WhatsApp reply templates, and UTF-8 CSV exports for Excel.

---

## 5. Verification & Performance Metrics

### Automated End-to-End & Overflow Suite (`tests/e2e_and_perf.py`)
- **All 9 E2E checks PASS:** Fit-width Hero H1 (`361.0px` @ `1440×900`), Home mid-page refresh & Back visibility, Quick-sort URL hydration (`?sort=locality`), Search/Filters/Sorts/Ranking/Compare, Plot Estimator (`banuin-3000` `3,000–12,000 sq ft` & `mawkasiang-10000`), Request-to-Sell drawer validation & Desk flow, Sunday/phone booking validation & repeat merge, Owner's Desk live public sync, Footer motion toggle, and **0 console / 0 page / 0 network errors**.
- **Responsive Overflow (`360px`, `820px`, `1024px`, `1920px`):** `0px` horizontal overflow (`scrollWidth === innerWidth`) across Home, Properties, Property Detail, Contact, and Owner's Desk.

### Live GitHub Pages Smoothness & Layout Stability (`tests/capture_review.py` → `review_round_2/review_metrics.json`)
| Environment | Frames Sampled | `p50` Frame | `p95` Frame | `max` Frame | Cumulative Layout Shift (CLS) | Console / Page Errors |
|---|---:|---:|---:|---:|---:|---:|
| **Desktop Wheel (`1440×900`)** | 201 | **16.7 ms** | **16.74 ms** | **16.8 ms** | **0.0000** | 0 |
| **Mobile Touch (`390×844`, 4× CPU)** | 602 | **16.7 ms** | **33.3 ms** | **33.4 ms** | **0.0000** | 0 |

---

### Mobile Pass (8 Dec 2026)
Audited at 360x740, 390x844, 430x932 and 820x1180 with touch emulation; desktop look unchanged at 1440x900. Rules live in `css/mobile.css` (loaded last on every page).
- Section text no longer touches the screen edge on phones and tablets (`padding` shorthand on home/process sections was wiping `.padding-global` side padding).
- 44px tap targets on touch (nav brand, saved pill, menu links, footer links, selects, visit checklist); safe-area insets for the notch and home bar; gallery height uses `svh`.
- Hero video is never downloaded on phones (saves 187 KB); offscreen marquees and the corridor carousel autoplay pause.
- Loader lifts itself after 2.8s in CSS if scripts are slow (was about 25s on a 50 KB/s connection).
- Parallax and word reveals now also run on phones (max motion), measured smooth on a 4x CPU-throttled 390x844 phone with real touch swipes.
- Inline favicon on every page (removes a console 404).

## 6. Independent Critic Review History

Each round audited the **live deployed site** across Playwright desktop (`1440×900`), mobile (`390×844`), video captures, CSSOM, and source code (strict scoring, pass mark `>= 8.0 / 10`, never rounded up):

| Critic Role | Round 1 | Round 2 (Final) | Key Improvements Applied Between Round 1 → Round 2 |
|---|---:|---:|---|
| **Critic 1: Shillong Real Estate Agent** | `7.8 / 10` | **`8.4 / 10`** *(PASS)* | Fixed `desk.js` numeric price sync & `+ Add` fields; added `+ Log call` & `Seller Lead` 1-click Publish; fixed `banuin-3000` slider & `soldInPlots`/Umbir UCC budget filter; translated *kah shi plot na khmat*; bounded contact date picker & `maxlength="20"`; fit 6-col Kanban cleanly at 1440px. |
| **Critic 2: Senior Designer-Dev (Mejuma Fidelity)** | `5.8 / 10` | **`8.2 / 10`** *(PASS)* | Fixed `[data-fit-width]` (`97px → 360.96px` + container query parity); eliminated scrolled nav quick-link overlap & mobile header brand wrap; fixed `.button-040` icon bleed (`-280%`) & Menu closed dot vs open ×; darkened `--ink-muted` to `#565a47`; enlarged touch targets (`>= 44px`); added focus traps, `inert`, skip links, OG/JSON-LD on home. |
| **Critic 3: Motion Designer** | `5.8 / 10` | **`8.2 / 10`** *(PASS)* | Static `#pv-loader` + pre-paint `pv-skip-loader`; crushed desktop CLS (`0.0376 → 0`) & 4× CPU mobile max frame (`166.6ms → 33.4ms`); moved `.line` reveal to GPU `scaleX`; switched scrolled nav island to compositor `translate3d`; added destination curtain arrival wipe, `activeTl` slideshow kill & inner parallax, and marquee `-1/+1` reversal. |

### Known Remaining Polish Items Noted in Round 2 (For Future Production Hardening)
- Normalize `PV_DATA.corridors[3].slug` (`'Siejiong / Umbir / Mawkhanu'`) in `js/data.js` to match the underlying locality keys (`Siejiong / Banuin`, `Umbir / Ummir`, `Mawkhanu / Stadium`) cleanly.
- Add `:focus-visible` styling to `.sr-only` skip links, increase `#565a47` / subtle alpha contrast specifically on `--sand-300` (`#c5beb4`), isolate `.desk-banner` focus ring, and keep `#pv-nav-base` `inert` when a drawer opens over the menu.
- Hide initial `.page-loader__wordmark` / `.parcel-peg` opacity in CSS so GSAP `fromTo` never dips opacity on frame 2, and extend `.img-slider__parallax` horizontal bleed cleanly (`inset: -4% -12%`).

---

## 7. What a Full Production Launch Would Need Beyond This Demo

- **Authenticated Backend Database:** Replace `localStorage` in `/desk.html` and booking forms with a proper server/API + OTP/password owner login so multiple devices share live leads, site visits, and listing edits.
- **Official Instagram Sync & Media Hosting:** Periodically sync reel view counts and new uploads via Instagram Graph API with owner consent.
- **WhatsApp Business Cloud API & Notifications:** Automated confirmation receipts alongside client-side `wa.me` handoff.
- **Document & Eligibility Workflow:** Secure checklist upload/review flow for *Ri Kynti / Ri Raid / Patta* records and Meghalaya Transfer of Land (Regulation) Act eligibility verification.
