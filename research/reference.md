# Reference Build Study: `mejuma-tuscany.com` → Plot Vista Shillong

Measured live via headless Chromium Playwright on **8 Dec 2026** at **1440×900 (desktop)** and **390×844 (mobile)**, plus real-time `.webm` screen capture and stylesheet/script inspection.

---

## 1. Visual Design System & Computed Styles (CSSOM)

### 1.1 Color Palette (`:root` Tokens — Preserved 1:1)
| Token | Value | RGB | Usage in Mejuma | Usage in Plot Vista Shillong |
|---|---|---|---|---|
| `--sand-50` | `#f1f1f1` | `rgb(241, 241, 241)` | Body canvas, light hero text, cookie buttons | Page canvas, light hero text, notice buttons |
| `--sand-100` | `#e8e4e1` | `rgb(232, 228, 225)` | Property card background, scrolled floating nav pill, "Why choose" card surface | Property card background, scrolled floating nav pill, pillar cards |
| `--sand-300` | `#c5beb4` | `rgb(197, 190, 180)` | "Leave the complexity to us" section bg, full-screen `.nav-base` overlay, hairline rules | Process / Guide section bg, full-screen `.nav-base` overlay, hairline rules |
| `--green-950` | `#38352c` | `rgb(56, 53, 44)` | Primary ink, dark pills, `.p-transition` page wipe curtain, cookie/notice drawer | Primary ink, dark pills, `.p-transition` curtain, privacy/demo notice drawer |
| `--green-600` | `#82886e` | `rgb(130, 136, 110)` | Muted sage secondary ink / borders | Muted sage accents / secondary badges |
| `--yellow` | `#ffca4f` | `rgb(255, 202, 79)` | Primary highlight CTA banner, featured button fill (`Request a viewing`, `Read our story`) | Highlight CTA banner, featured button fill (`Book a site visit`, `WhatsApp us`) |

### 1.2 Typography Scale & Font Substitutions
| Role | Mejuma Font | Substitution (Self-Hosted OFL `.woff2`) | Desktop 1440×900 | Mobile 390×844 |
|---|---|---|---|---|
| **Monumental Fit-Width Wordmark** (`H1.big-heading.is-head`, Footer wordmark) | `Roxale Story 400` (commercial OTF) | **Cormorant Garamond** (400 Regular, Google Fonts OFL, self-hosted) | `410.97px` / `452.06px` (`plot vista` fits width dynamically via `[data-fit-width]`); Subpages: `140.6px–247.2px` | `111.45px` / `122.59px`; Subpages: `65.85px` |
| **Editorial Serif Headings** (`H1` subpages, `H2`, `H3`) | `Made Mirage` (commercial WOFF2) | **Cormorant Garamond** (400/500, refined high-contrast Didone/Garalde serif) | `H2` major: `120px / 120px`; `H3` section: `80px / 80px`; `H1` Properties/About: `80px / 88px`; `H2` lead: `48px / 52.8px` | `48px / 48px` (`H2`), `40px / 40px` (`H3`), `40px / 44px` (`H1` subpages), `32px / 35.2px` (lead) |
| **UI & Body Sans** (`body`, `H3.heading-style-golos`, nav, buttons, labels) | `Golos Text` (400, 700) | **Golos Text** (400, 500, 600, 700 — **exact match**, self-hosted `.woff2`) | Card title `32px / 32px`; Hero intro `24px / 36px`; Body `18px / 27px` & `16px / 24px`; Footer link `24px` (`1.5rem`) | Card title `24px / 24px`; Body `16px / 24px`; Footer link `18px` |

### 1.3 Layout Grid, Containers, Radii & Breakpoints
- **Breakpoints:** Desktop `> 991px`, Tablet `<= 991px`, Mobile Landscape `<= 767px`, Mobile Portrait `<= 479px`.
- **Global Horizontal Padding (`.padding-global`):** `3rem` (`48px`) on desktop, `2rem` (`32px`) at `<= 991px`, `1rem` (`16px`) at `<= 767px`.
- **Containers:** `.container-large` `80rem` (`1280px`), `.container-medium` `64rem` (`1024px`), `.container-small` `48rem` (`768px`).
- **Radii:** Cards, photos, and sections are crisp **`0px` sharp architectural rectangles**; buttons (`.button-040`) and toggles are **full pills (`999px`)** with height `48px` (`3rem`).
- **Header (`.nav`):** Fixed `0% 0% auto`, height `153px` (48px padding) on desktop / `105px` on mobile. When scrolled past threshold (`~120px`), `.nav-bg` collapses into a **centered floating `--sand-100` pill island** while the left logo softly hides and the `Menu` + circular arrow pill adopts dark `#38352c` ink.
- **Footer (`.footer-col`):** `4fr 2fr 3fr 3fr` desktop grid (`5fr 1fr 3fr 3fr` tablet, single-column stack mobile), top `1px` hairline border, giant `[data-fit-width]` wordmark below, `.footer-end` utility bar at bottom.

---

