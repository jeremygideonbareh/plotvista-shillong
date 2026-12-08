/* Plot Vista Shillong — All Properties Directory: Autocomplete, 7 Filters, 5 Sorts, GSAP Flip & Most Watched Ranking */
(() => {
  const state = {
    query: '',
    locality: 'all',
    type: 'all',
    budgetMaxLakh: 0, // 0 = any
    minAreaSqft: 0,
    soldInPlots: false,
    negotiable: false,
    urgent: false,
    sort: 'most_watched',
    view: 'grid' // 'grid' | 'ranking'
  };

  function filterAndSort(all) {
    const q = state.query.trim().toLowerCase();
    const list = all.filter((p) => {
      if (q) {
        const subTxt = (p.subParcels || []).map((sp) => sp.label).join(' ');
        const hay = `${p.title} ${p.locationRaw} ${p.locality} ${p.landmark} ${p.englishNotes} ${p.khasiNotes} ${subTxt}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (state.locality !== 'all' && p.locality !== state.locality) return false;
      if (state.type !== 'all' && p.type !== state.type) return false;
      if (state.budgetMaxLakh > 0) {
        const maxINR = state.budgetMaxLakh * 100000;
        const unitRate = p.ratePerSqftINR || (p.rateRangeINR && p.rateRangeINR[0]) || 0;
        const minSubPrice = (p.soldInPlots && p.minPlotSqft && unitRate) ? (p.minPlotSqft * unitRate) : null;
        const hasAffordableSubParcel = (p.subParcels || []).some((sp) => sp.totalPriceINR <= maxINR);
        const matchesTotal = p.totalPriceINR !== null && p.totalPriceINR !== undefined && p.totalPriceINR <= maxINR;
        const matchesMinPlot = minSubPrice !== null && minSubPrice <= maxINR;
        if (!matchesTotal && !matchesMinPlot && !hasAffordableSubParcel) return false;
      }
      if (state.minAreaSqft > 0) {
        if (!p.areaSqft || p.areaSqft < state.minAreaSqft) return false;
      }
      if (state.soldInPlots && !p.soldInPlots) return false;
      if (state.negotiable && !p.negotiable) return false;
      if (state.urgent && !p.urgent) return false;
      return true;
    });

    list.sort((a, b) => {
      if (state.sort === 'most_watched') {
        return (b.views ?? -1) - (a.views ?? -1);
      }
      if (state.sort === 'newest') {
        return (b.date || '').localeCompare(a.date || '');
      }
      if (state.sort === 'locality') {
        return (a.locality || '').localeCompare(b.locality || '') || (a.title || '').localeCompare(b.title || '');
      }
      if (state.sort === 'lowest_price') {
        return (a.totalPriceINR ?? Number.MAX_SAFE_INTEGER) - (b.totalPriceINR ?? Number.MAX_SAFE_INTEGER);
      }
      if (state.sort === 'lowest_rate') {
        return (a.ratePerSqftINR ?? Number.MAX_SAFE_INTEGER) - (b.ratePerSqftINR ?? Number.MAX_SAFE_INTEGER);
      }
      if (state.sort === 'largest') {
        return (b.areaSqft ?? -1) - (a.areaSqft ?? -1);
      }
      return 0;
    });

    return list;
  }

  function syncURLParams() {
    const p = new URLSearchParams();
    if (state.query.trim()) p.set('q', state.query.trim());
    if (state.locality !== 'all') p.set('locality', state.locality);
    if (state.type !== 'all') p.set('type', state.type);
    if (state.budgetMaxLakh > 0) p.set('budget', String(state.budgetMaxLakh));
    if (state.minAreaSqft > 0) p.set('minSqft', String(state.minAreaSqft));
    if (state.urgent) p.set('flag', 'urgent');
    else if (state.negotiable) p.set('flag', 'negotiable');
    else if (state.soldInPlots) p.set('flag', 'soldInPlots');
    if (state.sort !== 'most_watched') p.set('sort', state.sort);
    if (state.view !== 'grid') p.set('view', state.view);
    const qs = p.toString();
    const target = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
    history.replaceState(null, '', target);
  }

  function buildSuggestions(all, query) {
    const q = query.trim().toLowerCase();
    const pool = new Map();
    all.forEach((p) => {
      [p.landmark, p.locality, p.locationRaw].forEach((term) => {
        if (!term) return;
        if (!q || term.toLowerCase().includes(q)) {
          pool.set(term, (pool.get(term) || 0) + 1);
        }
      });
    });
    return [...pool.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 7)
      .map(([term, count]) => ({ term, count }));
  }

  function renderResults() {
    syncURLParams();
    const all = window.PV_STORE.getAllProperties();
    const filtered = filterAndSort(all);
    const countEl = document.getElementById('pv-results-count');
    const container = document.getElementById('pv-results-container');
    if (!container) return;

    if (countEl) {
      countEl.textContent = `Showing ${filtered.length} of ${all.length} listings`;
    }

    const activeFocusId = document.activeElement?.id || '';
    const renderBody = () => {
      if (!filtered.length) {
        container.innerHTML = `
          <div style="background:var(--sand-100);padding:3rem;text-align:center;">
            <h2 class="heading-lead-48" style="font-size:2rem;margin-bottom:0.75rem;">No listings match these filters</h2>
            <p class="text-body-18" style="margin-bottom:1.5rem;">Try clearing one of the filters or searching a broader Shillong locality.</p>
            <button type="button" class="pv-chip-btn" id="pv-reset-filters-inline">Reset all filters</button>
          </div>
        `;
        document.getElementById('pv-reset-filters-inline')?.addEventListener('click', resetFilters);
        return;
      }

      if (state.view === 'ranking') {
        const ranked = [...filtered]
          .filter((p) => typeof p.views === 'number')
          .sort((a, b) => b.views - a.views);
        const maxViews = ranked[0]?.views || 1;
        container.innerHTML = `
          <div class="ranking-panel">
            <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:0.75rem;padding-bottom:0.75rem;border-bottom:1px solid var(--border-hairline);">
              <h2 class="heading-lead-48" style="font-size:2rem;">Most Watched on Instagram</h2>
              <span style="font-size:0.875rem;color:var(--ink-muted);">Views on Instagram Reels, read on 8 Dec 2026</span>
            </div>
            ${ranked.map((p, idx) => {
              const pct = Math.max(4, Math.round((p.views / maxViews) * 100));
              return `
                <div class="ranking-row" data-flip-id="rank-${p.id}">
                  <strong style="font-family:var(--font-serif);font-size:1.35rem;">${String(idx + 1).padStart(2, '0')}</strong>
                  <div>
                    <a href="property.html?id=${encodeURIComponent(p.slug)}" style="font-weight:500;">${p.title}</a>
                    <div style="font-size:0.8125rem;color:var(--ink-muted);">${p.areaDisplay} · ${p.priceDisplay}</div>
                  </div>
                  <div class="ranking-bar-track" aria-hidden="true">
                    <div class="ranking-bar-fill" style="width:${pct}%"></div>
                  </div>
                  <div style="text-align:right;white-space:nowrap;">
                    <strong>${p.views.toLocaleString('en-IN')}</strong> <span style="font-size:0.8125rem;color:var(--ink-muted);">views</span>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        `;
        if (window.gsap && !window.PV_STORE.isMotionOff()) {
          gsap.fromTo('.ranking-bar-fill', { scaleX: 0 }, { scaleX: 1, duration: 0.7, stagger: 0.02, ease: 'navEase' });
        }
      } else {
        container.innerHTML = filtered
          .map((prop, i) => window.PV_UI.renderPropertyCard(prop, { horizontal: true, index: i }))
          .join('');
      }
      window.PV_UI.syncShortlistUI();
    };

    if (state.view === 'grid' && container.querySelector('.property-card')) {
      window.PV_MOTION.animateFlip(container, renderBody);
    } else {
      renderBody();
    }

    if (activeFocusId && document.getElementById(activeFocusId)) {
      document.getElementById(activeFocusId).focus();
    }
  }

  function resetFilters() {
    state.query = '';
    state.locality = 'all';
    state.type = 'all';
    state.budgetMaxLakh = 0;
    state.minAreaSqft = 0;
    state.soldInPlots = false;
    state.negotiable = false;
    state.urgent = false;
    state.sort = 'most_watched';

    const searchInput = document.getElementById('pv-search-input');
    if (searchInput) searchInput.value = '';
    const locSel = document.getElementById('pv-filter-locality');
    if (locSel) locSel.value = 'all';
    const budgetSel = document.getElementById('pv-filter-budget');
    if (budgetSel) budgetSel.value = '0';
    const sizeSel = document.getElementById('pv-filter-size');
    if (sizeSel) sizeSel.value = '0';
    const sortSel = document.getElementById('pv-sort-select');
    if (sortSel) sortSel.value = 'most_watched';

    document.querySelectorAll('[data-filter-type]').forEach((b) => {
      b.setAttribute('aria-pressed', b.dataset.filterType === 'all' ? 'true' : 'false');
    });
    document.querySelectorAll('[data-filter-flag]').forEach((b) => {
      b.setAttribute('aria-pressed', 'false');
    });

    renderResults();
  }

  function initProperties() {
    window.PV_UI.injectChrome({ overHero: false, active: 'properties' });

    const all = window.PV_STORE.getAllProperties();
    const params = new URLSearchParams(window.location.search);
    if (params.get('locality')) state.locality = params.get('locality');
    if (params.get('q')) state.query = params.get('q');
    if (params.get('type')) state.type = params.get('type');
    if (params.get('budget')) state.budgetMaxLakh = Number(params.get('budget')) || 0;
    if (params.get('minSqft')) state.minAreaSqft = Number(params.get('minSqft')) || 0;
    if (params.get('sort')) state.sort = params.get('sort');
    if (params.get('view') === 'ranking') state.view = 'ranking';
    const flagParam = params.get('flag');
    if (flagParam === 'urgent') state.urgent = true;
    else if (flagParam === 'negotiable') state.negotiable = true;
    else if (flagParam === 'soldInPlots') state.soldInPlots = true;

    const searchElInit = document.getElementById('pv-search-input');
    if (searchElInit && state.query) searchElInit.value = state.query;
    const sortSelInit = document.getElementById('pv-sort-select');
    if (sortSelInit && state.sort) sortSelInit.value = state.sort;
    const budgetInit = document.getElementById('pv-filter-budget');
    if (budgetInit && state.budgetMaxLakh) budgetInit.value = String(state.budgetMaxLakh);
    const sizeInit = document.getElementById('pv-filter-size');
    if (sizeInit && state.minAreaSqft) sizeInit.value = String(state.minAreaSqft);
    document.querySelectorAll('[data-filter-type]').forEach((b) => {
      b.setAttribute('aria-pressed', b.dataset.filterType === state.type ? 'true' : 'false');
    });
    document.querySelectorAll('[data-filter-flag]').forEach((b) => {
      b.setAttribute('aria-pressed', state[b.dataset.filterFlag] ? 'true' : 'false');
    });
    document.querySelectorAll('[data-view-mode]').forEach((b) => {
      b.setAttribute('aria-pressed', b.dataset.viewMode === state.view ? 'true' : 'false');
    });

    const propsSellCta = document.getElementById('pv-props-sell-cta');
    if (propsSellCta) {
      propsSellCta.innerHTML = window.PV_UI.button040HTML('Request to sell your property', null, 'is--yellow', 'data-panel-trigger="sell-property"');
    }

    // Locality quick pills with live counts
    const locPillsMount = document.getElementById('pv-locality-quick-pills');
    const locSel = document.getElementById('pv-filter-locality');
    const locs = Array.from(new Set(all.map((p) => p.locality).filter(Boolean))).sort();
    const renderLocPills = () => {
      if (!locPillsMount) return;
      locPillsMount.innerHTML = [
        `<button type="button" class="filter-chip" data-quick-loc="all" aria-pressed="${state.locality === 'all' ? 'true' : 'false'}">All Shillong (${all.length})</button>`,
        ...locs.map((l) => {
          const c = all.filter((x) => x.locality === l).length;
          return `<button type="button" class="filter-chip" data-quick-loc="${l}" aria-pressed="${state.locality === l ? 'true' : 'false'}">${l} (${c})</button>`;
        })
      ].join('');
    };
    renderLocPills();
    locPillsMount?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-quick-loc]');
      if (!btn) return;
      state.locality = btn.dataset.quickLoc;
      if (locSel) locSel.value = state.locality;
      renderLocPills();
      renderResults();
    });

    if (locSel) {
      locSel.innerHTML = `<option value="all">All localities</option>` +
        locs.map((l) => `<option value="${l}" ${l === state.locality ? 'selected' : ''}>${l}</option>`).join('');
      locSel.addEventListener('change', () => {
        state.locality = locSel.value;
        renderLocPills();
        renderResults();
      });
    }

    // Recently viewed strip (if user already visited properties)
    const recentMount = document.getElementById('pv-recent-strip');
    if (recentMount) {
      const recentProps = window.PV_STORE.getRecentlyViewed()
        .map((rid) => window.PV_STORE.getPropertyById(rid))
        .filter(Boolean)
        .slice(0, 4);
      if (recentProps.length) {
        recentMount.style.display = 'block';
        recentMount.innerHTML = `
          <div style="display:flex;flex-wrap:wrap;align-items:center;gap:0.5rem;">
            <span class="eyebrow" style="margin-right:0.25rem;">Recently viewed:</span>
            ${recentProps.map((rp) => `<a class="pv-chip-btn" href="property.html?id=${encodeURIComponent(rp.slug)}">${rp.title} · ${rp.priceDisplay}</a>`).join('')}
          </div>
        `;
      }
    }

    // Autocomplete search with full Combobox/Option ARIA
    const searchInput = document.getElementById('pv-search-input');
    const sugBox = document.getElementById('pv-search-suggestions');
    let activeSugIdx = -1;

    const showSuggestions = () => {
      if (!sugBox || !searchInput) return;
      const list = buildSuggestions(window.PV_STORE.getAllProperties(), searchInput.value);
      if (!list.length) {
        sugBox.classList.remove('is-open');
        searchInput.setAttribute('aria-expanded', 'false');
        return;
      }
      sugBox.innerHTML = list.map((s, i) => `
        <button type="button" role="option" aria-selected="${i === activeSugIdx ? 'true' : 'false'}" class="search-suggestion-item ${i === activeSugIdx ? 'is-active' : ''}" data-suggestion="${s.term}">
          <span>${s.term}</span>
          <span style="font-size:0.75rem;color:var(--ink-muted);">${s.count} match${s.count === 1 ? '' : 'es'}</span>
        </button>
      `).join('');
      sugBox.classList.add('is-open');
      searchInput.setAttribute('aria-expanded', 'true');
    };

    if (searchInput && sugBox) {
      searchInput.addEventListener('focus', () => {
        activeSugIdx = -1;
        showSuggestions();
      });
      searchInput.addEventListener('input', () => {
        state.query = searchInput.value;
        activeSugIdx = -1;
        showSuggestions();
        renderResults();
      });
      searchInput.addEventListener('keydown', (e) => {
        const items = sugBox.querySelectorAll('.search-suggestion-item');
        if (!items.length) return;
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          activeSugIdx = (activeSugIdx + 1) % items.length;
          showSuggestions();
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          activeSugIdx = (activeSugIdx - 1 + items.length) % items.length;
          showSuggestions();
        } else if (e.key === 'Enter' && activeSugIdx >= 0 && items[activeSugIdx]) {
          e.preventDefault();
          searchInput.value = items[activeSugIdx].dataset.suggestion;
          state.query = searchInput.value;
          sugBox.classList.remove('is-open');
          renderResults();
        } else if (e.key === 'Escape') {
          sugBox.classList.remove('is-open');
        }
      });
      sugBox.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-suggestion]');
        if (!btn) return;
        searchInput.value = btn.dataset.suggestion;
        state.query = searchInput.value;
        sugBox.classList.remove('is-open');
        renderResults();
        searchInput.focus();
      });
      document.addEventListener('click', (e) => {
        if (!e.target.closest('.search-wrap')) sugBox.classList.remove('is-open');
      });
    }

    // Type chips
    document.querySelectorAll('[data-filter-type]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.type = btn.dataset.filterType;
        document.querySelectorAll('[data-filter-type]').forEach((b) => {
          b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
        });
        renderResults();
      });
    });

    // Boolean flag chips
    document.querySelectorAll('[data-filter-flag]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const flag = btn.dataset.filterFlag;
        state[flag] = !state[flag];
        btn.setAttribute('aria-pressed', state[flag] ? 'true' : 'false');
        renderResults();
      });
    });

    // Budget, Size & Sort selects
    document.getElementById('pv-filter-budget')?.addEventListener('change', (e) => {
      state.budgetMaxLakh = Number(e.target.value) || 0;
      renderResults();
    });
    document.getElementById('pv-filter-size')?.addEventListener('change', (e) => {
      state.minAreaSqft = Number(e.target.value) || 0;
      renderResults();
    });
    document.getElementById('pv-sort-select')?.addEventListener('change', (e) => {
      state.sort = e.target.value;
      renderResults();
    });

    // View toggle: Editorial Grid vs Most Watched Ranking Bars
    document.querySelectorAll('[data-view-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.view = btn.dataset.viewMode;
        document.querySelectorAll('[data-view-mode]').forEach((b) => {
          b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
        });
        renderResults();
      });
    });

    document.getElementById('pv-reset-filters')?.addEventListener('click', resetFilters);

    renderResults();
  }

  document.addEventListener('DOMContentLoaded', () => {
    window.PV_MOTION.initAll(initProperties);
  });
})();
