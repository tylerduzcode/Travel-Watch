// Demonstration data for TravelWatch. Every item here except the Sagrada Família
// tracker is made up (demo: true) and is labelled "Demo data" in the interface.
(function () {
  function rng(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const pad = (n) => String(n).padStart(2, '0');
  const iso = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());

  // A price walk that ends exactly at `end`, with a few sharp moves like real fares.
  function history(seed, days, start, end, vol) {
    const r = rng(seed);
    const today = new Date(); today.setHours(12, 0, 0, 0);
    const pts = [];
    let p = start;
    for (let i = 0; i < days; i++) {
      p += (r() - 0.5) * vol + (start - p) * 0.05;
      if (r() < 0.05) p += (r() - 0.45) * vol * 4;
      pts.push(p);
    }
    const drift = end - pts[pts.length - 1];
    return pts.map((v, i) => {
      const d = new Date(today); d.setDate(d.getDate() - (days - 1 - i));
      return { d: iso(d), p: Math.max(1, Math.round(v + drift * (i / (days - 1)))) };
    });
  }

  const trips = [
    { id: 'bcn', name: 'Barcelona over New Year', place: 'Barcelona, Spain', from: '2026-12-26', to: '2027-01-02', budget: 2600, travellers: 1,
      extras: [{ label: 'Food and local transport', amount: 420 }, { label: 'Sights and entry tickets (your estimate)', amount: 90 }, { label: 'Travel insurance', amount: 64 }] },
    { id: 'lis', name: 'Lisbon in spring', place: 'Lisbon, Portugal', from: '2027-04-09', to: '2027-04-16', budget: 2200, travellers: 2,
      extras: [{ label: 'Food and local transport', amount: 380 }] },
  ];

  const trackers = [
    { id: 'msp-bcn', kind: 'flight', category: 'Flight', demo: true, trip: 'bcn',
      name: 'Minneapolis to Barcelona', short: 'MSP → BCN',
      destination: 'Barcelona, Spain', place: 'MSP → BCN · 1 stop via AMS',
      date: '2026-12-26', cabin: 'Economy', passengers: 1, carrier: 'Demo carrier',
      target: 750, history: history(11, 90, 905, 784, 24),
      availability: 'Seats available', monitoring: true, notify: true, saved: true, created: '2026-09-06' },
    { id: 'bcn-msp', kind: 'flight', category: 'Flight', demo: true, trip: 'bcn',
      name: 'Barcelona to Minneapolis', short: 'BCN → MSP',
      destination: 'Minneapolis, USA', place: 'BCN → MSP · 1 stop via KEF',
      date: '2027-01-02', cabin: 'Economy', passengers: 1, carrier: 'Demo carrier',
      target: 650, history: history(23, 90, 702, 612, 20),
      availability: 'Seats available', monitoring: true, notify: true, saved: true, created: '2026-09-06' },
    { id: 'casa-verdaguer', kind: 'stay', category: 'Hostel', demo: true, trip: 'bcn',
      name: 'Casa Verdaguer Hostel', short: 'Casa Verdaguer',
      destination: 'Gràcia, Barcelona', place: 'Gràcia, Barcelona',
      checkIn: '2026-12-26', checkOut: '2027-01-02', room: '6-bed mixed dorm, 1 bed',
      rating: 4.7, reviews: 1284, target: 40, history: history(37, 90, 41, 46, 2.2),
      availability: 'Limited · 3 beds left', monitoring: true, notify: true, saved: true, created: '2026-09-08',
      scene: 'courtyard' },
    { id: 'sagrada', kind: 'tickets', category: 'Tickets', demo: false, live: true, trip: 'bcn',
      name: 'Sagrada Família tickets', short: 'Sagrada Família',
      destination: 'Eixample, Barcelona', place: 'Basic entry · 4 dates watched',
      dates: ['2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31'],
      monitoring: true, notify: true, saved: true, created: '2026-11-15' },
    { id: 'park-guell', kind: 'tickets', category: 'Tickets', demo: true, trip: 'bcn',
      name: 'Park Güell timed entry', short: 'Park Güell',
      destination: 'Gràcia, Barcelona', place: 'General entry · 29 Dec, 10:00–12:00',
      dates: ['2026-12-29'], demoStatus: { '2026-12-29': 'limited' }, target: 18, history: history(5, 60, 18, 18, 0),
      availability: 'Limited · morning slots', monitoring: true, notify: false, saved: false, created: '2026-11-20' },
    { id: 'alfama-loft', kind: 'stay', category: 'Apartment', demo: true, trip: 'lis',
      name: 'Alfama rooftop apartment', short: 'Alfama apartment',
      destination: 'Alfama, Lisbon', place: 'Alfama, Lisbon',
      checkIn: '2027-04-09', checkOut: '2027-04-16', room: 'Entire apartment · 1 bedroom',
      rating: 4.9, reviews: 312, target: 110, history: history(51, 90, 121, 128, 5),
      availability: 'Available', monitoring: false, notify: true, saved: true, created: '2026-10-02',
      scene: 'rooftop' },
    { id: 'msp-lis', kind: 'flight', category: 'Flight', demo: true, trip: 'lis',
      name: 'Minneapolis to Lisbon', short: 'MSP → LIS',
      destination: 'Lisbon, Portugal', place: 'MSP → LIS · 1 stop via BOS',
      date: '2027-04-09', cabin: 'Economy', passengers: 2, carrier: 'Demo carrier',
      target: 600, history: history(77, 90, 742, 698, 26),
      availability: 'Seats available', monitoring: true, notify: false, saved: false, created: '2026-10-02' },
  ];

  const hoursAgo = (h) => new Date(Date.now() - h * 3600e3).toISOString();
  const notifications = [
    { id: 'n1', tracker: 'bcn-msp', type: 'drop', demo: true, at: hoursAgo(2), read: false,
      title: 'BCN → MSP dropped $38', body: 'Now $612, below your $650 target. Lowest price in 90 days.' },
    { id: 'n2', tracker: 'casa-verdaguer', type: 'availability', demo: true, at: hoursAgo(20), read: false,
      title: 'Casa Verdaguer: 3 beds left', body: 'Availability for 26 Dec – 2 Jan is getting low.' },
    { id: 'n3', tracker: 'msp-bcn', type: 'prediction', demo: true, at: hoursAgo(30), read: true,
      title: 'MSP → BCN likely to rise', body: 'Fares on this route usually climb in the last 3 weeks before departure.' },
    { id: 'n4', tracker: 'alfama-loft', type: 'system', demo: true, at: hoursAgo(70), read: true,
      title: 'Monitoring paused for Alfama apartment', body: 'You paused monitoring. Prices are not being checked.' },
  ];

  window.DEMO = { trips, trackers, notifications, history, iso };
})();
