/* Plot Vista Shillong — LocalStorage Persistence, Live Desk Sync & Phone-Merged Enquiries */
window.PV_STORE = (() => {
  const KEYS = {
    overrides: 'pv_overrides_v1',
    added: 'pv_added_v1',
    shortlist: 'pv_shortlist_v1',
    recent: 'pv_recent_v1',
    enquiries: 'pv_enquiries_v1',
    motionOff: 'pv_motion_off',
    noticeDismissed: 'pv_notice_dismissed'
  };

  function parseNumericPriceInput(str, areaSqft) {
    const raw = String(str || '').trim().toLowerCase();
    const numMatch = raw.replace(/,/g, '').match(/(\d+(?:\.\d+)?)/);
    if (!numMatch) return { totalPriceINR: null, ratePerSqftINR: null };
    const n = parseFloat(numMatch[1]);
    if (isNaN(n)) return { totalPriceINR: null, ratePerSqftINR: null };
    if (raw.includes('sq') || raw.includes('/ft') || raw.includes('shi')) {
      const rate = Math.round(n);
      const total = areaSqft ? Math.round(rate * Number(areaSqft)) : null;
      return { totalPriceINR: total, ratePerSqftINR: rate };
    }
    if (raw.includes('cr')) {
      const total = Math.round(n * 10000000);
      const rate = areaSqft ? Math.round(total / Number(areaSqft)) : null;
      return { totalPriceINR: total, ratePerSqftINR: rate };
    }
    if (raw.includes('lakh') || raw.includes('lac') || raw.includes('lkh')) {
      const total = Math.round(n * 100000);
      const rate = areaSqft ? Math.round(total / Number(areaSqft)) : null;
      return { totalPriceINR: total, ratePerSqftINR: rate };
    }
    if (n >= 100000) {
      return { totalPriceINR: Math.round(n), ratePerSqftINR: areaSqft ? Math.round(n / Number(areaSqft)) : null };
    }
    return { totalPriceINR: areaSqft ? Math.round(n * Number(areaSqft)) : null, ratePerSqftINR: Math.round(n) };
  }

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
    const areaSqft = prop.areaSqft ? Number(prop.areaSqft) : null;
    const parsedPrice = parseNumericPriceInput(prop.priceDisplay, areaSqft);
    const totalPriceINR = prop.totalPriceINR !== undefined && prop.totalPriceINR !== null && prop.totalPriceINR !== ''
      ? Number(prop.totalPriceINR)
      : parsedPrice.totalPriceINR;
    const ratePerSqftINR = prop.ratePerSqftINR !== undefined && prop.ratePerSqftINR !== null && prop.ratePerSqftINR !== ''
      ? Number(prop.ratePerSqftINR)
      : parsedPrice.ratePerSqftINR;

    const record = {
      id: slug,
      slug,
      code: 'desk-' + Date.now().toString().slice(-5),
      postType: 'desk',
      instagramUrl: window.PV_DATA.agency.instagramUrl,
      date: new Date().toISOString().slice(0, 10),
      views: prop.views !== undefined && prop.views !== '' ? Number(prop.views) : null,
      viewsDate: prop.views ? 'Entered on Owner’s Desk' : 'Added via Owner’s Desk',
      type: prop.type || 'plot',
      listingMode: prop.listingMode || 'sale',
      title: prop.title,
      locationRaw: prop.locationRaw || prop.locality,
      locality: prop.locality || 'Mawkasiang / Lariti',
      landmark: prop.landmark || prop.locality || 'Shillong',
      areaDisplay: prop.areaDisplay || (areaSqft ? `${areaSqft.toLocaleString('en-IN')} sq ft` : 'Size on request'),
      areaSqft,
      priceDisplay: prop.priceDisplay || 'Price on request',
      totalPriceINR,
      ratePerSqftINR,
      rateRangeINR: null,
      soldInPlots: Boolean(prop.soldInPlots),
      minPlotSqft: prop.soldInPlots ? (Number(prop.minPlotSqft) || 3000) : null,
      maxEstimateSqft: prop.soldInPlots && areaSqft ? Math.max(areaSqft, 12000) : null,
      negotiable: Boolean(prop.negotiable),
      urgent: Boolean(prop.urgent),
      khasiNotes: '',
      englishNotes: prop.englishNotes || 'Added via Plot Vista Shillong Owner’s Desk.',
      status: prop.status || 'available',
      featured: Boolean(prop.featured),
      ownerPhone: prop.ownerPhone || '',
      titleNote: prop.titleNote || '',
      roadWidth: prop.roadWidth || '',
      images: prop.photoDataUrl ? [{ w960: prop.photoDataUrl, w480: prop.photoDataUrl }] : []
    };
    added.unshift(record);
    writeJSON(KEYS.added, added);
    return record;
  }

  /* ─── Recently Viewed ─── */
  function getRecentlyViewed() {
    return readJSON(KEYS.recent, []);
  }

  function addRecentlyViewed(id) {
    if (!id) return;
    const list = getRecentlyViewed().filter((x) => x !== id);
    list.unshift(id);
    writeJSON(KEYS.recent, list.slice(0, 6));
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
    const nextNonSunday = (startOffsetDays) => {
      const d = new Date(Date.now() + startOffsetDays * 86400000);
      if (d.getDay() === 0) d.setDate(d.getDate() + 1);
      return d;
    };
    const visit1Date = nextNonSunday(1);
    const visit2Date = nextNonSunday(visit1Date.getDay() === 6 ? 3 : 2);
    if (visit2Date.getDay() === 0) visit2Date.setDate(visit2Date.getDate() + 1);
    const tomorrow = localISO(visit1Date);
    const dayAfter = localISO(visit2Date);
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

  function addOrMergeEnquiry({ name, phone, propertyIds = [], visitDate = '', visitSlot = '', notes = '', budgetLakh = '', stage = '', leadType = 'buyer', sellerListing = null, eligibilityChecked = false }) {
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
      if (leadType === 'seller') existing.leadType = 'seller';
      if (sellerListing) existing.sellerListing = sellerListing;
      if (notes) existing.notes = existing.notes ? `${existing.notes}\n• ${notes}` : notes;
      if (visitDate && existing.stage === 'New') existing.stage = 'Visit booked';
      existing.updatedAt = now;
      existing.enquiryCount = (existing.enquiryCount || 1) + 1;
      existing.history = existing.history || [];
      existing.history.unshift({
        at: now,
        note: leadType === 'seller'
          ? `Seller property request merged (${sellerListing?.locality || 'Shillong'})`
          : `Repeat enquiry merged (${mergedProps.length} properties${visitDate ? `, visit ${visitDate} ${visitSlot}` : ''})`
      });
      writeJSON(KEYS.enquiries, all);
      return { record: existing, merged: true };
    }

    const record = {
      id: 'enq-' + Date.now(),
      isSampleDemo: false,
      leadType: leadType || 'buyer',
      sellerListing: sellerListing || null,
      eligibilityChecked: Boolean(eligibilityChecked),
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
      history: [{
        at: now,
        note: leadType === 'seller'
          ? `Seller request submitted (${sellerListing?.locality || 'Shillong'})`
          : (visitDate ? `Visit requested for ${visitDate} (${visitSlot})` : 'Enquiry submitted')
      }]
    };
    all.unshift(record);
    writeJSON(KEYS.enquiries, all);
    return { record, merged: false };
  }

  function addSellerRequest({ name, phone, locality, type = 'plot', listingMode = 'sale', areaDisplay = '', areaSqft = null, priceDisplay = '', landmark = '', notes = '' }) {
    const sellerListing = {
      title: `${locality} ${type === 'shop' ? 'Shop' : type === 'house' ? 'House' : 'Plot'} — ${areaDisplay || 'Submitted by owner'}`,
      locality,
      locationRaw: locality,
      landmark: landmark || locality,
      type,
      listingMode,
      areaDisplay,
      areaSqft: areaSqft ? Number(areaSqft) : null,
      priceDisplay: priceDisplay || 'Price on request',
      englishNotes: notes || 'Submitted via Request to Sell Your Property form (to be verified with owner).'
    };
    const summaryNote = `[Seller Request] ${type} in ${locality} (${areaDisplay || 'size TBD'}, ${priceDisplay || 'rate TBD'})${notes ? ' — ' + notes : ''}`;
    return addOrMergeEnquiry({
      name,
      phone,
      propertyIds: [],
      notes: summaryNote,
      stage: 'New',
      leadType: 'seller',
      sellerListing
    });
  }

  function publishSellerLeadToListing(enqId) {
    const all = getEnquiries();
    const enq = all.find((e) => e.id === enqId);
    if (!enq || !enq.sellerListing) return null;
    const s = enq.sellerListing;
    const created = addNewProperty({
      title: s.title,
      locality: s.locality,
      locationRaw: s.locationRaw,
      landmark: s.landmark,
      type: s.type,
      listingMode: s.listingMode,
      areaSqft: s.areaSqft,
      areaDisplay: s.areaDisplay,
      priceDisplay: s.priceDisplay,
      englishNotes: s.englishNotes,
      ownerPhone: enq.phone
    });
    updateEnquiry(enqId, {
      propertyIds: Array.from(new Set([...(enq.propertyIds || []), created.id])),
      publishedListingId: created.id
    });
    return created;
  }

  function deleteEnquiry(id) {
    const all = getEnquiries().filter((e) => e.id !== id);
    writeJSON(KEYS.enquiries, all);
    return true;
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
    parseNumericPriceInput,
    getAllProperties,
    getPropertyById,
    updatePropertyOverride,
    addNewProperty,
    getShortlist,
    isShortlisted,
    toggleShortlist,
    getRecentlyViewed,
    addRecentlyViewed,
    getEnquiries,
    addOrMergeEnquiry,
    addSellerRequest,
    publishSellerLeadToListing,
    updateEnquiry,
    deleteEnquiry,
    resetDemoData,
    isMotionOff,
    setMotionOff
  };
})();
