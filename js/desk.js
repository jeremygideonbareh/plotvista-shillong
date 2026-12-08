/* Plot Vista Shillong — Owner's Desk (/desk.html)
 * Browser-only localStorage admin demo:
 *  1. Enquiries Kanban Board (6 stages, repeat-phone merge)
 *  2. Chronological Visits Schedule
 *  3. Inline-Editable Properties Table + Add Property with client-side WebP compression
 *  4. Customer Slide-Over Panel (notes, follow-up, budget, tap-to-call, WhatsApp templates)
 *  5. UTF-8 BOM CSV export for Excel
 */
(() => {
  const STAGES = ['New', 'Contacted', 'Visit booked', 'Negotiating', 'Sold', 'Not going ahead'];
  let activeTab = 'board';
  let activeCustomerId = null;

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function renderKPIs() {
    const props = window.PV_STORE.getAllProperties();
    const enqs = window.PV_STORE.getEnquiries();
    const visits = enqs.filter((e) => e.visitDate);
    const soldCount = props.filter((p) => p.status === 'sold').length;
    const kpiMount = document.getElementById('pv-desk-kpis');
    if (!kpiMount) return;
    kpiMount.innerHTML = `
      <div class="desk-kpi"><div class="eyebrow">Active Listings</div><div class="desk-kpi__val">${props.length}</div></div>
      <div class="desk-kpi"><div class="eyebrow">Customer Enquiries</div><div class="desk-kpi__val">${enqs.length}</div></div>
      <div class="desk-kpi"><div class="eyebrow">Scheduled Visits</div><div class="desk-kpi__val">${visits.length}</div></div>
      <div class="desk-kpi"><div class="eyebrow">Marked Sold</div><div class="desk-kpi__val">${soldCount}</div></div>
    `;
  }

  function downloadCSV(filename, rows) {
    const escapeCell = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const csv = '\uFEFF' + rows.map((r) => r.map(escapeCell).join(',')).join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function renderBoard() {
    const enqs = window.PV_STORE.getEnquiries();
    const propsMap = new Map(window.PV_STORE.getAllProperties().map((p) => [p.id, p]));
    const mount = document.getElementById('pv-desk-content');
    if (!mount) return;

    mount.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:1rem;margin-bottom:1rem;">
        <p style="margin:0;color:var(--ink-muted);">Repeat enquiries or seller requests with the same 10-digit mobile merge automatically.</p>
        <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
          <button type="button" class="pv-chip-btn" id="pv-toggle-add-lead">+ Log call / WhatsApp lead</button>
          <button type="button" class="pv-chip-btn" id="pv-export-enquiries">Export Enquiries (CSV)</button>
        </div>
      </div>

      <form id="pv-add-lead-form" style="display:none;background:var(--sand-100);padding:1.25rem;margin-bottom:1.25rem;border:1px solid var(--border-hairline);">
        <h3 style="margin:0 0 0.85rem;font-family:var(--font-serif);font-size:1.5rem;">Log Phone / WhatsApp Lead</h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:0.85rem;">
          <div class="pv-field"><label for="pv-lead-name">Name</label><input id="pv-lead-name" class="pv-input" required placeholder="Caller name"></div>
          <div class="pv-field"><label for="pv-lead-phone">10-digit mobile</label><input id="pv-lead-phone" type="tel" maxlength="20" class="pv-input" required placeholder="9863012345"></div>
          <div class="pv-field"><label for="pv-lead-prop">Property interest</label>
            <select id="pv-lead-prop" class="pv-select">
              <option value="">General enquiry</option>
              ${window.PV_STORE.getAllProperties().map((p) => `<option value="${esc(p.id)}">${esc(p.title)}</option>`).join('')}
            </select>
          </div>
          <div class="pv-field"><label for="pv-lead-stage">Stage</label>
            <select id="pv-lead-stage" class="pv-select">${STAGES.map((s) => `<option value="${s}">${s}</option>`).join('')}</select>
          </div>
          <div class="pv-field"><label for="pv-lead-budget">Budget (₹ lakh)</label><input id="pv-lead-budget" type="number" class="pv-input" placeholder="e.g. 40"></div>
          <div class="pv-field"><label for="pv-lead-notes">Notes / Road width / Title note</label><input id="pv-lead-notes" class="pv-input" placeholder="Quick call summary"></div>
        </div>
        <div style="margin-top:0.85rem;display:flex;gap:0.65rem;align-items:center;">
          <button type="submit" class="pv-chip-btn" style="background:var(--green-950);color:var(--sand-50);">Save lead</button>
          <span id="pv-lead-err" style="font-size:0.8125rem;color:#a62b21;"></span>
        </div>
      </form>

      <div class="desk-board">
        ${STAGES.map((stage) => {
          const cards = enqs.filter((e) => (e.stage || 'New') === stage);
          return `
            <div class="desk-col">
              <div class="desk-col__head">
                <span>${stage}</span>
                <span class="pv-badge">${cards.length}</span>
              </div>
              ${cards.map((c) => {
                const propTitles = (c.propertyIds || []).map((id) => propsMap.get(id)?.title || id).join(', ');
                return `
                  <div class="desk-card">
                    <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:0.4rem;flex-wrap:wrap;">
                      <strong>${esc(c.name)}</strong>
                      ${c.leadType === 'seller' ? `<span class="pv-badge pv-badge--dark">Seller Lead</span>` : ''}
                      ${c.enquiryCount > 1 ? `<span class="pv-badge pv-badge--urgent">${c.enquiryCount}× merged</span>` : ''}
                    </div>
                    <div style="color:var(--ink-muted);">${esc(c.phone)}${c.budgetLakh ? ` · Budget ₹${c.budgetLakh}L` : ''}</div>
                    <div style="font-size:0.8125rem;">${esc(propTitles || (c.sellerListing ? c.sellerListing.title : 'General enquiry'))}</div>
                    ${c.visitDate ? `<div style="font-size:0.78rem;color:var(--ink-muted);">Visit: ${esc(c.visitDate)} (${esc(c.visitSlot || 'TBD')})</div>` : ''}
                    <select class="desk-inline-input" data-stage-select="${esc(c.id)}" aria-label="Change stage for ${esc(c.name)}">
                      ${STAGES.map((s) => `<option value="${s}" ${s === c.stage ? 'selected' : ''}>${s}</option>`).join('')}
                    </select>
                    <button type="button" class="pv-chip-btn" data-open-customer="${esc(c.id)}">Open customer</button>
                  </div>
                `;
              }).join('') || `<p style="font-size:0.8125rem;color:var(--ink-muted);">No cards</p>`}
            </div>
          `;
        }).join('')}
      </div>
    `;

    const leadForm = document.getElementById('pv-add-lead-form');
    document.getElementById('pv-toggle-add-lead')?.addEventListener('click', () => {
      if (leadForm) leadForm.style.display = leadForm.style.display === 'none' ? 'block' : 'none';
    });
    leadForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('pv-lead-name').value.trim();
      const phone = document.getElementById('pv-lead-phone').value;
      if (!window.PV_STORE.isValidIndianMobile(phone)) {
        document.getElementById('pv-lead-err').textContent = 'Enter a valid 10-digit Indian mobile number.';
        return;
      }
      const propId = document.getElementById('pv-lead-prop').value;
      window.PV_STORE.addOrMergeEnquiry({
        name,
        phone,
        propertyIds: propId ? [propId] : [],
        stage: document.getElementById('pv-lead-stage').value,
        budgetLakh: document.getElementById('pv-lead-budget').value,
        notes: document.getElementById('pv-lead-notes').value.trim() || 'Logged manually on Owner’s Desk'
      });
      renderKPIs();
      renderBoard();
    });

    mount.querySelectorAll('[data-stage-select]').forEach((sel) => {
      sel.addEventListener('change', () => {
        window.PV_STORE.updateEnquiry(sel.dataset.stageSelect, { stage: sel.value });
        renderKPIs();
        renderActiveTab();
      });
    });

    mount.querySelectorAll('[data-open-customer]').forEach((btn) => {
      btn.addEventListener('click', () => openCustomerPanel(btn.dataset.openCustomer, btn));
    });

    document.getElementById('pv-export-enquiries')?.addEventListener('click', () => {
      const rows = [
        ['ID', 'Type', 'Sample Demo', 'Name', 'Phone', 'Stage', 'Properties', 'Visit Date', 'Visit Slot', 'Budget (Lakh)', 'Follow-Up', 'Notes', 'Merged Count'],
        ...enqs.map((e) => [
          e.id,
          e.leadType || 'buyer',
          e.isSampleDemo ? 'Yes' : 'No',
          e.name,
          e.phone,
          e.stage,
          (e.propertyIds || []).map((pid) => propsMap.get(pid)?.title || pid).join(' | '),
          e.visitDate,
          e.visitSlot,
          e.budgetLakh,
          e.followUpDate,
          e.notes,
          e.enquiryCount || 1
        ])
      ];
      downloadCSV('plotvista-enquiries.csv', rows);
    });
  }

  function renderVisits() {
    const enqs = window.PV_STORE.getEnquiries()
      .filter((e) => e.visitDate)
      .sort((a, b) => `${a.visitDate} ${a.visitSlot}`.localeCompare(`${b.visitDate} ${b.visitSlot}`));
    const propsMap = new Map(window.PV_STORE.getAllProperties().map((p) => [p.id, p]));
    const mount = document.getElementById('pv-desk-content');
    if (!mount) return;

    mount.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:1rem;margin-bottom:1rem;">
        <h2 class="heading-lead-48" style="font-size:1.75rem;">Upcoming Site Visits (Sorted Chronologically)</h2>
        <button type="button" class="pv-chip-btn" id="pv-export-visits">Export Visits (CSV)</button>
      </div>
      <div class="desk-table-wrap">
        <table class="desk-table">
          <thead>
            <tr>
              <th>Day</th>
              <th>Time Slot</th>
              <th>Customer</th>
              <th>Properties</th>
              <th>Stage</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            ${enqs.map((e) => {
              const pnames = (e.propertyIds || []).map((id) => propsMap.get(id)?.title || id).join(', ');
              const waText = `Khublei ${e.name}, Plot Vista Shillong confirming your site visit on ${e.visitDate} (${e.visitSlot}) for: ${pnames}.`;
              return `
                <tr>
                  <td><strong>${esc(e.visitDate)}</strong></td>
                  <td>${esc(e.visitSlot || '—')}</td>
                  <td>${esc(e.name)}<br><span style="color:var(--ink-muted);font-size:0.8125rem;">${esc(e.phone)}</span></td>
                  <td>${esc(pnames || '—')}</td>
                  <td><span class="pv-badge">${esc(e.stage)}</span></td>
                  <td style="display:flex;gap:0.4rem;flex-wrap:wrap;">
                    <a class="pv-chip-btn" href="https://wa.me/91${esc(e.phone)}?text=${encodeURIComponent(waText)}" target="_blank" rel="noopener noreferrer" data-no-transition>Confirm WhatsApp</a>
                    <button type="button" class="pv-chip-btn" data-open-customer="${esc(e.id)}">Customer</button>
                  </td>
                </tr>
              `;
            }).join('') || `<tr><td colspan="6">No site visits scheduled yet.</td></tr>`}
          </tbody>
        </table>
      </div>
    `;

    mount.querySelectorAll('[data-open-customer]').forEach((btn) => {
      btn.addEventListener('click', () => openCustomerPanel(btn.dataset.openCustomer, btn));
    });

    document.getElementById('pv-export-visits')?.addEventListener('click', () => {
      const rows = [
        ['Visit Date', 'Time Slot', 'Customer', 'Phone', 'Properties', 'Stage'],
        ...enqs.map((e) => [
          e.visitDate,
          e.visitSlot,
          e.name,
          e.phone,
          (e.propertyIds || []).map((pid) => propsMap.get(pid)?.title || pid).join(' | '),
          e.stage
        ])
      ];
      downloadCSV('plotvista-visits.csv', rows);
    });
  }

  function renderPropertiesTable() {
    const props = window.PV_STORE.getAllProperties();
    const mount = document.getElementById('pv-desk-content');
    if (!mount) return;

    mount.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:1rem;margin-bottom:1.25rem;">
        <p style="margin:0;color:var(--ink-muted);">Any price, status, view count, or new property added here updates the public Home and Properties pages immediately in this browser.</p>
        <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
          <input id="pv-desk-prop-search" type="search" class="desk-inline-input" style="width:200px;min-height:2.75rem;" placeholder="Filter table...">
          <button type="button" class="pv-chip-btn" id="pv-toggle-add-prop">+ Add new property</button>
          <button type="button" class="pv-chip-btn" id="pv-export-props">Export Properties (CSV)</button>
        </div>
      </div>

      <form id="pv-add-prop-form" style="display:none;background:var(--sand-100);padding:1.5rem;margin-bottom:1.5rem;border:1px solid var(--border-hairline);">
        <h3 style="margin:0 0 1rem;font-family:var(--font-serif);font-size:1.6rem;">Add New Property</h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:1rem;">
          <div class="pv-field"><label for="pv-new-title">Title</label><input id="pv-new-title" class="pv-input" required placeholder="e.g. Mawkasiang Pine Ridge Plot"></div>
          <div class="pv-field"><label for="pv-new-locality">Locality</label>
            <select id="pv-new-locality" class="pv-select">
              <option>Mawkasiang / Lariti</option>
              <option>Lyngkien / New Secretariat</option>
              <option>Mawpat / New Nazareth</option>
              <option>Siejiong / Banuin</option>
              <option>Umbir / Ummir</option>
              <option>Urban Shillong</option>
            </select>
          </div>
          <div class="pv-field"><label for="pv-new-type">Type</label>
            <select id="pv-new-type" class="pv-select"><option value="plot">Plot</option><option value="house">House</option><option value="shop">Shop</option></select>
          </div>
          <div class="pv-field"><label for="pv-new-mode">Listing Mode</label>
            <select id="pv-new-mode" class="pv-select"><option value="sale">For Sale</option><option value="rent">For Rent</option></select>
          </div>
          <div class="pv-field"><label for="pv-new-area">Area (sq ft)</label><input id="pv-new-area" type="number" class="pv-input" value="4000"></div>
          <div class="pv-field"><label for="pv-new-price">Price Display</label><input id="pv-new-price" class="pv-input" required placeholder="e.g. ₹48 lakh or ₹1,800 / sq ft"></div>
          <div class="pv-field"><label for="pv-new-landmark">Landmark / Road Access</label><input id="pv-new-landmark" class="pv-input" placeholder="e.g. Near New Secretariat, 20ft road"></div>
          <div class="pv-field"><label for="pv-new-photo">Photo (optional)</label><input id="pv-new-photo" type="file" accept="image/*" class="pv-input"></div>
        </div>
        <div class="pv-field" style="margin-top:0.85rem;">
          <label for="pv-new-notes">Description &amp; Title Note (Ri Kynti / Patta / Landowner ref)</label>
          <textarea id="pv-new-notes" rows="2" class="pv-textarea" placeholder="Flat residential plot, water and electricity available."></textarea>
        </div>
        <div style="display:flex;gap:1rem;margin-top:1rem;align-items:center;flex-wrap:wrap;">
          <label style="display:flex;gap:0.4rem;align-items:center;"><input type="checkbox" id="pv-new-featured" checked> Show on Home</label>
          <label style="display:flex;gap:0.4rem;align-items:center;"><input type="checkbox" id="pv-new-plots"> Sold in plots</label>
          <label style="display:flex;gap:0.4rem;align-items:center;"><input type="checkbox" id="pv-new-neg"> Negotiable</label>
          <label style="display:flex;gap:0.4rem;align-items:center;"><input type="checkbox" id="pv-new-urgent"> Urgent (Kyrkieh)</label>
          <button type="submit" class="pv-chip-btn" style="background:var(--green-950);color:var(--sand-50);">Save property</button>
        </div>
      </form>

      <div class="desk-table-wrap">
        <table class="desk-table">
          <thead>
            <tr>
              <th>Property</th>
              <th>Locality</th>
              <th>Price Display</th>
              <th>Views</th>
              <th>Status</th>
              <th>Public</th>
            </tr>
          </thead>
          <tbody>
            ${props.map((p) => `
              <tr data-prop-row="${esc(p.id)}">
                <td><strong>${esc(p.title)}</strong><br><span style="font-size:0.78rem;color:var(--ink-muted);">${esc(p.areaDisplay)}</span></td>
                <td>${esc(p.locality)}</td>
                <td><input type="text" class="desk-inline-input" data-edit-price="${esc(p.id)}" value="${esc(p.priceDisplay)}" aria-label="Edit price for ${esc(p.title)}"></td>
                <td><input type="number" class="desk-inline-input" data-edit-views="${esc(p.id)}" value="${p.views ?? 0}" aria-label="Edit views for ${esc(p.title)}"></td>
                <td>
                  <select class="desk-inline-input" data-edit-status="${esc(p.id)}" aria-label="Edit status for ${esc(p.title)}">
                    <option value="available" ${p.status === 'available' ? 'selected' : ''}>available</option>
                    <option value="reserved" ${p.status === 'reserved' ? 'selected' : ''}>reserved</option>
                    <option value="sold" ${p.status === 'sold' ? 'selected' : ''}>sold</option>
                  </select>
                </td>
                <td><a class="pv-chip-btn" href="property.html?id=${encodeURIComponent(p.slug)}">Open</a></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;

    document.getElementById('pv-desk-prop-search')?.addEventListener('input', (e) => {
      const q = e.target.value.trim().toLowerCase();
      mount.querySelectorAll('tbody tr').forEach((tr) => {
        tr.style.display = tr.textContent.toLowerCase().includes(q) ? '' : 'none';
      });
    });

    mount.querySelectorAll('[data-edit-price]').forEach((inp) => {
      inp.addEventListener('change', () => {
        const id = inp.dataset.editPrice;
        const prop = window.PV_STORE.getPropertyById(id);
        const raw = inp.value.trim();
        const parsed = window.PV_STORE.parseNumericPriceInput(raw, prop?.areaSqft);
        const patch = { priceDisplay: raw };
        if (parsed.totalPriceINR !== null) patch.totalPriceINR = parsed.totalPriceINR;
        if (parsed.ratePerSqftINR !== null) patch.ratePerSqftINR = parsed.ratePerSqftINR;
        window.PV_STORE.updatePropertyOverride(id, patch);
      });
    });
    mount.querySelectorAll('[data-edit-views]').forEach((inp) => {
      inp.addEventListener('change', () => {
        window.PV_STORE.updatePropertyOverride(inp.dataset.editViews, { views: Number(inp.value) || 0 });
      });
    });
    mount.querySelectorAll('[data-edit-status]').forEach((sel) => {
      sel.addEventListener('change', () => {
        window.PV_STORE.updatePropertyOverride(sel.dataset.editStatus, { status: sel.value });
        renderKPIs();
      });
    });

    const addForm = document.getElementById('pv-add-prop-form');
    document.getElementById('pv-toggle-add-prop')?.addEventListener('click', () => {
      if (addForm) addForm.style.display = addForm.style.display === 'none' ? 'block' : 'none';
    });

    addForm?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const file = document.getElementById('pv-new-photo')?.files?.[0];
      let photoDataUrl = '';
      if (file) {
        photoDataUrl = await new Promise((resolve) => {
          const reader = new FileReader();
          reader.onload = () => {
            const img = new Image();
            img.onload = () => {
              const canvas = document.createElement('canvas');
              const scale = Math.min(1, 640 / img.width);
              canvas.width = Math.round(img.width * scale);
              canvas.height = Math.round(img.height * scale);
              canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
              resolve(canvas.toDataURL('image/webp', 0.78));
            };
            img.src = reader.result;
          };
          reader.readAsDataURL(file);
        });
      }
      window.PV_STORE.addNewProperty({
        title: document.getElementById('pv-new-title').value.trim(),
        locality: document.getElementById('pv-new-locality').value,
        type: document.getElementById('pv-new-type').value,
        listingMode: document.getElementById('pv-new-mode').value,
        areaSqft: Number(document.getElementById('pv-new-area').value) || null,
        priceDisplay: document.getElementById('pv-new-price').value.trim(),
        landmark: document.getElementById('pv-new-landmark').value.trim(),
        englishNotes: document.getElementById('pv-new-notes').value.trim(),
        featured: document.getElementById('pv-new-featured').checked,
        soldInPlots: document.getElementById('pv-new-plots').checked,
        negotiable: document.getElementById('pv-new-neg').checked,
        urgent: document.getElementById('pv-new-urgent').checked,
        photoDataUrl
      });
      renderKPIs();
      renderPropertiesTable();
    });

    document.getElementById('pv-export-props')?.addEventListener('click', () => {
      const rows = [
        ['ID', 'Title', 'Type', 'Locality', 'Area', 'Price', 'Total INR', 'Rate/SqFt INR', 'Views', 'Status', 'Instagram URL'],
        ...props.map((p) => [p.id, p.title, p.type, p.locality, p.areaDisplay, p.priceDisplay, p.totalPriceINR ?? '', p.ratePerSqftINR ?? '', p.views ?? '', p.status, p.instagramUrl])
      ];
      downloadCSV('plotvista-properties.csv', rows);
    });
  }

  function openCustomerPanel(enqId, triggerEl = null) {
    activeCustomerId = enqId;
    const enq = window.PV_STORE.getEnquiries().find((e) => e.id === enqId);
    if (!enq) return;
    const backdrop = document.getElementById('pv-drawer-backdrop');
    const title = document.getElementById('pv-drawer-title');
    const body = document.getElementById('pv-drawer-body');
    if (!backdrop || !body) return;

    const propsMap = new Map(window.PV_STORE.getAllProperties().map((p) => [p.id, p]));
    const propNames = (enq.propertyIds || []).map((id) => propsMap.get(id)?.title || id).join(', ') || 'our Shillong listings';
    const templates = [
      { label: 'Confirm visit', msg: `Khublei ${enq.name}, confirming your Plot Vista Shillong site visit on ${enq.visitDate || '[day]'} (${enq.visitSlot || '[time]'}) for ${propNames}. Call 6009507116 on arrival.` },
      { label: 'Share documents info', msg: `Hi ${enq.name}, thank you for enquiring about ${propNames}. Let us know when you would like to inspect the site and verify eligibility/documents.` },
      { label: 'Follow-up check-in', msg: `Hi ${enq.name}, checking in regarding ${propNames}. Are you still considering this plot or would you like similar options nearby?` },
      { label: 'Negotiation update', msg: `Hi ${enq.name}, we spoke with the landowner regarding ${propNames}. Please call or WhatsApp 6009507116 when free to discuss.` }
    ];

    title.textContent = enq.name;
    body.innerHTML = `
      <div style="display:flex;flex-wrap:wrap;gap:0.6rem;align-items:center;">
        <a class="pv-chip-btn" href="tel:+91${esc(enq.phone)}" data-no-transition>Call +91 ${esc(enq.phone)}</a>
        <span class="pv-badge">${esc(enq.stage)}</span>
        ${enq.leadType === 'seller' ? `<span class="pv-badge pv-badge--dark">Seller Lead</span>` : ''}
        ${enq.enquiryCount > 1 ? `<span class="pv-badge pv-badge--urgent">${enq.enquiryCount} enquiries merged</span>` : ''}
      </div>
      ${enq.leadType === 'seller' && enq.sellerListing && !enq.publishedListingId ? `
        <div style="background:var(--sand-100);padding:1rem;border-left:3px solid var(--yellow);">
          <strong style="display:block;margin-bottom:0.35rem;">Seller Listing Draft Ready</strong>
          <p style="margin:0 0 0.65rem;font-size:0.875rem;">${esc(enq.sellerListing.title)} · ${esc(enq.sellerListing.priceDisplay)}</p>
          <button type="button" class="pv-chip-btn" id="pv-publish-seller-btn" style="background:var(--yellow);border-color:var(--yellow);">Publish to public listings</button>
        </div>
      ` : ''}
      <div class="visit-row-2">
        <div class="pv-field">
          <label for="pv-cust-visit-date">Visit date</label>
          <input id="pv-cust-visit-date" type="date" class="pv-input" value="${esc(enq.visitDate || '')}">
        </div>
        <div class="pv-field">
          <label for="pv-cust-visit-slot">Visit time slot</label>
          <input id="pv-cust-visit-slot" type="text" class="pv-input" value="${esc(enq.visitSlot || '')}" placeholder="e.g. 10:00 AM – 11:30 AM">
        </div>
      </div>
      <div class="visit-row-2">
        <div class="pv-field">
          <label for="pv-cust-budget">Budget (₹ lakh)</label>
          <input id="pv-cust-budget" type="number" class="pv-input" value="${esc(enq.budgetLakh || '')}">
        </div>
        <div class="pv-field">
          <label for="pv-cust-followup">Follow-up date</label>
          <input id="pv-cust-followup" type="date" class="pv-input" value="${esc(enq.followUpDate || '')}">
        </div>
      </div>
      <div class="pv-field">
        <label for="pv-cust-notes">Notes (Road width / Patta / Eligibility check)</label>
        <textarea id="pv-cust-notes" rows="4" class="pv-textarea">${esc(enq.notes || '')}</textarea>
      </div>
      <div style="display:flex;gap:0.65rem;flex-wrap:wrap;">
        <button type="button" class="pv-chip-btn" id="pv-cust-save" style="background:var(--green-950);color:var(--sand-50);">Save customer details</button>
        <button type="button" class="pv-chip-btn" id="pv-cust-delete" style="color:#a62b21;border-color:#a62b21;">Delete lead</button>
      </div>

      <div style="padding-top:1rem;border-top:1px solid var(--border-hairline);">
        <h3 style="margin:0 0 0.65rem;font-size:1rem;">WhatsApp Reply Templates</h3>
        <div style="display:flex;flex-wrap:wrap;gap:0.5rem;">
          ${templates.map((t) => `<a class="pv-chip-btn" href="https://wa.me/91${esc(enq.phone)}?text=${encodeURIComponent(t.msg)}" target="_blank" rel="noopener noreferrer" data-no-transition>${t.label} ↗</a>`).join('')}
        </div>
      </div>

      <div style="padding-top:1rem;border-top:1px solid var(--border-hairline);">
        <h3 style="margin:0 0 0.5rem;font-size:1rem;">Activity History</h3>
        <ul style="margin:0;padding-left:1.25rem;font-size:0.84375rem;color:var(--ink-muted);">
          ${(enq.history || []).map((h) => `<li>${esc(h.at.slice(0, 10))} — ${esc(h.note)}</li>`).join('')}
        </ul>
      </div>
    `;

    document.getElementById('pv-publish-seller-btn')?.addEventListener('click', () => {
      window.PV_STORE.publishSellerLeadToListing(activeCustomerId);
      renderKPIs();
      renderActiveTab();
      window.PV_UI.closeDrawer();
    });

    document.getElementById('pv-cust-save')?.addEventListener('click', () => {
      window.PV_STORE.updateEnquiry(activeCustomerId, {
        visitDate: document.getElementById('pv-cust-visit-date').value,
        visitSlot: document.getElementById('pv-cust-visit-slot').value.trim(),
        budgetLakh: document.getElementById('pv-cust-budget').value ? Number(document.getElementById('pv-cust-budget').value) : '',
        followUpDate: document.getElementById('pv-cust-followup').value,
        notes: document.getElementById('pv-cust-notes').value
      });
      renderKPIs();
      renderActiveTab();
      window.PV_UI.closeDrawer();
    });

    document.getElementById('pv-cust-delete')?.addEventListener('click', () => {
      window.PV_STORE.deleteEnquiry(activeCustomerId);
      renderKPIs();
      renderActiveTab();
      window.PV_UI.closeDrawer();
    });

    window.PV_UI.openCustomDrawer(enq.name, null, triggerEl);
  }

  function renderActiveTab() {
    if (activeTab === 'board') renderBoard();
    else if (activeTab === 'visits') renderVisits();
    else if (activeTab === 'properties') renderPropertiesTable();
  }

  function initDesk() {
    window.PV_UI.injectChrome({ overHero: false, active: 'desk' });
    renderKPIs();
    renderActiveTab();

    document.querySelectorAll('[data-desk-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeTab = btn.dataset.deskTab;
        document.querySelectorAll('[data-desk-tab]').forEach((b) => {
          b.setAttribute('aria-selected', b === btn ? 'true' : 'false');
        });
        renderActiveTab();
      });
    });

    document.getElementById('pv-desk-reset')?.addEventListener('click', () => {
      window.PV_STORE.resetDemoData();
      renderKPIs();
      renderActiveTab();
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    window.PV_MOTION.initAll(initDesk);
  });
})();
