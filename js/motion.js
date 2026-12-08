/* Plot Vista Shillong — Motion & Smooth Scroll Engine
 * Implements Mejuma's exact timings & curves using self-hosted GSAP + Lenis.
 * Safeguards:
 *  - NEVER uses ScrollTrigger `once: true` (uses `toggleActions: 'play none none none'`)
 *  - Immediately reveals elements above/in viewport on reload & Back (`pageshow`)
 *  - Reveals use `opacity` + `transform` only (no `visibility: hidden`)
 *  - Page transition skips in-page panels, modals, #, tel:, mailto:, external URLs
 *  - Native touch scroll on phones (`ScrollTrigger.config({ ignoreMobileResize: true })`)
 *  - Hard 2800ms loader failsafe timeout
 */
window.PV_MOTION = (() => {
  let lenis = null;
  let rafAttached = false;
  const cleanups = [];

  function registerPlugins() {
    if (!window.gsap) return;
    const plugins = [
      window.ScrollTrigger,
      window.CustomEase,
      window.Observer,
      window.SplitText,
      window.Flip
    ].filter(Boolean);
    gsap.registerPlugin(...plugins);
    if (window.ScrollTrigger) {
      ScrollTrigger.config({ ignoreMobileResize: true });
    }
    if (window.CustomEase) {
      CustomEase.create('navEase', '0.65, 0.05, 0, 1');
      CustomEase.create('slideshow-wipe', '0.6, 0.08, 0.02, 0.99');
    }
  }

  /* ─── Fit-width monumental typography (CLS-safe proportional scaling) ─── */
  function initFitWidth() {
    const els = document.querySelectorAll('[data-fit-width]');
    if (!els.length) return;
    const fitAll = () => {
      els.forEach((el) => {
        const parent = el.parentElement;
        if (!parent) return;
        const avail = parent.clientWidth;
        if (avail <= 0) return;
        const curFont = parseFloat(getComputedStyle(el).fontSize) || 100;
        const curW = Math.max(20, el.getBoundingClientRect().width || el.scrollWidth || avail);
        const factor = el.dataset.fitFactor ? parseFloat(el.dataset.fitFactor) : 0.96;
        const maxCap = el.classList.contains('footer-wordmark') ? 260 : 440;
        const nextSize = Math.min(maxCap, Math.max(32, Math.floor((avail / curW) * curFont * factor)));
        if (Math.abs(nextSize - curFont) >= 4) {
          el.style.fontSize = nextSize + 'px';
        }
      });
    };
    fitAll();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        fitAll();
        if (window.ScrollTrigger) ScrollTrigger.refresh();
      });
    }
    let timer;
    const onResize = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        fitAll();
        if (window.ScrollTrigger) ScrollTrigger.refresh();
      }, 150);
    };
    window.addEventListener('resize', onResize, { passive: true });
    cleanups.push(() => window.removeEventListener('resize', onResize));
    return fitAll;
  }

  /* ─── Lenis Smooth Scroll (Desktop fine pointer only; native touch on phones) ─── */
  function initSmoothScroll() {
    const isTouch = window.matchMedia('(pointer: coarse)').matches;
    if (window.PV_STORE.isMotionOff() || isTouch || !window.Lenis) {
      if (lenis) {
        lenis.destroy();
        lenis = null;
      }
      return;
    }
    lenis = new Lenis({
      lerp: 0.1,
      smoothWheel: true,
      syncTouch: false,
      wheelMultiplier: 1
    });
    if (window.ScrollTrigger) {
      lenis.on('scroll', ScrollTrigger.update);
    }
    if (window.gsap && !rafAttached) {
      rafAttached = true;
      gsap.ticker.add((time) => {
        if (lenis) lenis.raf(time * 1000);
      });
      gsap.ticker.lagSmoothing(0);
    }
  }

  /* ─── Ensure Loader & Curtain exist if missing from static HTML ─── */
  function ensureLoaderAndCurtain() {
    if (!document.getElementById('pv-loader')) {
      const skip = document.documentElement.classList.contains('pv-skip-loader') ||
                   sessionStorage.getItem('pv_loaded') === '1' ||
                   window.PV_STORE.isMotionOff();
      document.body.insertAdjacentHTML('afterbegin', `
        <div id="pv-loader" class="page-loader ${skip ? 'is-hidden' : ''}" aria-hidden="true">
          <div class="page-loader__center">
            <svg class="page-loader__mark" viewBox="0 0 80 80" fill="none">
              <path class="parcel-path" d="M16 56 L26 20 L62 26 L56 62 Z" stroke="#f1f1f1" stroke-width="1.6"/>
              <path class="parcel-diag" d="M26 20 L56 62 M16 56 L62 26" stroke="#82886e" stroke-width="1" stroke-dasharray="4 4"/>
              <circle class="parcel-peg" cx="16" cy="56" r="3.5" fill="#ffca4f"/>
              <circle class="parcel-peg" cx="26" cy="20" r="3.5" fill="#ffca4f"/>
              <circle class="parcel-peg" cx="62" cy="26" r="3.5" fill="#ffca4f"/>
              <circle class="parcel-peg" cx="56" cy="62" r="3.5" fill="#ffca4f"/>
            </svg>
            <div class="page-loader__wordmark">plot vista</div>
            <div class="page-loader__sub">Shillong · Land &amp; Property</div>
            <div class="page-loader__track"><div class="page-loader__bar"></div></div>
          </div>
        </div>
        <div id="pv-transition" class="p-transition" aria-hidden="true">plot vista shillong</div>
      `);
    } else if (!document.getElementById('pv-transition')) {
      document.body.insertAdjacentHTML('afterbegin', `<div id="pv-transition" class="p-transition" aria-hidden="true">plot vista shillong</div>`);
    }
  }

  /* ─── Branded Page Loader (SVG survey plot stroke draw + CSS 30% creep + 2800ms timeout) ─── */
  function runLoader(onExitStart, onComplete) {
    const loader = document.getElementById('pv-loader');
    const skip = document.documentElement.classList.contains('pv-skip-loader') ||
                 sessionStorage.getItem('pv_loaded') === '1' ||
                 window.PV_STORE.isMotionOff();
    if (!loader || skip || loader.classList.contains('is-hidden') || !window.gsap) {
      if (loader) {
        loader.classList.add('is-hidden');
        loader.style.pointerEvents = 'none';
      }
      document.documentElement.classList.add('pv-skip-loader');
      sessionStorage.setItem('pv_loaded', '1');
      if (onExitStart) onExitStart();
      if (onComplete) onComplete();
      return;
    }

    // CSS failsafe (css/mobile.css) lifts the loader at 2.8s if scripts are slow.
    // Arrived in time: cancel it and run the full sequence. Arrived late: the page
    // is already showing, so close quietly instead of replaying the hero intro.
    const failsafe = loader.getAnimations ? loader.getAnimations().find((a) => a.animationName === 'pvLoaderFailsafe') : null;
    if (failsafe && failsafe.currentTime !== null && failsafe.currentTime >= 2700) {
      sessionStorage.setItem('pv_loaded', '1');
      loader.style.pointerEvents = 'none';
      document.documentElement.classList.add('pv-skip-loader');
      loader.classList.add('is-hidden');
      if (onComplete) onComplete();
      return;
    }
    if (failsafe) failsafe.cancel();

    let finished = false;
    let tl = null;
    const finish = () => {
      if (finished) return;
      finished = true;
      clearTimeout(hardTimeout);
      if (tl) tl.kill();
      sessionStorage.setItem('pv_loaded', '1');
      loader.style.pointerEvents = 'none';
      if (onExitStart) onExitStart();
      gsap.to(loader, {
        yPercent: -100,
        duration: 0.65,
        ease: 'navEase',
        onComplete: () => {
          document.documentElement.classList.add('pv-skip-loader');
          loader.classList.add('is-hidden');
          if (onComplete) onComplete();
        }
      });
    };

    // Hard 2800ms failsafe timeout guarantees page always opens
    const hardTimeout = setTimeout(finish, 2800);

    const bar = loader.querySelector('.page-loader__bar');
    const paths = loader.querySelectorAll('.parcel-path');
    const diags = loader.querySelectorAll('.parcel-diag');
    const pegs = loader.querySelectorAll('.parcel-peg');
    const wordmark = loader.querySelector('.page-loader__wordmark');

    tl = gsap.timeline({ onComplete: finish });

    if (paths.length) {
      tl.to(paths, { strokeDashoffset: 0, duration: 0.7, ease: 'power2.out' });
    }
    if (diags.length) {
      tl.to(diags, { opacity: 0.9, duration: 0.35, ease: 'power1.out' }, '-=0.25');
    }
    if (pegs.length) {
      tl.fromTo(pegs, { scale: 0, transformOrigin: 'center' }, { scale: 1, duration: 0.35, stagger: 0.05, ease: 'back.out(2)' }, '-=0.3');
    }
    if (wordmark) {
      tl.fromTo(wordmark, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.4, ease: 'navEase' }, '-=0.3');
    }
    if (bar) {
      tl.to(bar, { width: '100%', duration: 0.5, ease: 'power2.out' }, '-=0.35');
    }
  }

  /* ─── Page Transition Curtain (Barba-style #38352c wipe in + wipe out on arrival) ─── */
  function initPageTransitions() {
    const curtain = document.getElementById('pv-transition');
    if (!curtain || !window.gsap) return;
    let isTransitioning = false;

    if (sessionStorage.getItem('pv_transitioning') === '1' && !window.PV_STORE.isMotionOff()) {
      sessionStorage.removeItem('pv_transitioning');
      gsap.fromTo(curtain, { yPercent: 0 }, { yPercent: 105, duration: 0.5, ease: 'navEase', clearProps: 'transform' });
    } else {
      sessionStorage.removeItem('pv_transitioning');
      gsap.set(curtain, { yPercent: -105 });
    }

    // Reset curtain & menu cleanly on bfcache Back navigation
    window.addEventListener('pageshow', () => {
      isTransitioning = false;
      gsap.set(curtain, { yPercent: -105 });
      window.dispatchEvent(new CustomEvent('pv:force-close-menu'));
      revealVisibleImmediately();
      if (window.ScrollTrigger) ScrollTrigger.refresh();
    });

    document.addEventListener('click', (e) => {
      if (isTransitioning || window.PV_STORE.isMotionOff()) return;
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      const a = e.target.closest('a[href]');
      if (!a) return;
      if (
        a.hasAttribute('data-panel-trigger') ||
        a.hasAttribute('data-modal-trigger') ||
        a.hasAttribute('data-no-transition') ||
        a.hasAttribute('download') ||
        a.getAttribute('target') === '_blank'
      ) return;

      const rawHref = a.getAttribute('href') || '';
      if (!rawHref || rawHref.startsWith('#') || rawHref.startsWith('mailto:') || rawHref.startsWith('tel:') || rawHref.includes('wa.me')) return;

      let dest;
      try {
        dest = new URL(rawHref, window.location.href);
      } catch {
        return;
      }
      if (dest.origin !== window.location.origin) return;
      if (dest.pathname === window.location.pathname && dest.search === window.location.search) return;

      e.preventDefault();
      isTransitioning = true;
      sessionStorage.setItem('pv_transitioning', '1');
      gsap.fromTo(curtain, { yPercent: -105 }, {
        yPercent: 0,
        duration: 0.42,
        ease: 'navEase',
        onComplete: () => {
          window.location.href = dest.href;
        }
      });
    });
  }

  /* ─── Reveal-on-Scroll (NEVER once:true; catch-up for refresh/Back partway down) ─── */
  function revealVisibleImmediately() {
    const els = document.querySelectorAll('[data-reveal]');
    const vh = window.innerHeight || 900;
    els.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < vh * 0.96) {
        if (window.gsap) {
          gsap.set(el, { opacity: 1, y: 0, clearProps: 'transform' });
        } else {
          el.style.opacity = '1';
          el.style.transform = 'none';
        }
      }
    });
    document.querySelectorAll('.line').forEach((ln) => {
      if (ln.getBoundingClientRect().top < vh * 0.98) {
        ln.classList.add('in-view');
      }
    });
  }

  function playHeroAndStats() {
    if (window.PV_STORE.isMotionOff() || !window.gsap) return;
    const heroH1 = document.querySelector('.hero-section h1');
    if (heroH1) {
      gsap.fromTo(heroH1, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.85, ease: 'navEase', clearProps: 'transform' });
    }
    document.querySelectorAll('.hero-section [data-stagger-text]').forEach((el) => {
      if (window.SplitText) {
        try {
          const split = SplitText.create(el, { type: 'words' });
          gsap.fromTo(split.words,
            { opacity: 0, y: 20 },
            { opacity: 1, y: 0, duration: 0.75, stagger: 0.045, ease: 'navEase' }
          );
        } catch {
          gsap.fromTo(el, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.55 });
        }
      } else {
        gsap.fromTo(el, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.55, ease: 'navEase' });
      }
    });

    document.querySelectorAll('.hero-section [data-count-to]').forEach((el) => {
      const target = parseInt(el.dataset.countTo, 10);
      if (isNaN(target)) return;
      const suffix = el.dataset.countSuffix || '';
      const obj = { val: 0 };
      gsap.to(obj, {
        val: target,
        duration: 1.05,
        ease: 'power2.out',
        onUpdate: () => {
          el.textContent = Math.round(obj.val).toLocaleString('en-IN') + suffix;
        }
      });
    });
  }

  function initScrollReveals() {
    if (window.PV_STORE.isMotionOff() || !window.gsap || !window.ScrollTrigger) {
      document.querySelectorAll('[data-reveal]').forEach((el) => {
        el.style.opacity = '1';
        el.style.transform = 'none';
      });
      document.querySelectorAll('.line').forEach((ln) => ln.classList.add('in-view'));
      return;
    }

    const isCoarse = window.matchMedia('(pointer: coarse)').matches;

    // Non-hero SplitText reveals
    document.querySelectorAll('[data-stagger-text]').forEach((el) => {
      if (el.closest('.hero-section')) return;
      if (window.SplitText) {
        try {
          const split = SplitText.create(el, { type: 'words' });
          gsap.fromTo(split.words,
            { opacity: 0, y: 24 },
            {
              opacity: 1,
              y: 0,
              duration: 0.8,
              stagger: 0.055,
              ease: 'navEase',
              scrollTrigger: {
                trigger: el,
                start: 'top 92%',
                toggleActions: 'play none none none'
              }
            }
          );
        } catch {
          gsap.to(el, { opacity: 1, y: 0, duration: 0.6 });
        }
      }
    });

    // General reveals — NEVER once:true
    document.querySelectorAll('[data-reveal]').forEach((el, idx) => {
      gsap.fromTo(el,
        { opacity: 0, y: 26 },
        {
          opacity: 1,
          y: 0,
          duration: 0.78,
          delay: (idx % 3) * 0.04,
          ease: 'navEase',
          scrollTrigger: {
            trigger: el,
            start: 'top 92%',
            toggleActions: 'play none none none'
          }
        }
      );
    });

    // Hairline width reveals
    document.querySelectorAll('.line').forEach((ln) => {
      ScrollTrigger.create({
        trigger: ln,
        start: 'top 94%',
        toggleActions: 'play none none none',
        onEnter: () => ln.classList.add('in-view')
      });
    });

    // Parallax on every device. On touch the distance is trimmed a little so the
    // layer never outruns native momentum scrolling; transforms only, no repaint.
    {
      document.querySelectorAll('[data-parallax-y]').forEach((el) => {
        const dist = parseFloat(el.dataset.parallaxY || '40') * (isCoarse ? 0.75 : 1);
        el.style.willChange = 'transform';
        const inHero = Boolean(el.closest('.hero-section'));
        if (inHero) {
          gsap.fromTo(el, { y: 0 }, {
            y: dist,
            ease: 'none',
            scrollTrigger: {
              trigger: el.parentElement || el,
              start: 'top top',
              end: 'bottom top',
              scrub: true
            }
          });
        } else {
          gsap.fromTo(el, { y: -dist / 2 }, {
            y: dist / 2,
            ease: 'none',
            scrollTrigger: {
              trigger: el.parentElement || el,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true
            }
          });
        }
      });
    }

    // Non-hero odometer counters
    document.querySelectorAll('[data-count-to]').forEach((el) => {
      if (el.closest('.hero-section')) return;
      const target = parseInt(el.dataset.countTo, 10);
      if (isNaN(target)) return;
      const suffix = el.dataset.countSuffix || '';
      const obj = { val: 0 };
      ScrollTrigger.create({
        trigger: el,
        start: 'top 94%',
        toggleActions: 'play none none none',
        onEnter: () => {
          gsap.to(obj, {
            val: target,
            duration: 1.15,
            ease: 'power2.out',
            onUpdate: () => {
              el.textContent = Math.round(obj.val).toLocaleString('en-IN') + suffix;
            }
          });
        }
      });
    });

    // Immediate catch-up for mid-page refresh or Back
    revealVisibleImmediately();
  }

  /* ─── Scroll-Direction Marquee (Mejuma Sec 2 & 6 — working -1/+1 reversal + velocity scrub) ─── */
  function initMarquees() {
    if (window.PV_STORE.isMotionOff() || !window.gsap) return;
    document.querySelectorAll('[data-marquee]').forEach((wrap) => {
      const track = wrap.querySelector('.marquee-track');
      if (!track) return;
      let dir = 1;
      const tween = gsap.to(track, {
        xPercent: -50,
        repeat: -1,
        duration: 24,
        ease: 'none'
      });
      tween.totalTime(240);
      if (window.ScrollTrigger) {
        const st = ScrollTrigger.create({
          trigger: wrap,
          start: '0% 100%',
          end: '100% 0%',
          onToggle: (self) => (self.isActive ? tween.play() : tween.pause()),
          onUpdate: (self) => {
            const nextDir = self.direction === 1 ? 1 : -1;
            const boost = Math.min(2.2, 1 + Math.abs(self.getVelocity()) / 1200);
            if (nextDir !== dir || boost > 1.08) {
              dir = nextDir;
              gsap.to(tween, { timeScale: dir * boost, duration: 0.25, overwrite: 'auto' });
            }
          }
        });
        if (!st.isActive) tween.pause();
      }
    });
  }

  /* ─── Preview Follower (Stacked Image Layers — GSAP owns centering & mouse tracking) ─── */
  function initPreviewFollower() {
    const follower = document.getElementById('pv-preview-follower');
    const items = document.querySelectorAll('[data-follower-item]');
    if (!follower || !items.length || window.PV_STORE.isMotionOff() || !window.gsap) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    gsap.set(follower, { xPercent: -50, yPercent: -50 });
    const stack = follower.querySelector('.preview-follower__visual-stack');
    const labelEl = follower.querySelector('.preview-follower__label');
    const xTo = gsap.quickTo(follower, 'x', { duration: 0.35, ease: 'power3' });
    const yTo = gsap.quickTo(follower, 'y', { duration: 0.35, ease: 'power3' });
    let zCounter = 1;

    const onMove = (e) => {
      xTo(e.clientX);
      yTo(e.clientY);
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    cleanups.push(() => window.removeEventListener('mousemove', onMove));

    items.forEach((item) => {
      item.addEventListener('mouseenter', () => {
        const src = item.dataset.followerImg;
        const lbl = item.dataset.followerLabel || 'Explore step';
        if (labelEl) labelEl.textContent = lbl;
        if (!src || !stack) return;
        zCounter += 1;
        const img = document.createElement('img');
        img.src = src;
        img.alt = '';
        img.style.zIndex = String(zCounter);
        img.style.opacity = '0';
        img.style.transform = 'scale(1.06)';
        stack.appendChild(img);
        gsap.to(img, {
          opacity: 1,
          scale: 1,
          duration: 0.35,
          ease: 'power2.out',
          onComplete: () => {
            while (stack.children.length > 2) {
              stack.removeChild(stack.firstElementChild);
            }
          }
        });
      });
    });
  }

  /* ─── Desktop Custom Cursor Label + Delegated Magnetic .button-040 ─── */
  function initDesktopMicroInteractions() {
    if (window.PV_STORE.isMotionOff() || !window.gsap) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    let cursor = document.getElementById('pv-cursor');
    if (!cursor) {
      cursor = document.createElement('div');
      cursor.id = 'pv-cursor';
      cursor.className = 'pv-cursor';
      cursor.setAttribute('aria-hidden', 'true');
      cursor.innerHTML = `<span class="pv-cursor__pill"></span>`;
      document.body.appendChild(cursor);
    }
    const pillEl = cursor.querySelector('.pv-cursor__pill');
    gsap.set(cursor, { xPercent: -50, yPercent: -140 });

    const cx = gsap.quickTo(cursor, 'x', { duration: 0.2, ease: 'power3' });
    const cy = gsap.quickTo(cursor, 'y', { duration: 0.2, ease: 'power3' });
    let activeMagBtn = null;

    const onMove = (e) => {
      cx(e.clientX);
      cy(e.clientY);
      const target = e.target.closest('[data-cursor-label]');
      if (target && pillEl) {
        pillEl.textContent = target.dataset.cursorLabel;
        cursor.classList.add('is-visible');
      } else {
        cursor.classList.remove('is-visible');
      }

      const btn = e.target.closest('.button-040');
      if (activeMagBtn && activeMagBtn !== btn) {
        gsap.to(activeMagBtn, { x: 0, y: 0, duration: 0.45, ease: 'navEase', overwrite: 'auto' });
        activeMagBtn = null;
      }
      if (btn) {
        activeMagBtn = btn;
        const r = btn.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) * 0.14;
        const dy = (e.clientY - (r.top + r.height / 2)) * 0.18;
        gsap.to(btn, { x: dx, y: dy, duration: 0.3, ease: 'power2.out', overwrite: 'auto' });
      }
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    cleanups.push(() => window.removeEventListener('mousemove', onMove));
  }

  /* ─── Animated GSAP Flip Reflow Helper (for Properties filters) ─── */
  function animateFlip(container, updateDomFn) {
    if (window.PV_STORE.isMotionOff() || !window.Flip || !window.gsap) {
      updateDomFn();
      return;
    }
    const items = container.querySelectorAll('[data-flip-id]');
    if (!items.length) {
      updateDomFn();
      return;
    }
    const state = Flip.getState(items);
    updateDomFn();
    const nextItems = container.querySelectorAll('[data-flip-id]');
    if (!nextItems.length) return;
    Flip.from(state, {
      targets: nextItems,
      duration: 0.48,
      ease: 'navEase',
      stagger: 0.02,
      absolute: false,
      onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.96 }, { opacity: 1, scale: 1, duration: 0.38, ease: 'power2.out' }),
      onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.96, duration: 0.25 }),
      onComplete: () => {
        if (window.ScrollTrigger) ScrollTrigger.refresh();
      }
    });
  }

  function initAll(pageInitFn) {
    const off = window.PV_STORE.isMotionOff();
    const isCoarse = window.matchMedia('(pointer: coarse)').matches;
    document.documentElement.classList.toggle('motion-off', off);
    document.querySelectorAll('video[data-ambient-video]').forEach((v) => {
      if (off || isCoarse) {
        // Phones and motion-off never download the clip: the still image sits beneath it.
        v.pause();
        v.removeAttribute('src');
        v.querySelectorAll('source').forEach((s) => s.remove());
      } else {
        v.querySelectorAll('source[data-src]').forEach((s) => {
          s.src = s.dataset.src;
          s.removeAttribute('data-src');
        });
        v.load();
        v.play().catch(() => {});
        if ('IntersectionObserver' in window) {
          const io = new IntersectionObserver((entries) => {
            entries.forEach((en) => {
              if (en.isIntersecting) v.play().catch(() => {});
              else v.pause();
            });
          }, { threshold: 0.05 });
          io.observe(v);
        }
      }
    });
    registerPlugins();
    ensureLoaderAndCurtain();
    if (pageInitFn) pageInitFn();
    initPageTransitions();
    initFitWidth();
    initScrollReveals();
    initMarquees();
    initPreviewFollower();
    initDesktopMicroInteractions();
    if (window.ScrollTrigger) ScrollTrigger.refresh();
    runLoader(
      () => {
        playHeroAndStats();
      },
      () => {
        initSmoothScroll();
      }
    );
  }

  return {
    initAll,
    initFitWidth,
    initScrollReveals,
    animateFlip,
    revealVisibleImmediately,
    getLenis: () => lenis
  };
})();
