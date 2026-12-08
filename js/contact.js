/* Plot Vista Shillong — Contact & Book a Site Visit Scheduler (No Sundays, 10-digit Indian Mobile Validation, WhatsApp Handoff) */
(() => {
  const TIME_SLOTS = [
    '10:00 AM – 11:30 AM',
    '12:00 PM – 1:30 PM',
    '2:30 PM – 4:00 PM',
    '4:00 PM – 5:00 PM (winter daylight permitting)'
  ];

  function toLocalISO(d) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function getNext21DaysNoSundays() {
    const days = [];
    const base = new Date();
    for (let offset = 1; offset <= 21; offset++) {
      const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + offset);
      if (d.getDay() === 0) continue; // Skip Sundays strictly
      const iso = toLocalISO(d);
      const label = d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
      days.push({ iso, label });
    }
    return days;
  }

  function isSundayISO(iso) {
    if (!iso) return false;
    const parts = iso.split('-').map(Number);
    if (parts.length !== 3) return false;
    const d = new Date(parts[0], parts[1] - 1, parts[2]);
    return d.getDay() === 0;
  }

  function initContact() {
    window.PV_UI.injectChrome({ overHero: false, active: 'contact' });

    const sellBtnMount = document.getElementById('pv-contact-sell-btn');
    if (sellBtnMount) {
      sellBtnMount.innerHTML = window.PV_UI.button040HTML('Request to sell your property', null, 'is--yellow', 'data-panel-trigger="sell-property"');
    }

    const all = window.PV_STORE.getAllProperties();
    const params = new URLSearchParams(window.location.search);
    const preselectedIds = new Set((params.get('props') || '').split(',').filter(Boolean));

    // Sort preselected first, exclude sold properties
    const availableProps = all.filter((p) => p.status !== 'sold');
    availableProps.sort((a, b) => (preselectedIds.has(b.id) ? 1 : 0) - (preselectedIds.has(a.id) ? 1 : 0));

    const propChecklist = document.getElementById('pv-visit-props');
    if (propChecklist) {
      propChecklist.innerHTML = availableProps.map((p) => `
        <label class="visit-prop-item">
          <input type="checkbox" name="visitProps" value="${p.id}" ${preselectedIds.has(p.id) ? 'checked' : ''}>
          <span><strong>${p.title}</strong><br><span style="color:var(--ink-muted);font-size:0.75rem;">${p.priceDisplay} · ${p.areaDisplay}</span></span>
        </label>
      `).join('');
    }
    const propFilterIn = document.getElementById('pv-visit-prop-filter');
    propFilterIn?.addEventListener('input', () => {
      const q = propFilterIn.value.trim().toLowerCase();
      propChecklist?.querySelectorAll('.visit-prop-item').forEach((lbl) => {
        lbl.style.display = lbl.textContent.toLowerCase().includes(q) ? 'flex' : 'none';
      });
    });

    // 21-day non-Sunday date chips + bounded date input
    const validDays = getNext21DaysNoSundays();
    const minISO = validDays[0]?.iso || '';
    const maxISO = validDays[validDays.length - 1]?.iso || '';
    const dateChipsMount = document.getElementById('pv-visit-dates');
    const dateInput = document.getElementById('pv-visit-date-input');
    if (dateChipsMount && dateInput) {
      if (minISO) dateInput.min = minISO;
      if (maxISO) dateInput.max = maxISO;
      dateChipsMount.innerHTML = validDays.map((d, i) => `
        <button type="button" class="visit-date-btn" data-visit-date="${d.iso}" aria-pressed="${i === 0 ? 'true' : 'false'}">${d.label}</button>
      `).join('');
      dateInput.value = minISO;

      dateChipsMount.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-visit-date]');
        if (!btn) return;
        dateInput.value = btn.dataset.visitDate;
        dateChipsMount.querySelectorAll('.visit-date-btn').forEach((b) => b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'));
        clearFieldError(dateInput, 'pv-visit-date-error');
      });

      dateInput.addEventListener('input', () => {
        dateChipsMount.querySelectorAll('.visit-date-btn').forEach((b) => b.setAttribute('aria-pressed', b.dataset.visitDate === dateInput.value ? 'true' : 'false'));
        if (dateInput.value && !isSundayISO(dateInput.value) && (!minISO || dateInput.value >= minISO) && (!maxISO || dateInput.value <= maxISO)) {
          clearFieldError(dateInput, 'pv-visit-date-error');
        }
      });
    }

    // Time slots
    const slotSelect = document.getElementById('pv-visit-slot');
    if (slotSelect) {
      slotSelect.innerHTML = TIME_SLOTS.map((s) => `<option value="${s}">${s}</option>`).join('');
    }

    const nameInput = document.getElementById('pv-visit-name');
    const phoneInput = document.getElementById('pv-visit-phone');
    const notesInput = document.getElementById('pv-visit-notes');
    const form = document.getElementById('pv-visit-form');
    const resultBox = document.getElementById('pv-visit-result');

    function setFieldError(el, errId, msg) {
      if (!el) return;
      el.setAttribute('aria-invalid', 'true');
      const errEl = document.getElementById(errId);
      if (errEl) errEl.textContent = msg;
    }

    function clearFieldError(el, errId) {
      if (!el) return;
      el.removeAttribute('aria-invalid');
      const errEl = document.getElementById(errId);
      if (errEl) errEl.textContent = '';
    }

    // Immediate aria-invalid clearing on user correction
    nameInput?.addEventListener('input', () => {
      if (nameInput.value.trim().length >= 2) clearFieldError(nameInput, 'pv-visit-name-error');
    });
    phoneInput?.addEventListener('input', () => {
      if (window.PV_STORE.isValidIndianMobile(phoneInput.value)) clearFieldError(phoneInput, 'pv-visit-phone-error');
    });

    form?.addEventListener('submit', (e) => {
      e.preventDefault();
      let valid = true;
      const selectedIds = [...document.querySelectorAll('input[name="visitProps"]:checked')].map((cb) => cb.value);

      if (!selectedIds.length) {
        const err = document.getElementById('pv-visit-props-error');
        if (err) err.textContent = 'Please select at least one property for your site visit.';
        valid = false;
      } else {
        const err = document.getElementById('pv-visit-props-error');
        if (err) err.textContent = '';
      }

      if (!dateInput?.value) {
        setFieldError(dateInput, 'pv-visit-date-error', 'Please pick a visit day.');
        valid = false;
      } else if (isSundayISO(dateInput.value)) {
        setFieldError(dateInput, 'pv-visit-date-error', 'Site visits are not scheduled on Sundays. Please choose Monday–Saturday.');
        valid = false;
      } else if ((minISO && dateInput.value < minISO) || (maxISO && dateInput.value > maxISO)) {
        setFieldError(dateInput, 'pv-visit-date-error', 'Please pick a date within the next 3 weeks.');
        valid = false;
      } else {
        clearFieldError(dateInput, 'pv-visit-date-error');
      }

      const nameVal = (nameInput?.value || '').trim();
      if (nameVal.length < 2) {
        setFieldError(nameInput, 'pv-visit-name-error', 'Please enter your full name (at least 2 characters).');
        valid = false;
      } else {
        clearFieldError(nameInput, 'pv-visit-name-error');
      }

      const phoneVal = phoneInput?.value || '';
      if (!window.PV_STORE.isValidIndianMobile(phoneVal)) {
        setFieldError(phoneInput, 'pv-visit-phone-error', 'Enter a valid 10-digit Indian mobile number starting with 6–9.');
        valid = false;
      } else {
        clearFieldError(phoneInput, 'pv-visit-phone-error');
      }

      if (!valid) return;

      const selectedProps = selectedIds.map((pid) => window.PV_STORE.getPropertyById(pid)).filter(Boolean);
      const propNames = selectedProps.map((p) => `${p.title} (${p.priceDisplay})`).join(', ');
      const slotVal = slotSelect?.value || TIME_SLOTS[0];
      const noteVal = (notesInput?.value || '').trim();

      const saved = window.PV_STORE.addOrMergeEnquiry({
        name: nameVal,
        phone: phoneVal,
        propertyIds: selectedIds,
        visitDate: dateInput.value,
        visitSlot: slotVal,
        notes: noteVal || 'Requested via site-visit scheduler.',
        stage: 'Visit booked'
      });

      const waMsg = [
        `Hi Plot Vista Shillong, I would like to request a site visit:`,
        `• Name: ${nameVal}`,
        `• Mobile: ${window.PV_STORE.normalizePhone(phoneVal)}`,
        `• Preferred Day: ${dateInput.value}`,
        `• Time Slot: ${slotVal}`,
        `• Properties: ${propNames}`,
        noteVal ? `• Note: ${noteVal}` : '',
        `(Please confirm if this slot is available.)`
      ].filter(Boolean).join('\n');

      const waHref = `${window.PV_DATA.agency.whatsappBase}?text=${encodeURIComponent(waMsg)}`;

      if (resultBox) {
        resultBox.style.display = 'block';
        resultBox.innerHTML = `
          <div style="background:var(--sand-100);padding:1.5rem;border-left:3px solid var(--green-950);">
            <h3 style="margin:0 0 0.5rem;font-family:var(--font-serif);font-size:1.65rem;">Site-Visit Request Ready</h3>
            <p style="margin:0 0 0.75rem;">This is a request that the Plot Vista Shillong agent will confirm directly on WhatsApp or phone. ${saved.merged ? 'We merged this with your earlier enquiry in this browser’s Owner’s Desk.' : 'Saved to this browser’s Owner’s Desk demo.'}</p>
            <pre style="white-space:pre-wrap;font-family:var(--font-sans);font-size:0.875rem;background:var(--sand-50);padding:0.9rem;border:1px solid var(--border-hairline);">${waMsg}</pre>
            <div style="display:flex;flex-wrap:wrap;gap:0.75rem;margin-top:1rem;">
              <a class="button-040 is--yellow" id="pv-wa-launch-link" href="${waHref}" target="_blank" rel="noopener noreferrer" data-no-transition>
                <span class="button-040__text-wrap"><span class="button-040__text-inner">Open WhatsApp to 6009507116</span></span>
                <span class="button-040__icon-wrap">
                  <svg class="button-040__icon" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"/></svg>
                  <svg class="button-040__icon is-duplicate" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"/></svg>
                </span>
              </a>
              <a class="pv-chip-btn" href="desk.html">View on Owner’s Desk</a>
            </div>
          </div>
        `;
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    window.PV_MOTION.initAll(initContact);
  });
})();