## 2. Motion Architecture & Measured Timings (Video + Script Audit)

| Component / Interaction | Mejuma Engine & Measured Values | Plot Vista Shillong Implementation |
|---|---|---|
| **Smooth Scroll** | Locomotive Scroll v5 (Lenis-powered) + GSAP ScrollTrigger | Self-hosted **Lenis 1.3.1** (`lerp: 0.1`, smooth wheel on desktop; **native touch scroll on phones** per `mobile-native`) synced to `ScrollTrigger.update` & `gsap.ticker` |
| **Easings** | `CustomEase('navEase', '0.65, 0.05, 0, 1')`, `CustomEase('slideshow-wipe', '0.6, 0.08, 0.02, 0.99')`, `power2.out`, `power3`, `power4.inOut` | Exact same `CustomEase` curves self-hosted via `vendor/gsap/CustomEase.min.js` |
| **Page Loader** | Dark `#38352c` full-screen curtain, SVG/Lottie emblem draw + wordmark reveal (`~1.2s`), reveals hero seamlessly (`0.8s navEase` slide/fade). Runs once per session. | Pure CSS creep bar (0% → 30% before JS arrives), bespoke SVG plot-boundary + survey-peg stroke-draw (`svg-animations`) + wordmark reveal (`1.0s`), seamless `0.8s navEase` handover to hero, hard `3000ms` failsafe timeout, once per `sessionStorage`. |
| **Page Transitions** | Barba.js + `.p-transition` fixed `#38352c` overlay sliding `y: -100% → 0% → 100%` (`0.6s–0.8s navEase`) | Clean `.p-transition` curtain on multi-page link clicks (explicitly skipping in-page panel/modal triggers, `#`, `tel:`, `mailto:`, `wa.me`, external links) |
| **SplitText Stagger Reveals** | `SplitText` lines/words (`duration: 0.8–1.2s`, `stagger: 0.08s`, `start: 'top 90%'`, `navEase`) | `SplitText` + `ScrollTrigger` using **`toggleActions: 'play none none none'`** (never `once: true`!) + `opacity: 0` start state (never `visibility: hidden`) + instant catch-up check for mid-page reload/Back |
| **Hairline `.line` Reveals** | `.line { width: 0%; transition: width 0.8s cubic-bezier(0.65, 0.05, 0, 1); }` -> `.in-view { width: 100% }` | Exact CSS + ScrollTrigger class toggle (`play none none none`) |
| **`.button-040` Split Arrow** | Text pill + circular icon wrap (`aspect-ratio: 1`, `48px` height), duplicate icon translates across on hover (`0.4s navEase`) | Exact `.button-040` split pill + duplicated arrow swap + subtle desktop magnetic pull |
| **Scroll Marquee** | `Selected properties` (`144px`) & `Why choose mejuma` continuous horizontal loop with scroll-direction reversal & velocity scrub (`start: '0% 100%'`, `end: '100% 0%'`, `scrub: true`) | Exact horizontal dual-track marquee with scroll-direction flip + velocity boost |
| **Preview Follower (Process)** | `.preview-item` rows (hover dims siblings to `opacity: 0.5`), fixed `.preview-follower` scales `0 → 1` (`0.6s cubic-bezier(0.65, 0.1, 0, 1)`), cursor-tracked via `gsap.quickTo`, swaps layered visuals | Exact row dimming + `quickTo` floating preview frame stacking a new `<img>` on top per hover (zero blank gaps!) |
| **Slideshow Wipe (Property Gallery)** | `[data-slideshow]` stacked grid with `slideshow-wipe` ease (`0.6, 0.08, 0.02, 0.99`), inner parallax offset, 5 thumbs max with `+X` badge on 5th thumb | Exact stacked parallax wipe + touch swipe + 5-thumb `+X` badge |
| **4-Up Card Carousel** | Swiper (`slidesPerView: 4`, `spaceBetween: 24`, `speed: 800`, `autoplay: { delay: 1500 }`, `grabCursor: true`) | Self-hosted **Swiper 11** + time-based touch/drag momentum (`pan-y`) |

---

## 3. Page & Section Mapping: Mejuma → Plot Vista Shillong

### 3.1 Site-Wide Page Map
| Mejuma Route | Plot Vista Page | Purpose |
|---|---|---|
| `/` | `index.html` | 8-section flagship editorial showcase synced live with `localStorage` Desk edits |
| `/properties` | `properties.html` | Full searchable, filterable, sortable directory + "Most Watched" Instagram ranking bars + Shortlist/Compare |
| `/properties/<slug>` | `property.html?id=<slug>` | Individual plot/house/shop showcase, parallax wipe gallery, plot cost slider, Map, Reel, Call/WhatsApp |
| `/solutions` | `solutions.html` | Buying Plots, Homes, Rentals, **Sell Your Property CTA**, and Meghalaya land-transfer guidance |
| `/process` | `process.html` | 5-step land & property buying workflow + site-visit preparation |
| `/tuscany` | `shillong.html` | Shillong & New Shillong corridor guide (Lyngkien / New Secretariat, Mawkasiang / Lariti, Mawpat, Mawkhanu, Siejiong, Umbir, Banuin, Urban Ward) |
| `/about-us` | `about.html` | Honest story of Plot Vista Shillong (no invented claims, no owner personal name/tagline) |
| `/contact` | `contact.html` | Direct Call/WhatsApp + **Book a Site Visit** (21-day no-Sunday calendar, 10-digit validation) + Sell Your Property |
| *(New client feature)* | `desk.html` | **Owner's Desk (Demo)**: 6-stage Enquiries Board (phone deduplication), Visits schedule, live Properties table + Add Property, Customer panel, CSV export |
| `/privacy-policy`, `/legal-notice` | `privacy.html`, `legal.html` | Browser `localStorage` demo notice & Meghalaya land-law eligibility advisory |

