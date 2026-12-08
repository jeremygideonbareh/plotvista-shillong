/* Plot Vista Shillong — LocalStorage Persistence, Live Desk Sync & Phone-Merged Enquiries */
window.PV_STORE = (() => {
  const KEYS = {
    overrides: 'pv_overrides_v1',
    added: 'pv_added_v1',
    shortlist: 'pv_shortlist_v1',
    enquiries: 'pv_enquiries_v1',
    motionOff: 'pv_motion_off',
    noticeDismissed: 'pv_notice_dismissed'
  };

  function readJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function writeJSON(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
      return true;
    } catch {
      return false;
    }
  }

  function normalizePhone(input) {
    const digits = String(input || '').replace(/\D/g, '');
    if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
    if (digits.length === 11 && digits.startsWith('0')) return digits.slice(1);
    return digits;
  }

  function isValidIndianMobile(input) {
    return /^[6-9]\d{9}$/.test(normalizePhone(input));
  }

  function getOverrides() {
    return readJSON(KEYS.overrides, {});
  }

  function getAddedProperties() {
    return readJSON(KEYS.added, []);
  }

  function getAllProperties() {
    const base = (window.PV_DATA && window.PV_DATA.listings) || [];
    const overrides = getOverrides();
    const added = getAddedProperties();
    const mergedBase = base.map((item) => {
      const ov = overrides[item.id];
      return ov ? { ...item, ...ov } : item;
    });
    return [...added, ...mergedBase];
  }

  function getPropertyById(id) {
    return getAllProperties().find((p) => p.id === id || p.slug === id) || null;
  }

  function updatePropertyOverride(id, patch) {
    const added = getAddedProperties();
    const addedIdx = added.findIndex((p) => p.id === id);
    if (addedIdx !== -1) {
      added[addedIdx] = { ...added[addedIdx], ...patch };
      writeJSON(KEYS.added, added);
      return;
    }
    const overrides = getOverrides();
    overrides[id] = { ...(overrides[id] || {}), ...patch };
    writeJSON(KEYS.overrides, overrides);
  }

  function addNewProperty(prop) {
    const added = getAddedProperties();
    const slug = (prop.title || 'custom-plot')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') + '-' + Date.now().toString().slice(-4);
    const record = {
      id: slug,
      slug,
      code: 'desk-' + Date.now().toString().slice(-5),
      postType: 'desk',
      instagramUrl: window.PV_DATA.agency.instagramUrl,
      date: new Date().toISOString().slice(0, 10),
      views: Number(prop.views) || 0,
      viewsDate: 'Added on Owner’s Desk',
      type: prop.type || 'plot',
      listingMode: prop.listingMode || 'sale',
      title: prop.title,
      locationRaw: prop.locationRaw || prop.locality,
      locality: prop.locality || 'Mawkasiang / Lariti',
      landmark: prop.landmark || prop.locality || 'Shillong',
      areaDisplay: prop.areaSqft ? `${Number(prop.areaSqft).toLocaleString('en-IN')} sq ft` : 'Size on request',
      areaSqft: prop.areaSqft ? Number(prop.areaSqft) : null,
      priceDisplay: prop.priceDisplay || 'Price on request',
      totalPriceINR: prop.totalPriceINR ? Number(prop.totalPriceINR) : null,
      ratePerSqftINR: prop.ratePerSqftINR ? Number(prop.ratePerSqftINR) : null,
      rateRangeINR: null,
      soldInPlots: Boolean(prop.soldInPlots),
      minPlotSqft: prop.soldInPlots ? 3000 : null,
      negotiable: Boolean(prop.negotiable),
      urgent: Boolean(prop.urgent),
      khasiNotes: '',
      englishNotes: prop.englishNotes || 'Added via Plot Vista Shillong Owner’s Desk.',
      status: prop.status || 'available',
      featured: Boolean(prop.featured),
      images: prop.photoDataUrl ? [{ w960: prop.photoDataUrl, w480: prop.photoDataUrl }] : []
    };
    added.unshift(record);
    writeJSON(KEYS.added, added);
    return record;
  }

  /* ─── Shortlist ─── */
  function getShortlist() {
    return readJSON(KEYS.shortlist, []);
  }

  function isShortlisted(id) {
    return getShortlist().includes(id);
  }

  function toggleShortlist(id) {
    const list = getShortlist();
    const idx = list.indexOf(id);
    if (idx === -1) list.push(id);
    else list.splice(idx, 1);
    writeJSON(KEYS.shortlist, list);
    window.dispatchEvent(new CustomEvent('pv:shortlist-changed', { detail: { list } }));
    return idx === -1;
  }

  /* ─── Enquiries & Visits (with repeat-phone merging) ─── */
  function seedSampleEnquiries() {
    const existing = readJSON(KEYS.enquiries, null);
    if (existing !== null) return existing;
    const localISO = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const tomorrow = localISO(new Date(Date.now() + 86400000));
    const dayAfter = localISO(new Date(Date.now() + 2 * 86400000));
    const seeded = [
      {
        id: 'enq-sample-1',
        isSampleDemo: true,
        name: '[Sample Demo] Bah K. Syiem',
        phone: '9863000111',
        stage: 'Visit booked',
        propertyIds: ['lariti-4150-urgent', 'mawkasiang-10000'],
        visitDate: tomorrow,
        visitSlot: '10:00 AM – 11:30 AM',
        budgetLakh: 45,
        followUpDate: tomorrow,
        notes: 'Sample demo enquiry — interested in flat residential plots near Lariti.',
        createdAt: '2026-12-07T09:30:00Z',
        updatedAt: '2026-12-08T08:00:00Z',
        enquiryCount: 1,
        history: [{ at: '2026-12-07T09:30:00Z', note: 'Booked sample site visit for 2 Lariti/Mawkasiang plots.' }]
      },
      {
        id: 'enq-sample-2',
        isSampleDemo: true,
        name: '[Sample Demo] Kong R. Kharlukhi',
        phone: '9436000222',
        stage: 'Negotiating',
        propertyIds: ['siejiong-5000'],
        visitDate: dayAfter,
        visitSlot: '2:30 PM – 4:00 PM',
        budgetLakh: 36,
        followUpDate: dayAfter,
        notes: 'Sample demo enquiry — discussing ₹750/sq ft rate in Siejiong.',
        createdAt: '2026-12-06T14:15:00Z',
        updatedAt: '2026-12-07T16:40:00Z',
        enquiryCount: 1,
        history: [{ at: '2026-12-06T14:15:00Z', note: 'Sample enquiry for Siejiong 5,000 sq ft.' }]
      },
      {
        id: 'enq-sample-3',
        isSampleDemo: true,
        name: '[Sample Demo] M. Nongrum',
        phone: '8787000333',
        stage: 'New',
        propertyIds: ['mawpat-nazareth-3200'],
        visitDate: '',
        visitSlot: '',
        budgetLakh: 32,
        followUpDate: '',
        notes: 'Sample demo enquiry — asked about roadside access near New Nazareth Hospital.',
        createdAt: '2026-12-08T06:10:00Z',
        updatedAt: '2026-12-08T06:10:00Z',
        enquiryCount: 1,
        history: [{ at: '2026-12-08T06:10:00Z', note: 'Submitted online sample enquiry.' }]
      }
    ];
    writeJSON(KEYS.enquiries, seeded);
    return seeded;
  }

  function getEnquiries() {
    return seedSampleEnquiries();
  }

  function addOrMergeEnquiry({ name, phone, propertyIds = [], visitDate = '', visitSlot = '', notes = '', budgetLakh = '', stage = '' }) {
    const cleanPhone = normalizePhone(phone);
    const all = getEnquiries();
    const now = new Date().toISOString();
    const existing = all.find((e) => normalizePhone(e.phone) === cleanPhone);

    if (existing) {
      const mergedProps = Array.from(new Set([...(existing.propertyIds || []), ...propertyIds]));
      existing.propertyIds = mergedProps;
      if (name && !existing.isSampleDemo) existing.name = name;
      if (visitDate) existing.visitDate = visitDate;
      if (visitSlot) existing.visitSlot = visitSlot;
      if (budgetLakh) existing.budgetLakh = Number(budgetLakh);
      if (notes) existing.notes = existing.notes ? `${existing.notes}\n• ${notes}` : notes;
      if (visitDate && existing.stage === 'New') existing.stage = 'Visit booked';
      existing.updatedAt = now;
      existing.enquiryCount = (existing.enquiryCount || 1) + 1;
      existing.history = existing.history || [];
      existing.history.unshift({
        at: now,
        note: `Repeat enquiry merged (${mergedProps.length} properties${visitDate ? `, visit ${visitDate} ${visitSlot}` : ''})`
      });
      writeJSON(KEYS.enquiries, all);
      return { record: existing, merged: true };
    }

    const record = {
      id: 'enq-' + Date.now(),
      isSampleDemo: false,
      name: String(name || '').trim(),
      phone: cleanPhone,
      stage: stage || (visitDate ? 'Visit booked' : 'New'),
      propertyIds: Array.from(new Set(propertyIds)),
      visitDate,
      visitSlot,
      budgetLakh: budgetLakh ? Number(budgetLakh) : '',
      followUpDate: visitDate || '',
      notes: String(notes || '').trim(),
      createdAt: now,
      updatedAt: now,
      enquiryCount: 1,
      history: [{ at: now, note: visitDate ? `Visit requested for ${visitDate} (${visitSlot})` : 'Enquiry submitted' }]
    };
    all.unshift(record);
    writeJSON(KEYS.enquiries, all);
    return { record, merged: false };
  }

  function updateEnquiry(id, patch) {
    const all = getEnquiries();
    const idx = all.findIndex((e) => e.id === id);
    if (idx === -1) return null;
    all[idx] = { ...all[idx], ...patch, updatedAt: new Date().toISOString() };
    writeJSON(KEYS.enquiries, all);
    return all[idx];
  }

  function resetDemoData() {
    localStorage.removeItem(KEYS.overrides);
    localStorage.removeItem(KEYS.added);
    localStorage.removeItem(KEYS.enquiries);
    seedSampleEnquiries();
  }

  /* ─── Motion Preference ─── */
  function isMotionOff() {
    return localStorage.getItem(KEYS.motionOff) === '1';
  }

  function setMotionOff(off) {
    localStorage.setItem(KEYS.motionOff, off ? '1' : '0');
    document.documentElement.classList.toggle('motion-off', off);
    window.dispatchEvent(new CustomEvent('pv:motion-toggled', { detail: { off } }));
  }

  return {
    KEYS,
    normalizePhone,
    isValidIndianMobile,
    getAllProperties,
    getPropertyById,
    updatePropertyOverride,
    addNewProperty,
    getShortlist,
    isShortlisted,
    toggleShortlist,
    getEnquiries,
    addOrMergeEnquiry,
    updateEnquiry,
    resetDemoData,
    isMotionOff,
    setMotionOff
  };
})();
