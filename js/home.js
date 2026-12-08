/* Plot Vista Shillong — Home Page Logic */
(() => {
  function initHome() {
    window.PV_UI.injectChrome({ overHero: true, active: 'home' });

    const all = window.PV_STORE.getAllProperties();
    const totalViews = all.reduce((sum, p) => sum + (typeof p.views === 'number' ? p.views : 0), 0);

    const countPropsEl = document.getElementById('pv-stat-listings');
    const countViewsEl = document.getElementById('pv-stat-views');
    const countFollowersEl = document.getElementById('pv-stat-followers');
    if (countPropsEl) {
      countPropsEl.dataset.countTo = String(all.length);
      countPropsEl.textContent = String(all.length);
    }
    if (countViewsEl) {
      countViewsEl.dataset.countTo = String(totalViews);
      countViewsEl.textContent = totalViews.toLocaleString('en-IN');
    }
    if (countFollowersEl) {
      countFollowersEl.dataset.countTo = String(window.PV_DATA.agency.followers);
      countFollowersEl.textContent = window.PV_DATA.agency.followers.toLocaleString('en-IN');
    }

    // Hero & Banner CTAs via .button-040
    const heroCtaMount = document.getElementById('pv-hero-cta');
    if (heroCtaMount) {
      heroCtaMount.innerHTML = `
        ${window.PV_UI.button040HTML('Explore all properties', 'properties.html?sort=most_watched', 'is--light')}
        ${window.PV_UI.button040HTML('Request to sell your property', null, 'is--yellow', 'data-panel-trigger="sell-property"')}
      `;
    }
    const introCtaMount = document.getElementById('pv-intro-cta');
    if (introCtaMount) {
      introCtaMount.innerHTML = `
        ${window.PV_UI.button040HTML('How it works', 'process.html', 'is--outline-dark')}
        ${window.PV_UI.button040HTML('Request to sell your property', null, 'is--yellow', 'data-panel-trigger="sell-property"')}
      `;
    }
    const selectedCtaMount = document.getElementById('pv-selected-cta');
    if (selectedCtaMount) {
      selectedCtaMount.innerHTML = window.PV_UI.button040HTML(`View all ${all.length} properties`, 'properties.html?sort=most_watched', 'is--dark');
    }
    const sellBannerCta = document.getElementById('pv-sell-banner-cta');
    if (sellBannerCta) {
      sellBannerCta.innerHTML = window.PV_UI.button040HTML('Request to sell property', null, 'is--outline-dark', 'data-panel-trigger="sell-property"');
    }
    const processCtaMount = document.getElementById('pv-process-cta');
    if (processCtaMount) {
      processCtaMount.innerHTML = window.PV_UI.button040HTML('Explore buying guide', 'solutions.html', 'is--outline-dark');
    }
    const aboutCtaMount = document.getElementById('pv-about-cta');
    if (aboutCtaMount) {
      aboutCtaMount.innerHTML = window.PV_UI.button040HTML('About Plot Vista', 'about.html', 'is--outline-dark');
    }

    // Selected 4 properties: prioritize Desk-added/featured, else highest-view reels
    const selectedGrid = document.getElementById('pv-selected-grid');
    if (selectedGrid) {
      const addedIds = new Set(JSON.parse(localStorage.getItem(window.PV_STORE.KEYS.added) || '[]').map((x) => x.id));
      const ranked = [...all].sort((a, b) => {
        const aTop = addedIds.has(a.id) ? 2 : (a.featured ? 1 : 0);
        const bTop = addedIds.has(b.id) ? 2 : (b.featured ? 1 : 0);
        if (bTop !== aTop) return bTop - aTop;
        return (b.views || 0) - (a.views || 0);
      }).slice(0, 4);

      selectedGrid.innerHTML = ranked
        .map((prop, i) => window.PV_UI.renderPropertyCard(prop, { horizontal: false, index: i }))
        .join('');
    }

    // Shillong Corridors Swiper (4-up desktop matching Mejuma Swiper config)
    const swiperWrapper = document.getElementById('pv-corridor-slides');
    if (swiperWrapper) {
      swiperWrapper.innerHTML = window.PV_DATA.corridors.map((c) => `
        <div class="swiper-slide" data-cursor-label="Explore">
          <a href="properties.html?locality=${encodeURIComponent(c.slug)}" style="display:block;height:100%;">
            <div class="corridor-card__img">
              <img src="${c.image}" alt="${c.name}" width="480" height="320" loading="lazy" decoding="async">
            </div>
            <div class="corridor-card__body">
              <span class="eyebrow" style="font-size:0.75rem;">${c.tag}</span>
              <h3 class="heading-card-32" style="font-size:1.5rem;">${c.name}</h3>
              <p style="margin:0.35rem 0 0;font-size:0.875rem;color:rgba(56,53,44,0.82);">${c.summary}</p>
            </div>
          </a>
        </div>
      `).join('');

      if (window.Swiper) {
        const motionOff = window.PV_STORE.isMotionOff();
        const corridorSwiper = new Swiper('.corridor-swiper', {
          slidesPerView: 1.15,
          spaceBetween: 16,
          grabCursor: true,
          loop: !motionOff,
          speed: motionOff ? 0 : 800,
          autoplay: motionOff ? false : {
            delay: 2200,
            disableOnInteraction: false,
            pauseOnMouseEnter: true
          },
          breakpoints: {
            640: { slidesPerView: 2.2, spaceBetween: 20 },
            992: { slidesPerView: 4, spaceBetween: 24 }
          }
        });
        // Autoplay only while the carousel is on screen (saves frames and battery on phones)
        if (!motionOff && corridorSwiper.autoplay && 'IntersectionObserver' in window) {
          corridorSwiper.autoplay.stop();
          new IntersectionObserver((entries) => {
            entries.forEach((en) => {
              if (en.isIntersecting) corridorSwiper.autoplay.start();
              else corridorSwiper.autoplay.stop();
            });
          }, { threshold: 0.1 }).observe(corridorSwiper.el);
        }
      }
    }

    window.PV_UI.syncShortlistUI();
  }

  document.addEventListener('DOMContentLoaded', () => {
    window.PV_MOTION.initAll(initHome);
  });
})();
