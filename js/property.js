/* Plot Vista Shillong — Single Property Page: Parallax Wipe Gallery, Touch Swipe, Plot Cost Slider */
(() => {
  function formatINR(num) {
    if (num >= 10000000) return `₹${(num / 10000000).toFixed(2)} Cr`;
    if (num >= 100000) return `₹${(num / 100000).toFixed(2)} lakh`;
    return `₹${Math.round(num).toLocaleString('en-IN')}`;
  }

  function initSlideshow(sliderRoot) {
    const slides = [...sliderRoot.querySelectorAll('.img-slider__slide')];
    const thumbs = [...sliderRoot.querySelectorAll('.img-slider__thumb')];
    const track = sliderRoot.querySelector('.img-slider__list');
    if (slides.length <= 1) return;

    let current = 0;
    let activeTl = null;
    if (thumbs.length > 5) {
      thumbs.forEach((t, idx) => {
        if (idx > 4) t.classList.add('is--hidden');
        if (idx === 4) {
          t.classList.add('is--last-visible');
          t.dataset.remaining = `+${thumbs.length - 5}`;
        }
      });
    }

    function goTo(nextIdx) {
      const target = (nextIdx + slides.length) % slides.length;
      if (target === current) return;
      if (activeTl) {
        activeTl.progress(1).kill();
        activeTl = null;
      }
      const prevEl = slides[current];
      const nextEl = slides[target];
      const dir = target > current ? 1 : -1;
      current = target;

      thumbs.forEach((t, i) => t.classList.toggle('is-active', i === current));

      if (window.gsap && !window.PV_STORE.isMotionOff()) {
        const nextParallax = nextEl.querySelector('.img-slider__parallax');
        gsap.set(nextEl, { opacity: 1, xPercent: dir * 100, zIndex: 3 });
        gsap.set(prevEl, { zIndex: 2 });
        activeTl = gsap.timeline({
          onComplete: () => {
            prevEl.classList.remove('is-active');
            nextEl.classList.add('is-active');
            gsap.set(prevEl, { opacity: 0, xPercent: 0, zIndex: '' });
            gsap.set(nextEl, { xPercent: 0, zIndex: '' });
            if (nextParallax) gsap.set(nextParallax, { xPercent: 0 });
            activeTl = null;
          }
        });
        activeTl.to(nextEl, { xPercent: 0, duration: 0.72, ease: 'slideshow-wipe' }, 0)
          .to(prevEl, { xPercent: dir * -25, duration: 0.72, ease: 'slideshow-wipe' }, 0);
        if (nextParallax) {
          activeTl.fromTo(nextParallax, { xPercent: dir * -12 }, { xPercent: 0, duration: 0.72, ease: 'slideshow-wipe' }, 0);
        }
      } else {
        prevEl.classList.remove('is-active');
        nextEl.classList.add('is-active');
      }
    }

    sliderRoot.querySelector('[data-slide-prev]')?.addEventListener('click', () => goTo(current - 1));
    sliderRoot.querySelector('[data-slide-next]')?.addEventListener('click', () => goTo(current + 1));
    thumbs.forEach((t, idx) => t.addEventListener('click', () => goTo(idx)));

    let startX = 0;
    let lastX = 0;
    let lastMoveTime = 0;
    let dragging = false;

    track.addEventListener('pointerdown', (e) => {
      dragging = true;
      startX = lastX = e.clientX;
      lastMoveTime = performance.now();
      try { track.setPointerCapture(e.pointerId); } catch {}
    });
    track.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      lastX = e.clientX;
      lastMoveTime = performance.now();
    });
    const onEnd = (e) => {
      if (!dragging) return;
      dragging = false;
      const now = performance.now();
      const dt = Math.max(16, now - lastMoveTime);
      const dx = (e.clientX ?? lastX) - startX;
      const velocity = (now - lastMoveTime > 80) ? 0 : dx / dt;
      if (dx < -45 || velocity < -0.35) goTo(current + 1);
      else if (dx > 45 || velocity > 0.35) goTo(current - 1);
    };
    track.addEventListener('pointerup', onEnd);
    track.addEventListener('pointercancel', () => { dragging = false; });
  }

  function initSingleProperty() {
    window.PV_UI.injectChrome({ overHero: false, active: 'properties' });

    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');
    const all = window.PV_STORE.getAllProperties();
    const prop = (id && window.PV_STORE.getPropertyById(id)) || all[0];
    if (!prop) return;

    window.PV_STORE.addRecentlyViewed(prop.id);
    document.title = `${prop.title} — Plot Vista Shillong`;

    const mount = document.getElementById('pv-property-detail-mount');
    if (mount) {
      const saved = window.PV_STORE.isShortlisted(prop.id);
      const imgs = prop.images || [];
      const dualHelper = window.PV_UI.formatDualRateHelper(prop);
      const viewsStr = prop.views !== null && prop.views !== undefined
        ? `${Number(prop.views).toLocaleString('en-IN')} views on Instagram (read on ${prop.viewsDate || '8 Dec 2026'})`
        : `Photo listing on @plotvista_shillong (${prop.viewsDate || 'read on 8 Dec 2026'})`;

      const sliderHTML = imgs.length ? `
        <div class="img-slider" id="pv-prop-slider">
          <div class="img-slider__list">
            ${imgs.map((im, i) => `
              <div class="img-slider__slide ${i === 0 ? 'is-active' : ''}">
                <div class="img-slider__parallax">
                  <img src="${im.w960}" srcset="${im.w480} 480w, ${im.w960} 960w" sizes="(max-width: 991px) 100vw, 1020px" alt="${prop.title} frame ${i + 1}" decoding="async">
                </div>
              </div>
            `).join('')}
          </div>
          ${imgs.length > 1 ? `
            <div class="img-slider__controls">
              <div class="img-slider__nav">
                ${imgs.map((im, i) => `
                  <button type="button" class="img-slider__thumb ${i === 0 ? 'is-active' : ''}" aria-label="View photo ${i + 1}">
                    <img src="${im.w480}" alt="" loading="lazy" decoding="async" width="480" height="320">
                  </button>
                `).join('')}
              </div>
              <div style="display:flex;gap:0.5rem;">
                <button type="button" class="pv-chip-btn" data-slide-prev aria-label="Previous photo">Prev</button>
                <button type="button" class="pv-chip-btn" data-slide-next aria-label="Next photo">Next</button>
              </div>
            </div>
          ` : ''}
        </div>
      ` : `
        <div style="background:var(--green-950);color:var(--sand-50);padding:3.5rem 2.5rem;">
          <span class="eyebrow" style="color:var(--yellow);">Instagram text-only notice</span>
          <h2 class="heading-lead-48" style="margin:0.75rem 0;">${prop.title}</h2>
          <p class="text-body-18" style="color:var(--sand-100);max-width:44rem;">No unobstructed property photograph was published on this post (${prop.code}). All posted terms are reproduced verbatim below, and you can inspect the original Instagram post directly.</p>
        </div>
      `;

      const showSlider = prop.soldInPlots && prop.areaSqft && (prop.ratePerSqftINR || prop.rateRangeINR);
      const minSqft = prop.minPlotSqft || Math.min(3000, prop.areaSqft);
      const maxSliderSqft = prop.maxEstimateSqft || Math.max(prop.areaSqft, minSqft + 3000);
      const stepSqft = maxSliderSqft >= 40000 ? 1000 : 100;

      const subParcelsHTML = (prop.subParcels && prop.subParcels.length) ? `
        <div style="background:var(--sand-100);padding:1.5rem;">
          <h3 style="margin:0 0 0.75rem;font-family:var(--font-serif);font-size:1.5rem;font-weight:400;">All Parcels Shown in This Reel</h3>
          <div style="display:grid;gap:0.65rem;font-size:0.9375rem;">
            ${prop.subParcels.map((sp) => `
              <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:0.5rem;padding-bottom:0.5rem;border-bottom:1px solid var(--border-hairline);">
                <strong>${sp.label}</strong>
                <span>${sp.areaSqft.toLocaleString('en-IN')} sq ft · ₹${sp.ratePerSqftINR}/sq ft (<strong>${formatINR(sp.totalPriceINR)}</strong>)</span>
              </div>
            `).join('')}
          </div>
        </div>
      ` : '';

      mount.innerHTML = `
        <section class="property-hero-head padding-global">
          <div class="container-large">
            <div style="display:flex;flex-wrap:wrap;gap:0.5rem;align-items:center;margin-bottom:0.75rem;">
              <a href="properties.html" class="pv-chip-btn">← All properties</a>
              <span class="pv-badge">${prop.locality}</span>
              ${prop.urgent ? '<span class="pv-badge pv-badge--urgent">Urgent (Kyrkieh)</span>' : ''}
              ${prop.negotiable ? '<span class="pv-badge">Negotiable</span>' : ''}
              ${prop.soldInPlots ? '<span class="pv-badge pv-badge--dark">Sold in plots</span>' : ''}
            </div>
            <div class="property-hero-bar">
              <div>
                <p style="margin:0 0 0.4rem;color:var(--ink-muted);">${prop.locationRaw}</p>
                <h1 class="heading-subpage-h1">${prop.title}</h1>
              </div>
              <div style="text-align:right;">
                <div style="font-size:0.8125rem;color:var(--ink-muted);">Listed price</div>
                <div class="heading-lead-48" style="font-size:clamp(1.75rem,3vw,2.75rem);">${prop.priceDisplay}</div>
                ${dualHelper ? `<div style="font-size:0.875rem;color:var(--ink-muted);">${dualHelper}</div>` : ''}
              </div>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:0.75rem;margin-top:1.25rem;align-items:center;">
              ${window.PV_UI.button040HTML('WhatsApp about this property', window.PV_UI.propertyWhatsAppUrl(prop), 'is--yellow', 'id="pv-prop-wa-btn" target="_blank" rel="noopener noreferrer" data-no-transition')}
              ${window.PV_UI.button040HTML('Book a site visit', `contact.html?props=${encodeURIComponent(prop.id)}#book-visit`, 'is--dark')}
              <button type="button" class="pv-chip-btn" data-shortlist-toggle="${prop.id}" aria-pressed="${saved ? 'true' : 'false'}">${saved ? 'Saved in shortlist' : 'Save to shortlist'}</button>
              <button type="button" class="pv-chip-btn" id="pv-copy-link-btn">Copy link</button>
            </div>
          </div>
        </section>

        <section class="padding-global">
          <div class="container-large">
            ${sliderHTML}
          </div>
        </section>

        <section class="padding-global">
          <div class="container-large property-detail-grid">
            <div style="display:flex;flex-direction:column;gap:1.5rem;">
              <div>
                <h2 class="heading-lead-48" style="font-size:2.25rem;margin-bottom:0.75rem;">Property Overview</h2>
                <p class="text-body-18">${prop.englishNotes}</p>
              </div>
              ${subParcelsHTML}
              ${prop.khasiNotes ? `
                <div style="background:var(--sand-100);padding:1.25rem;border-left:3px solid var(--green-950);">
                  <div style="font-size:0.75rem;text-transform:uppercase;letter-spacing:0.06em;color:var(--ink-muted);margin-bottom:0.35rem;">Original Khasi Poster Text</div>
                  <p style="margin:0;font-size:1rem;">“${prop.khasiNotes}”</p>
                </div>
              ` : ''}
              ${showSlider ? `
                <div class="plot-slider-box" id="pv-cost-slider-box">
                  <div style="display:flex;justify-content:space-between;align-items:baseline;gap:1rem;">
                    <h3 style="margin:0;font-family:var(--font-serif);font-size:1.75rem;font-weight:400;">Plot Size &amp; Cost Estimator</h3>
                    <span style="font-size:0.8125rem;color:var(--ink-muted);">${prop.maxEstimateSqft ? '3,000+ sq ft illustrative estimate' : 'Sold in smaller plots'}</span>
                  </div>
                  <label for="pv-plot-sqft-range" style="font-size:0.9375rem;">
                    Selected plot size: <strong id="pv-slider-sqft-val">${minSqft.toLocaleString('en-IN')} sq ft</strong>
                    <span style="color:var(--ink-muted);">(min ${minSqft.toLocaleString('en-IN')} — max ${maxSliderSqft.toLocaleString('en-IN')} sq ft)</span>
                  </label>
                  <input id="pv-plot-sqft-range" type="range" min="${minSqft}" max="${maxSliderSqft}" step="${stepSqft}" value="${minSqft}">
                  <div style="display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:0.75rem;padding-top:0.5rem;border-top:1px solid var(--border-hairline);">
                    <span style="font-size:0.875rem;color:var(--ink-muted);" id="pv-slider-formula"></span>
                    <strong class="heading-lead-48" style="font-size:1.75rem;" id="pv-slider-total"></strong>
                  </div>
                </div>
              ` : ''}
            </div>

            <aside style="display:flex;flex-direction:column;gap:1.25rem;">
              <div style="background:var(--sand-100);padding:1.75rem;display:flex;flex-direction:column;gap:1rem;">
                <h3 style="margin:0;font-family:var(--font-serif);font-size:1.65rem;font-weight:400;">Verified Facts</h3>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:1rem;font-size:0.9375rem;">
                  <div><div class="property-card__spec-label">Area</div><div class="property-card__spec-val">${prop.areaDisplay}</div></div>
                  <div><div class="property-card__spec-label">Rate / Price</div><div class="property-card__spec-val">${prop.priceDisplay}</div></div>
                  <div><div class="property-card__spec-label">Landmark</div><div class="property-card__spec-val">${prop.landmark || prop.locationRaw}</div></div>
                  <div><div class="property-card__spec-label">Posted Date</div><div class="property-card__spec-val">${prop.date}</div></div>
                </div>
                <div style="padding-top:0.75rem;border-top:1px solid var(--border-hairline);font-size:0.875rem;color:var(--ink-muted);">
                  ${viewsStr}
                </div>
                <div style="display:flex;flex-direction:column;gap:0.65rem;padding-top:0.5rem;">
                  <a class="pv-chip-btn" style="text-align:center;" href="tel:+916009507116" data-no-transition>Call +91 60095 07116</a>
                  <a class="pv-chip-btn" style="text-align:center;" href="${prop.instagramUrl}" target="_blank" rel="noopener noreferrer" data-no-transition>Watch the reel / post on Instagram ↗</a>
                  <a class="pv-chip-btn" style="text-align:center;" href="${window.PV_UI.mapsSearchUrl(prop)}" target="_blank" rel="noopener noreferrer" data-no-transition>See the locality on a map ↗</a>
                </div>
              </div>
              <div style="background:var(--sand-300);padding:1.25rem;font-size:0.84375rem;">
                <strong>Meghalaya Land Transfer Advisory:</strong> ${window.PV_DATA.agency.meghalayaNote}
              </div>
            </aside>
          </div>
        </section>
      `;

      const copyBtn = document.getElementById('pv-copy-link-btn');
      if (copyBtn) {
        copyBtn.addEventListener('click', async () => {
          try {
            await navigator.clipboard.writeText(window.location.href);
            copyBtn.textContent = 'Link copied';
          } catch {
            copyBtn.textContent = 'Copy URL from bar';
          }
          setTimeout(() => { copyBtn.textContent = 'Copy link'; }, 2000);
        });
      }

      const sliderRoot = document.getElementById('pv-prop-slider');
      if (sliderRoot) initSlideshow(sliderRoot);

      // Wire Plot Cost Calculator Slider + sync selected sq ft into WhatsApp link
      const rangeInput = document.getElementById('pv-plot-sqft-range');
      if (rangeInput) {
        const sqftVal = document.getElementById('pv-slider-sqft-val');
        const formulaEl = document.getElementById('pv-slider-formula');
        const totalEl = document.getElementById('pv-slider-total');
        const waBtn = document.getElementById('pv-prop-wa-btn');
        const updateCalc = () => {
          const sq = Number(rangeInput.value);
          sqftVal.textContent = `${sq.toLocaleString('en-IN')} sq ft`;
          let estText = '';
          if (prop.rateRangeINR) {
            const [rMin, rMax] = prop.rateRangeINR;
            formulaEl.textContent = `${sq.toLocaleString('en-IN')} sq ft × ₹${rMin}–₹${rMax} / sq ft`;
            estText = `${formatINR(sq * rMin)} – ${formatINR(sq * rMax)}`;
          } else {
            const r = prop.ratePerSqftINR;
            formulaEl.textContent = `${sq.toLocaleString('en-IN')} sq ft × ₹${r.toLocaleString('en-IN')} / sq ft`;
            estText = formatINR(sq * r);
          }
          totalEl.textContent = estText;
          if (waBtn) {
            const msg = `Hi Plot Vista Shillong, I am interested in "${prop.title}" (${prop.locationRaw}) — roughly ${sq.toLocaleString('en-IN')} sq ft (estimated ~${estText}). Could you confirm plot availability and site visit timings?`;
            waBtn.href = `${window.PV_DATA.agency.whatsappBase}?text=${encodeURIComponent(msg)}`;
          }
        };
        rangeInput.addEventListener('input', updateCalc);
        updateCalc();
      }
    }

    // Related listings
    const relatedEl = document.getElementById('pv-related-grid');
    if (relatedEl) {
      const related = all.filter((p) => p.id !== prop.id)
        .sort((a, b) => (a.locality === prop.locality ? -1 : 1) - (b.locality === prop.locality ? -1 : 1))
        .slice(0, 2);
      relatedEl.innerHTML = related.map((p, i) => window.PV_UI.renderPropertyCard(p, { index: i })).join('');
    }

    window.PV_UI.syncShortlistUI();
  }

  document.addEventListener('DOMContentLoaded', () => {
    window.PV_MOTION.initAll(initSingleProperty);
  });
})();
