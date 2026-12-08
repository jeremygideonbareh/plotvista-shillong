/* Plot Vista Shillong — Shared UI Chrome, Shortlist/Compare Drawer, Quick View Panel, Footer & Motion Toggle */
window.PV_UI = (() => {
  const ARROW_SVG = `<svg class="button-040__icon" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const ARROW_DUP_SVG = `<svg class="button-040__icon is-duplicate" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

  function button040HTML(label, href, variant = 'is--outline-dark', extraAttrs = '') {
    const tag = href ? 'a' : 'button';
    const hrefAttr = href ? `href="${href}"` : 'type="button"';
    return `
      <${tag} ${hrefAttr} class="button-040 ${variant}" ${extraAttrs}>
        <span class="button-040__text-wrap"><span class="button-040__text-inner">${label}</span></span>
        <span class="button-040__icon-wrap">${ARROW_SVG}${ARROW_DUP_SVG}</span>
      </${tag}>
    `;
  }

  function propertyWhatsAppUrl(prop) {
    const text = `Hi Plot Vista Shillong, I am interested in "${prop.title}" (${prop.locationRaw}, ${prop.areaDisplay}, ${prop.priceDisplay}). Could you please share full details and site visit availability?`;
    return `${window.PV_DATA.agency.whatsappBase}?text=${encodeURIComponent(text)}`;
  }

  function sellWhatsAppUrl() {
    const text = `Hi Plot Vista Shillong, I would like to list my property/land for sale or rent in Shillong. Please let me know what details and photos you need.`;
    return `${window.PV_DATA.agency.whatsappBase}?text=${encodeURIComponent(text)}`;
  }

  function mapsSearchUrl(prop) {
    const q = `${prop.locality || prop.locationRaw} Shillong Meghalaya`;
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
  }

  function formatDualRateHelper(prop) {
    if (prop.ratePerSqftINR && prop.areaSqft && !prop.priceDisplay.toLowerCase().includes('lakh') && !prop.priceDisplay.toLowerCase().includes('cr') && prop.totalPriceINR) {
      const totalLakh = prop.totalPriceINR >= 10000000
        ? `₹${(prop.totalPriceINR / 10000000).toFixed(2)} Cr`
        : `₹${(prop.totalPriceINR / 100000).toFixed(2)} lakh`;
      return `Total ~${totalLakh}`;
    }
    if (!prop.ratePerSqftINR && prop.totalPriceINR && prop.areaSqft) {
      return `~₹${Math.round(prop.totalPriceINR / prop.areaSqft).toLocaleString('en-IN')}/sq ft`;
    }
    return '';
  }

  function formatStatusBadge(status) {
    if (status === 'sold') return `<span class="pv-badge pv-badge--sold">Sold</span>`;
    if (status === 'reserved') return `<span class="pv-badge pv-badge--dark">Reserved</span>`;
    return '';
  }

  function renderPropertyCard(prop, { horizontal = false, index = 0 } = {}) {
    const saved = window.PV_STORE.isShortlisted(prop.id);
    const hasImg = prop.images && prop.images.length > 0;
    const firstImg = hasImg ? prop.images[0] : null;
    const dualHelper = formatDualRateHelper(prop);
    const viewsLabel = prop.views !== null && prop.views !== undefined
      ? `${Number(prop.views).toLocaleString('en-IN')} views on Instagram (read on ${prop.viewsDate || '8 Dec 2026'})`
      : `Photo listing (${prop.viewsDate || 'read on 8 Dec 2026'})`;

    return `
      <article class="property-card ${horizontal ? 'is-horizontal' : ''}" data-flip-id="${prop.id}" data-prop-id="${prop.id}" data-cursor-label="View">
        <div class="property-card__media">
          <div class="property-card__badges">
            ${formatStatusBadge(prop.status)}
            <span class="pv-badge">${prop.listingMode === 'rent' ? 'For rent' : prop.type.charAt(0).toUpperCase() + prop.type.slice(1)}</span>
            ${prop.urgent ? '<span class="pv-badge pv-badge--urgent">Urgent (Kyrkieh)</span>' : ''}
            ${prop.negotiable ? '<span class="pv-badge">Negotiable</span>' : ''}
            ${prop.soldInPlots ? '<span class="pv-badge pv-badge--dark">Sold in plots</span>' : ''}
          </div>
          <button type="button" class="pv-heart-btn" data-shortlist-toggle="${prop.id}" aria-pressed="${saved ? 'true' : 'false'}" aria-label="Save ${prop.title} to shortlist">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="${saved ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
          </button>
          <a href="property.html?id=${encodeURIComponent(prop.slug)}" aria-label="Open ${prop.title}">
            ${hasImg
              ? `<img src="${firstImg.w480}" srcset="${firstImg.w480} 480w, ${firstImg.w960} 960w" sizes="(max-width: 991px) 100vw, 50vw" alt="${prop.title} in ${prop.locationRaw}" loading="${index < 2 ? 'eager' : 'lazy'}" decoding="async" width="960" height="640">`
              : `<div class="property-card__no-photo">
                  <span class="eyebrow" style="color:var(--sand-300)">No unobstructed photo</span>
                  <div>
                    <p class="heading-lead-48" style="font-size:1.75rem;margin-bottom:0.5rem;">${prop.title}</p>
                    <p style="font-size:0.875rem;color:var(--sand-300);margin:0;">${prop.locationRaw} · Text notice published on @plotvista_shillong</p>
                  </div>
                </div>`
            }
          </a>
        </div>
        <div class="property-card__body">
          <div>
            <div class="property-card__head">
              <div>
                <h3 class="property-card__title"><a href="property.html?id=${encodeURIComponent(prop.slug)}">${prop.title}</a></h3>
                <p style="margin:0.35rem 0 0;font-size:0.875rem;color:var(--ink-muted);">${prop.locationRaw}</p>
              </div>
            </div>
            <p class="text-body-18" style="font-size:0.9375rem;margin:0.9rem 0 1rem;color:rgba(56,53,44,0.88);">${prop.englishNotes}</p>
            <div class="property-card__specs">
              <div>
                <div class="property-card__spec-label">Price</div>
                <div class="property-card__spec-val">${prop.priceDisplay}${dualHelper ? `<span style="display:block;font-size:0.75rem;font-weight:400;color:var(--ink-muted);">${dualHelper}</span>` : ''}</div>
              </div>
              <div>
                <div class="property-card__spec-label">Area</div>
                <div class="property-card__spec-val">${prop.areaDisplay}</div>
              </div>
              <div>
                <div class="property-card__spec-label">Locality</div>
                <div class="property-card__spec-val">${prop.locality}</div>
              </div>
            </div>
          </div>
          <div class="property-card__foot">
            <span class="property-card__views">${viewsLabel}</span>
            <div class="property-card__actions">
              <button type="button" class="pv-chip-btn" data-panel-trigger="${prop.id}">Quick view</button>
              <a class="pv-chip-btn" href="property.html?id=${encodeURIComponent(prop.slug)}">Details</a>
            </div>
          </div>
        </div>
      </article>
    `;
  }

  /* ─── Render Shared Header, Fullscreen Menu, Footer, Loader, Curtain & Drawers ─── */
  function injectChrome({ overHero = false, active = '' } = {}) {
    // 1. Ensure transition curtain exists (loader is managed by motion.js)
    if (!document.getElementById('pv-transition')) {
      document.body.insertAdjacentHTML('afterbegin', `<div id="pv-transition" class="p-transition" aria-hidden="true">plot vista shillong</div>`);
    }

    // 2. Nav & Fullscreen Menu (.nav + .nav-base)
    const navMount = document.getElementById('pv-nav-mount');
    if (navMount) {
      const shortlistCount = window.PV_STORE.getShortlist().length;
      navMount.innerHTML = `
        <header class="nav ${overHero ? 'is-over-hero' : ''}" id="pv-header">
          <a href="index.html" class="nav__brand" aria-label="Plot Vista Shillong Home">
            <span class="nav__brand-name">plot vista</span>
            <span class="nav__brand-sub">shillong</span>
          </a>
          <div class="nav__right">
            <nav class="nav__quick-links" aria-label="Primary quick links">
              <a class="nav__mini-link" href="properties.html" ${active === 'properties' ? 'aria-current="page"' : ''}>Properties</a>
              <a class="nav__mini-link" href="solutions.html" ${active === 'solutions' ? 'aria-current="page"' : ''}>Services</a>
              <a class="nav__mini-link" href="contact.html" ${active === 'contact' ? 'aria-current="page"' : ''}>Book Visit</a>
              <a class="nav__mini-link" href="desk.html" ${active === 'desk' ? 'aria-current="page"' : ''}>Owner’s Desk</a>
            </nav>
            <div class="nav__island">
              <button type="button" class="nav__shortlist-pill" data-panel-trigger="shortlist-compare" aria-label="Open saved shortlist">
                <span class="nav__shortlist-label">Saved</span>
                <span class="nav__shortlist-count" id="pv-nav-shortlist-count">${shortlistCount}</span>
              </button>
              <button type="button" class="button-040 ${overHero ? 'is--light' : 'is--dark'}" id="pv-menu-toggle" aria-expanded="false" aria-controls="pv-nav-base">
                <span class="button-040__text-wrap"><span class="button-040__text-inner" id="pv-menu-label">Menu</span></span>
                <span class="button-040__icon-wrap">
                  <svg class="button-040__icon" id="pv-menu-icon-main" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><circle cx="8" cy="8" r="2.2"/></svg>
                  <svg class="button-040__icon is-duplicate" id="pv-menu-icon-dup" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><circle cx="8" cy="8" r="2.2"/></svg>
                </span>
              </button>
            </div>
          </div>
        </header>

        <div class="nav-base" id="pv-nav-base" aria-hidden="true" inert>
          <div class="nav-base__grid">
            <nav class="nav-links__wrapper" aria-label="Full site navigation">
              <a class="nav-link" href="properties.html"><span class="nav-link__num">01</span><span>All Properties</span></a>
              <a class="nav-link" href="solutions.html"><span class="nav-link__num">02</span><span>Buying &amp; Selling</span></a>
              <a class="nav-link" href="process.html"><span class="nav-link__num">03</span><span>Our Process</span></a>
              <a class="nav-link" href="shillong.html"><span class="nav-link__num">04</span><span>Shillong Localities</span></a>
              <a class="nav-link" href="about.html"><span class="nav-link__num">05</span><span>About Us</span></a>
              <a class="nav-link" href="contact.html"><span class="nav-link__num">06</span><span>Contact &amp; Visits</span></a>
              <a class="nav-link" href="desk.html"><span class="nav-link__num">07</span><span>Owner’s Desk</span></a>
            </nav>
            <div class="nav-base__meta">
              <div>
                <div class="nav-base__label">Phone &amp; WhatsApp</div>
                <div class="nav-base__value"><a href="tel:+916009507116">+91 60095 07116</a></div>
              </div>
              <div>
                <div class="nav-base__label">Instagram</div>
                <div class="nav-base__value"><a href="${window.PV_DATA.agency.instagramUrl}" target="_blank" rel="noopener noreferrer">@plotvista_shillong</a></div>
              </div>
              <div>
                <div class="nav-base__label">Direct Actions</div>
                <div style="display:flex;flex-wrap:wrap;gap:0.5rem;margin-top:0.5rem;">
                  ${button040HTML('Request to sell property', null, 'is--yellow', 'data-panel-trigger="sell-property"')}
                </div>
              </div>
            </div>
          </div>
          <div class="nav-base__bottom">
            <span>Shillong &amp; New Shillong, Meghalaya</span>
            <span>Demo build — listings sourced from @plotvista_shillong (read 8 Dec 2026)</span>
          </div>
        </div>
      `;

      const header = document.getElementById('pv-header');
      const toggleBtn = document.getElementById('pv-menu-toggle');
      const menuBase = document.getElementById('pv-nav-base');
      const menuLabel = document.getElementById('pv-menu-label');
      const menuIconMain = document.getElementById('pv-menu-icon-main');
      const menuIconDup = document.getElementById('pv-menu-icon-dup');
      let lastMenuTrigger = null;

      const setMenuIcon = (open) => {
        const dotMarkup = '<circle cx="8" cy="8" r="2.2"/>';
        const closeMarkup = '<path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>';
        [menuIconMain, menuIconDup].forEach((ic) => {
          if (!ic) return;
          ic.setAttribute('fill', open ? 'none' : 'currentColor');
          ic.innerHTML = open ? closeMarkup : dotMarkup;
        });
      };

      const setMenuOpen = (open, restoreFocus = true) => {
        header.classList.toggle('is-menu-open', open);
        menuBase.classList.toggle('is-open', open);
        menuBase.setAttribute('aria-hidden', open ? 'false' : 'true');
        menuBase.inert = !open;
        toggleBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
        if (menuLabel) menuLabel.textContent = open ? 'Close' : 'Menu';
        setMenuIcon(open);
        if (open) {
          lastMenuTrigger = document.activeElement;
          toggleBtn.classList.remove('is--light');
          toggleBtn.classList.add('is--dark');
          menuBase.querySelector('.nav-link')?.focus();
        } else {
          if (overHero && window.scrollY < 100) {
            toggleBtn.classList.remove('is--dark');
            toggleBtn.classList.add('is--light');
          }
          if (restoreFocus && lastMenuTrigger) {
            toggleBtn.focus();
          }
        }
      };

      toggleBtn.addEventListener('click', () => {
        setMenuOpen(!menuBase.classList.contains('is-open'));
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && menuBase.classList.contains('is-open')) {
          setMenuOpen(false, true);
        }
        if (e.key === 'Tab' && menuBase.classList.contains('is-open')) {
          const focusables = [toggleBtn, ...menuBase.querySelectorAll('a[href], button:not([disabled])')];
          if (!focusables.length) return;
          const first = focusables[0];
          const last = focusables[focusables.length - 1];
          if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
          } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
      });
      window.addEventListener('pv:force-close-menu', () => setMenuOpen(false, false));

      let lastScrolled = null;
      const onScroll = () => {
        const scrolled = window.scrollY > 100;
        if (scrolled === lastScrolled && !menuBase.classList.contains('is-open')) return;
        lastScrolled = scrolled;
        header.classList.toggle('is-scrolled', scrolled);
        if (!menuBase.classList.contains('is-open')) {
          if (scrolled || !overHero) {
            toggleBtn.classList.remove('is--light');
            toggleBtn.classList.add('is--dark');
          } else {
            toggleBtn.classList.remove('is--dark');
            toggleBtn.classList.add('is--light');
          }
        }
      };
      onScroll();
      window.addEventListener('scroll', onScroll, { passive: true });
    }

    // 3. Footer
    const footerMount = document.getElementById('pv-footer-mount');
    if (footerMount) {
      const motionOff = window.PV_STORE.isMotionOff();
      footerMount.innerHTML = `
        <footer class="site-footer padding-global">
          <div class="container-large">
          <div class="line"></div>
          <div class="footer-col">
            <div>
              <div class="footer-story-card">
                <img src="assets/editorial/about-landscape-768.webp" alt="Illustrative 2D landscape of pine hills in Shillong" width="768" height="480" loading="lazy" decoding="async">
                <div class="footer-story-card__cta">
                  ${button040HTML('Book a site visit', 'contact.html#book-visit', 'is--yellow')}
                </div>
              </div>
              <p style="font-size:0.75rem;color:var(--ink-muted);margin:0.5rem 0 0;">Illustrative Shillong landscape artwork</p>
            </div>
            <div>
              <div class="footer-heading">Explore</div>
              <div class="footer-links">
                <a class="footer-link" href="properties.html">All Properties</a>
                <a class="footer-link" href="solutions.html">Buying &amp; Selling</a>
                <a class="footer-link" href="process.html">Our Process</a>
                <a class="footer-link" href="shillong.html">Shillong</a>
                <a class="footer-link" href="about.html">About</a>
                <a class="footer-link" href="contact.html">Contact</a>
                <a class="footer-link" href="desk.html">Owner’s Desk</a>
              </div>
            </div>
            <div>
              <div class="footer-heading">Call or WhatsApp</div>
              <div class="footer-links" style="margin-bottom:1.75rem;">
                <a class="footer-link is-huge" href="tel:+916009507116">+91 60095 07116</a>
              </div>
              <div class="footer-heading">List Your Property</div>
              <div class="footer-links">
                <button type="button" class="footer-link is-huge" style="text-align:left;" data-panel-trigger="sell-property">Request to sell your property</button>
              </div>
            </div>
            <div>
              <div class="footer-heading">Instagram</div>
              <div class="footer-links">
                <a class="footer-link" href="${window.PV_DATA.agency.instagramUrl}" target="_blank" rel="noopener noreferrer" data-no-transition>@plotvista_shillong (1,052 followers, read 8 Dec 2026)</a>
              </div>
              <div class="footer-heading" style="margin-top:1.75rem;">Motion Control</div>
              <button type="button" class="footer-motion-btn" id="pv-motion-toggle" aria-pressed="${motionOff ? 'true' : 'false'}">
                ${motionOff ? 'Turn animation on' : 'Turn animation off'}
              </button>
            </div>
          </div>

          <div class="footer-wordmark-wrap">
            <div class="footer-wordmark" data-fit-width data-fit-factor="0.97">plot vista shillong</div>
          </div>

          <div class="footer-end">
            <div class="footer-end__group">
              <span>Shillong, 2026</span>
              <a href="privacy.html">Privacy &amp; Demo Notice</a>
              <a href="legal.html">Legal &amp; Land Law Note</a>
            </div>
            <div class="footer-end__group">
              <span>Photos: Plot Vista Shillong</span>
              <span>·</span>
              <span>Hero &amp; landscape backdrops are 2D illustrative artworks (not listed properties)</span>
            </div>
          </div>
          <div class="footer-legal-notes">
            <span><strong>Meghalaya Land Transfer Note:</strong> ${window.PV_DATA.agency.meghalayaNote}</span>
          </div>
          </div>
        </footer>
      `;

      const motionBtn = document.getElementById('pv-motion-toggle');
      if (motionBtn) {
        motionBtn.addEventListener('click', () => {
          const next = !window.PV_STORE.isMotionOff();
          window.PV_STORE.setMotionOff(next);
          motionBtn.textContent = next ? 'Turn animation on' : 'Turn animation off';
          motionBtn.setAttribute('aria-pressed', next ? 'true' : 'false');
          window.location.reload();
        });
      }
    }

    // 4. Shortlist floating bar, Compare/Quick-View Drawer, and Bottom-Right Notice Card
    if (!document.getElementById('pv-shortlist-bar')) {
      document.body.insertAdjacentHTML('beforeend', `
        <div class="pv-shortlist-bar is-hidden" id="pv-shortlist-bar" role="region" aria-label="Saved properties bar">
          <span id="pv-shortlist-bar-text">0 saved</span>
          <button type="button" class="pv-notice-btn" style="flex:0 0 auto;padding:0.42rem 0.9rem;" data-panel-trigger="shortlist-compare">Compare saved</button>
        </div>

        <div class="pv-drawer-backdrop" id="pv-drawer-backdrop" aria-hidden="true">
          <div class="pv-drawer" role="dialog" aria-modal="true" aria-labelledby="pv-drawer-title">
            <div class="pv-drawer__head">
              <h2 id="pv-drawer-title" class="heading-lead-48" style="font-size:2rem;">Shortlist Compare</h2>
              <button type="button" class="pv-chip-btn" id="pv-drawer-close" aria-label="Close panel">Close</button>
            </div>
            <div id="pv-drawer-body"></div>
          </div>
        </div>

        <aside class="pv-notice-banner ${localStorage.getItem(window.PV_STORE.KEYS.noticeDismissed) === '1' ? 'is-hidden' : ''}" id="pv-notice-banner" aria-label="Demo and land law notice">
          <div class="pv-notice-banner__head">
            <span>Demo Site &amp; Meghalaya Note</span>
            <button type="button" class="pv-chip-btn" style="color:var(--sand-50);border-color:rgba(241,241,241,0.3);padding:0.2rem 0.6rem;" id="pv-notice-close">Dismiss</button>
          </div>
          <p style="margin:0;">Listings and Instagram view counts (read 8 Dec 2026) come from <strong>@plotvista_shillong</strong>. Forms and Owner’s Desk save to this browser only. Ask about Meghalaya land-purchase eligibility before paying an advance.</p>
          <div class="pv-notice-banner__actions">
            <a href="legal.html" class="pv-notice-btn pv-notice-btn--ghost">Land Law Guide</a>
            <button type="button" class="pv-notice-btn" id="pv-notice-ok">Understood</button>
          </div>
        </aside>
      `);

      const dismissNotice = () => {
        localStorage.setItem(window.PV_STORE.KEYS.noticeDismissed, '1');
        document.getElementById('pv-notice-banner')?.classList.add('is-hidden');
      };
      document.getElementById('pv-notice-close')?.addEventListener('click', dismissNotice);
      document.getElementById('pv-notice-ok')?.addEventListener('click', dismissNotice);
    }

    syncShortlistUI();
    bindGlobalHandlers();
  }

  function syncShortlistUI() {
    const ids = window.PV_STORE.getShortlist();
    const navBadge = document.getElementById('pv-nav-shortlist-count');
    if (navBadge) navBadge.textContent = String(ids.length);

    const bar = document.getElementById('pv-shortlist-bar');
    const barTxt = document.getElementById('pv-shortlist-bar-text');
    if (bar && barTxt) {
      bar.classList.toggle('is-hidden', ids.length === 0);
      barTxt.textContent = `${ids.length} ${ids.length === 1 ? 'property' : 'properties'} saved`;
    }

    document.querySelectorAll('[data-shortlist-toggle]').forEach((btn) => {
      const id = btn.dataset.shortlistToggle;
      const saved = ids.includes(id);
      btn.setAttribute('aria-pressed', saved ? 'true' : 'false');
      const svg = btn.querySelector('svg');
      if (svg) svg.setAttribute('fill', saved ? 'currentColor' : 'none');
    });
  }

  function setBackgroundInert(inertVal) {
    ['header#pv-header', 'main', 'footer.site-footer', '#pv-notice-banner', '#pv-shortlist-bar'].forEach((sel) => {
      const node = document.querySelector(sel);
      if (node) node.inert = inertVal;
    });
  }

  let lastTriggerEl = null;
  function openDrawer(modeOrPropId, triggerEl = null) {
    const backdrop = document.getElementById('pv-drawer-backdrop');
    const title = document.getElementById('pv-drawer-title');
    const body = document.getElementById('pv-drawer-body');
    if (!backdrop || !body) return;

    lastTriggerEl = triggerEl || document.activeElement;

    if (modeOrPropId === 'sell-property') {
      title.textContent = 'Request to Sell Your Property';
      body.innerHTML = `
        <p class="text-body-18">Looking to sell or rent out land, a residential plot, a house, or a shop in Shillong? Submit your property summary below — it saves to this demo’s Owner’s Desk and builds your ready WhatsApp message for <strong>6009507116</strong>.</p>
        <form id="pv-sell-drawer-form" style="display:flex;flex-direction:column;gap:1rem;" novalidate>
          <div class="visit-row-2">
            <div class="pv-field">
              <label for="pv-sell-name">Your full name</label>
              <input id="pv-sell-name" class="pv-input" required placeholder="Owner or representative name">
              <div class="pv-error-msg" id="pv-sell-name-err" role="alert"></div>
            </div>
            <div class="pv-field">
              <label for="pv-sell-phone">10-digit Indian mobile</label>
              <input id="pv-sell-phone" type="tel" inputmode="numeric" maxlength="20" class="pv-input" required placeholder="e.g. 9863012345">
              <div class="pv-error-msg" id="pv-sell-phone-err" role="alert"></div>
            </div>
          </div>
          <div class="visit-row-2">
            <div class="pv-field">
              <label for="pv-sell-locality">Locality / Area in Shillong</label>
              <input id="pv-sell-locality" class="pv-input" required placeholder="e.g. Mawkasiang near Lariti">
              <div class="pv-error-msg" id="pv-sell-loc-err" role="alert"></div>
            </div>
            <div class="pv-field">
              <label for="pv-sell-type">Property type</label>
              <select id="pv-sell-type" class="pv-select">
                <option value="plot">Land / Residential Plot</option>
                <option value="house">House / Residential Building</option>
                <option value="shop">Commercial Shop / Space</option>
              </select>
            </div>
          </div>
          <div class="visit-row-2">
            <div class="pv-field">
              <label for="pv-sell-area">Approximate area (sq ft / acres)</label>
              <input id="pv-sell-area" class="pv-input" placeholder="e.g. 4,500 sq ft">
            </div>
            <div class="pv-field">
              <label for="pv-sell-price">Expected price or rate</label>
              <input id="pv-sell-price" class="pv-input" placeholder="e.g. ₹1,800 / sq ft or ₹55 lakh">
            </div>
          </div>
          <div class="pv-field">
            <label for="pv-sell-notes">Land &amp; road details (optional)</label>
            <textarea id="pv-sell-notes" rows="2" class="pv-textarea" placeholder="Road access width, Ri Kynti/patta note, whether negotiable or sold in plots"></textarea>
          </div>
          <button type="submit" class="button-040 is--yellow" style="align-self:flex-start;">
            <span class="button-040__text-wrap"><span class="button-040__text-inner">Submit request &amp; prepare WhatsApp</span></span>
            <span class="button-040__icon-wrap">${ARROW_SVG}${ARROW_DUP_SVG}</span>
          </button>
        </form>
        <div id="pv-sell-result" style="display:none;"></div>
      `;

      const form = document.getElementById('pv-sell-drawer-form');
      const nameIn = document.getElementById('pv-sell-name');
      const phoneIn = document.getElementById('pv-sell-phone');
      const locIn = document.getElementById('pv-sell-locality');
      nameIn?.addEventListener('input', () => { if (nameIn.value.trim().length >= 2) { nameIn.removeAttribute('aria-invalid'); document.getElementById('pv-sell-name-err').textContent = ''; } });
      phoneIn?.addEventListener('input', () => { if (window.PV_STORE.isValidIndianMobile(phoneIn.value)) { phoneIn.removeAttribute('aria-invalid'); document.getElementById('pv-sell-phone-err').textContent = ''; } });
      locIn?.addEventListener('input', () => { if (locIn.value.trim().length >= 2) { locIn.removeAttribute('aria-invalid'); document.getElementById('pv-sell-loc-err').textContent = ''; } });

      form?.addEventListener('submit', (e) => {
        e.preventDefault();
        let ok = true;
        if ((nameIn.value || '').trim().length < 2) {
          nameIn.setAttribute('aria-invalid', 'true');
          document.getElementById('pv-sell-name-err').textContent = 'Enter your name (at least 2 characters).';
          ok = false;
        }
        if (!window.PV_STORE.isValidIndianMobile(phoneIn.value)) {
          phoneIn.setAttribute('aria-invalid', 'true');
          document.getElementById('pv-sell-phone-err').textContent = 'Enter a valid 10-digit Indian mobile starting with 6–9.';
          ok = false;
        }
        if ((locIn.value || '').trim().length < 2) {
          locIn.setAttribute('aria-invalid', 'true');
          document.getElementById('pv-sell-loc-err').textContent = 'Enter the locality or landmark in Shillong.';
          ok = false;
        }
        if (!ok) return;

        const areaTxt = document.getElementById('pv-sell-area').value.trim();
        const sqftMatch = areaTxt.replace(/,/g, '').match(/(\d+(?:\.\d+)?)/);
        const areaSqft = sqftMatch && !areaTxt.toLowerCase().includes('acre') ? Number(sqftMatch[1]) : null;
        const priceTxt = document.getElementById('pv-sell-price').value.trim();
        const typeVal = document.getElementById('pv-sell-type').value;
        const notesTxt = document.getElementById('pv-sell-notes').value.trim();

        window.PV_STORE.addSellerRequest({
          name: nameIn.value.trim(),
          phone: phoneIn.value,
          locality: locIn.value.trim(),
          type: typeVal,
          areaDisplay: areaTxt,
          areaSqft,
          priceDisplay: priceTxt,
          notes: notesTxt
        });

        const waMsg = [
          'Hi Plot Vista Shillong, I would like to list my property for sale/rent:',
          `• Owner/Contact: ${nameIn.value.trim()} (${window.PV_STORE.normalizePhone(phoneIn.value)})`,
          `• Locality: ${locIn.value.trim()}`,
          `• Type: ${typeVal}`,
          areaTxt ? `• Area: ${areaTxt}` : '',
          priceTxt ? `• Expected Price: ${priceTxt}` : '',
          notesTxt ? `• Notes: ${notesTxt}` : ''
        ].filter(Boolean).join('\n');
        const waHref = `${window.PV_DATA.agency.whatsappBase}?text=${encodeURIComponent(waMsg)}`;
        const res = document.getElementById('pv-sell-result');
        if (res) {
          res.style.display = 'block';
          res.innerHTML = `
            <div style="background:var(--sand-100);padding:1.25rem;border-left:3px solid var(--green-950);">
              <strong style="display:block;margin-bottom:0.4rem;">Seller Request Saved to Demo Owner’s Desk</strong>
              <p style="margin:0 0 0.75rem;font-size:0.875rem;">Send this structured summary on WhatsApp to 6009507116 so Plot Vista Shillong can inspect and film a reel.</p>
              <div style="display:flex;flex-wrap:wrap;gap:0.5rem;">
                ${button040HTML('Open WhatsApp 6009507116', waHref, 'is--yellow', 'target="_blank" rel="noopener noreferrer" data-no-transition')}
                <a class="pv-chip-btn" href="desk.html">View on Owner’s Desk</a>
              </div>
            </div>
          `;
        }
      });
    } else if (modeOrPropId === 'shortlist-compare') {
      const ids = window.PV_STORE.getShortlist();
      const props = ids.map((id) => window.PV_STORE.getPropertyById(id)).filter(Boolean);
      title.textContent = `Shortlist Compare (${props.length})`;
      if (!props.length) {
        body.innerHTML = `<p class="text-body-18">You haven’t saved any properties yet. Tap the heart icon on any plot, house, or shop to compare them side by side.</p>${button040HTML('Browse all properties', 'properties.html', 'is--dark')}`;
      } else {
        const cols = props.map((p) => {
          const img = p.images?.[0];
          const viewsTxt = p.views !== null && p.views !== undefined ? `${p.views.toLocaleString('en-IN')} views (read on 8 Dec 2026)` : `Photo post (${p.viewsDate || 'read on 8 Dec 2026'})`;
          return `
            <div class="pv-compare-col">
              ${img ? `<img src="${img.w480}" alt="${p.title}" loading="lazy" decoding="async">` : `<div style="padding:1rem;background:var(--green-950);color:var(--sand-50);">No unobstructed photo</div>`}
              <h3 style="margin:0;font-size:1.05rem;">${p.title}</h3>
              <div><strong>Locality:</strong> ${p.locationRaw}</div>
              <div><strong>Price:</strong> ${p.priceDisplay}</div>
              <div><strong>Area:</strong> ${p.areaDisplay}</div>
              <div><strong>Flags:</strong> ${[p.urgent && 'Urgent', p.negotiable && 'Negotiable', p.soldInPlots && 'Sold in plots'].filter(Boolean).join(', ') || 'Standard'}</div>
              <div><strong>Instagram:</strong> ${viewsTxt}</div>
              <div style="display:flex;flex-wrap:wrap;gap:0.4rem;margin-top:auto;padding-top:0.5rem;">
                <a class="pv-chip-btn" href="property.html?id=${encodeURIComponent(p.slug)}">Open</a>
                <a class="pv-chip-btn" href="${propertyWhatsAppUrl(p)}" target="_blank" rel="noopener noreferrer" data-no-transition>WhatsApp</a>
                <button type="button" class="pv-chip-btn" data-shortlist-toggle="${p.id}">Remove</button>
              </div>
            </div>
          `;
        }).join('');
        body.innerHTML = `
          <div class="pv-compare-grid">${cols}</div>
          <div style="display:flex;flex-wrap:wrap;gap:0.75rem;margin-top:1.5rem;">
            ${button040HTML('Book visit for saved properties', `contact.html?props=${encodeURIComponent(props.map((p) => p.id).join(','))}#book-visit`, 'is--yellow')}
          </div>
        `;
      }
    } else {
      const prop = window.PV_STORE.getPropertyById(modeOrPropId);
      if (!prop) return;
      title.textContent = prop.title;
      const img = prop.images?.[0];
      const saved = window.PV_STORE.isShortlisted(prop.id);
      const viewsTxt = prop.views !== null && prop.views !== undefined
        ? `${prop.views.toLocaleString('en-IN')} views on Instagram (read on ${prop.viewsDate || '8 Dec 2026'})`
        : `Photo post on @plotvista_shillong (${prop.viewsDate || 'read on 8 Dec 2026'})`;
      body.innerHTML = `
        ${img ? `<img src="${img.w960}" alt="${prop.title}" style="width:100%;aspect-ratio:3/2;object-fit:cover;" decoding="async">` : ''}
        <div style="display:flex;flex-wrap:wrap;gap:0.45rem;">
          ${formatStatusBadge(prop.status)}
          <span class="pv-badge">${prop.locality}</span>
          ${prop.urgent ? '<span class="pv-badge pv-badge--urgent">Urgent (Kyrkieh)</span>' : ''}
          ${prop.negotiable ? '<span class="pv-badge">Negotiable</span>' : ''}
          ${prop.soldInPlots ? '<span class="pv-badge pv-badge--dark">Sold in plots</span>' : ''}
        </div>
        <div class="property-card__specs" style="background:var(--sand-100);padding:1rem;">
          <div><div class="property-card__spec-label">Price</div><div class="property-card__spec-val">${prop.priceDisplay}</div></div>
          <div><div class="property-card__spec-label">Area</div><div class="property-card__spec-val">${prop.areaDisplay}</div></div>
          <div><div class="property-card__spec-label">Location</div><div class="property-card__spec-val">${prop.locationRaw}</div></div>
        </div>
        <p class="text-body-18">${prop.englishNotes}</p>
        ${prop.khasiNotes ? `<p style="font-size:0.875rem;color:var(--ink-muted);margin:0;"><strong>Poster note (Khasi):</strong> ${prop.khasiNotes}</p>` : ''}
        <p style="font-size:0.84375rem;color:var(--ink-muted);margin:0;">${viewsTxt}</p>
        <div style="display:flex;flex-wrap:wrap;gap:0.65rem;">
          ${button040HTML('Full page & calculator', `property.html?id=${encodeURIComponent(prop.slug)}`, 'is--dark')}
          ${button040HTML('WhatsApp', propertyWhatsAppUrl(prop), 'is--yellow', 'target="_blank" rel="noopener noreferrer" data-no-transition')}
          <a class="pv-chip-btn" href="tel:+916009507116" data-no-transition>Call 6009507116</a>
          <a class="pv-chip-btn" href="${prop.instagramUrl}" target="_blank" rel="noopener noreferrer" data-no-transition>Watch the reel</a>
          <a class="pv-chip-btn" href="${mapsSearchUrl(prop)}" target="_blank" rel="noopener noreferrer" data-no-transition>See locality on map</a>
          <button type="button" class="pv-chip-btn" data-shortlist-toggle="${prop.id}">${saved ? 'Saved in shortlist' : 'Save to shortlist'}</button>
        </div>
      `;
    }

    backdrop.classList.add('is-open');
    backdrop.setAttribute('aria-hidden', 'false');
    setBackgroundInert(true);
    document.getElementById('pv-drawer-close')?.focus();
  }

  function openCustomDrawer(titleText, renderFn, triggerEl = null) {
    const backdrop = document.getElementById('pv-drawer-backdrop');
    const title = document.getElementById('pv-drawer-title');
    const body = document.getElementById('pv-drawer-body');
    if (!backdrop || !body) return;
    lastTriggerEl = triggerEl || document.activeElement;
    if (title) title.textContent = titleText || '';
    if (renderFn) renderFn(body);
    backdrop.classList.add('is-open');
    backdrop.setAttribute('aria-hidden', 'false');
    setBackgroundInert(true);
    document.getElementById('pv-drawer-close')?.focus();
  }

  function closeDrawer() {
    const backdrop = document.getElementById('pv-drawer-backdrop');
    if (!backdrop) return;
    backdrop.classList.remove('is-open');
    backdrop.setAttribute('aria-hidden', 'true');
    setBackgroundInert(false);
    if (lastTriggerEl && typeof lastTriggerEl.focus === 'function') {
      lastTriggerEl.focus();
    }
  }

  let globalBound = false;
  function bindGlobalHandlers() {
    if (globalBound) return;
    globalBound = true;

    document.addEventListener('click', (e) => {
      const heartBtn = e.target.closest('[data-shortlist-toggle]');
      if (heartBtn) {
        e.preventDefault();
        const id = heartBtn.dataset.shortlistToggle;
        window.PV_STORE.toggleShortlist(id);
        syncShortlistUI();
        if (document.getElementById('pv-drawer-backdrop')?.classList.contains('is-open') &&
            document.getElementById('pv-drawer-title')?.textContent?.startsWith('Shortlist')) {
          openDrawer('shortlist-compare');
        }
        return;
      }

      const panelBtn = e.target.closest('[data-panel-trigger]');
      if (panelBtn) {
        e.preventDefault();
        openDrawer(panelBtn.dataset.panelTrigger);
        return;
      }

      if (e.target.id === 'pv-drawer-close' || e.target.id === 'pv-drawer-backdrop') {
        closeDrawer();
      }
    });

    document.addEventListener('keydown', (e) => {
      const backdrop = document.getElementById('pv-drawer-backdrop');
      if (!backdrop?.classList.contains('is-open')) return;
      if (e.key === 'Escape') {
        closeDrawer();
      } else if (e.key === 'Tab') {
        const focusables = [...backdrop.querySelectorAll('a[href], button:not([disabled]), input, select, textarea')];
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });

    window.addEventListener('pv:shortlist-changed', syncShortlistUI);
  }

  return {
    button040HTML,
    propertyWhatsAppUrl,
    sellWhatsAppUrl,
    mapsSearchUrl,
    formatDualRateHelper,
    renderPropertyCard,
    injectChrome,
    openDrawer,
    openCustomDrawer,
    closeDrawer,
    setBackgroundInert,
    syncShortlistUI
  };
})();