### 3.2 Home Page (`index.html`) Section-by-Section Cadence
| Mejuma Section (1440×900 Height) | Plot Vista Section | Content & Motion |
|---|---|---|
| **Sec 0: Hero (`990px`)** | Full-bleed atmospheric Khasi Hills (`assets/editorial/hero-khasi-hills`) | Giant `[data-fit-width]` `"plot vista"` (`Cormorant Garamond`), bottom-left editorial intro + live counters pill (`listings`, `1,052 followers`, `total IG views read 8 Dec 2026`), bottom-right `.button-040` `"Explore all properties"` |
| **Sec 1: Editorial Intro (`737px`)** | Asymmetric 2-col editorial intro | Left `48px` serif statement on buying & selling plots in Shillong + `"How it works"` `.button-040`; Right atmospheric ridge portrait (`assets/editorial/editorial-shillong-ridge`) with subtle parallax |
| **Sec 2: Marquee (`304px`)** | Scroll-scrubbed `144px` marquee | `"Selected properties •"` repeating track with scroll-direction reversal |
| **Sec 3: Selected Properties + Yellow CTA (`1500px`)** | 4-up featured listings grid (live-updated from `store.js`) + full-width `#ffca4f` banner | Top 4 high-impact listings (2×2 split/vertical editorial cards with `480w/960w` WebP `srcset`, reel views badge, shortlist heart, Quick View + Detail link) + `"Browse all listings →"` + `#ffca4f` banner `"Have land or a house to sell?"` → `"List with us on WhatsApp"` |
| **Sec 4: `--sand-300` Process Preview (`1463px`)** | `#c5beb4` full-bleed section `"Leave the paperwork & visits to us."` | `120px` serif heading + 5 interactive `.preview-item` rows (Site Discovery, Landmark & Road Check, Meghalaya Eligibility Check, Direct Owner Negotiation, Guided Site Visits) with `.preview-follower` cursor image stack |
| **Sec 5: Contrast Statement + Swiper (`1361px`)** | `"Buying land in Shillong is exciting. Navigating plots alone rarely is."` + 4-up Locality / Photo Strip | `120px` right-aligned serif headline + `18px` concise body + `"About Plot Vista"` `.button-040` + Swiper 4-up horizontal drag/autoplay strip of Shillong localities |
| **Sec 6: Full-Bleed Why Choose (`859px`)** | `"Why choose plot vista"` marquee + 2×2 `--sand-100` translucent cards over Khasi Hills panorama | 4 grounded pillars (Direct Owner Access, Real Reel Walkthroughs, Transparent Per-Sq-Ft Pricing, Local Shillong Guidance) — zero invented awards or years |
| **Sec 7: Footer (`~756–850px`)** | Hairline + 4-col (`4fr 2fr 3fr 3fr`) + massive `"plot vista shillong"` wordmark + utility bar | Col 1: illustrative cottage card + yellow `"Book a site visit"` pill; Col 2: Links (incl. Owner's Desk); Col 3–4: `6009507116`, WhatsApp, Instagram `@plotvista_shillong`; Bottom: `Shillong, 2026`, Privacy, Legal, **`Turn animation off` toggle**, Meghalaya land eligibility note, and explicit photo/illustration credits |

---

## 4. Vibrant Awwwards Micro-Moments Layered Within Mejuma's Frame
1. **FIND Real Estate (Cuberto)** — Instant typeahead search chips & springy filter feedback (applied via GSAP `Flip` grid reflow on `properties.html`).
2. **ERA Residence (The First The Last)** — Architectural horizontal gallery rhythm & crisp unit/plot metric reveals (applied to our Property Quick-View & Cost Slider breakdown).
3. **Belgrade Arbor (Square43)** — Nature-framed editorial card layering & smooth image-clip parallax.
4. **Sobha Privy Collection (Vide Infra)** — Monumental editorial serif pacing & restrained golden highlights.
5. **Dropbox Brand (Daybreak Studio)** & **Mastering Web Animations (Victor Work)** — Expressive magnetic pill buttons, dynamic desktop cursor label (`View`, `Compare`, `Drag`, `Reel`), odometer numeral count-ups, and tactile horizontal bar growth on "Most Watched".
