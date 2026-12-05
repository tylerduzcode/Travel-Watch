// Travel data providers. Each adapter turns one source into the same result shape, so the
// search page, trackers and monitoring never need to know where a result came from.
//
// Result shape (fields depend on category):
//   { id, cat: 'flight'|'train'|'bus'|'stay'|'attraction', provider, mode: 'live'|'cached'|'demo',
//     title, operator, from, to, dep, arr, depTz, arrTz, durMin, transfers, legs[], price (number or null),
//     priceNote, baggage, bookUrl, bookLabel, image, imageCredit, rating, reviews, type, room, nightly, total,
//     nights, availability, location, desc, dates[], times[], officialUrl, matchKey, params }
//
// Modes: live   = fetched from the provider for this search
//        cached = the provider's own cache of earlier searches (for example Travelpayouts)
//        demo   = generated sample data, never a real price
(function () {
  const FN = '/.netlify/functions/providers';
  const TRANSITOUS = 'https://api.transitous.org/api';
  const UA_NOTE = 'TravelWatch (https://github.com/tylerduzcode/Travel-Watch)';

  /* ---------- helpers ---------- */
  const pad = (n) => String(n).padStart(2, '0');
  const iso = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  // "2026-12-15T06:30:00Z" in Europe/Prague -> "2026-12-15 07:30"
  function toLocal(isoUtc, tz) {
    try {
      const f = new Intl.DateTimeFormat('en-CA', { timeZone: tz || 'UTC', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
      const o = Object.fromEntries(f.formatToParts(new Date(isoUtc)).map((x) => [x.type, x.value]));
      return `${o.year}-${o.month}-${o.day} ${o.hour}:${o.minute}`;
    } catch (e) { return isoUtc.slice(0, 16).replace('T', ' '); }
  }
  // Google photo URLs end in a size option (=s10000 is the 3000-4000px original). Ask for a 1024px version.
  const gPhoto = (im) => {
    const u = im && (im.original_image || im.thumbnail);
    if (!u) return null;
    return /googleusercontent\.com/.test(u) ? u.replace(/=[^/=]*$/, '') + '=w1024-h683-k-no' : u;
  };
  // Google Hotels doesn't say which room the lowest rate is for, so room types come from the property description.
  const roomsOf = (type, desc) => {
    if (type === 'Apartment') return { room: 'Entire place', rooms: ['Entire place'] };
    if (type === 'Hotel') return { room: 'Private room', rooms: ['Private room'] };
    const dorm = /dorm|shared room|bunk/i.test(desc), priv = /private|double|twin|(?:&|and) rooms/i.test(desc);
    if (dorm && priv) return { room: 'Dorms and private rooms', rooms: ['Dorm bed', 'Private room'] };
    if (dorm) return { room: 'Dorm beds', rooms: ['Dorm bed'] };
    return { room: '', rooms: [] };
  };
  const nightsBetween = (a, b) => Math.max(1, Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 864e5));
  function hash(s) { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { let s = seed || 1; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
  async function getJSON(url, opts) {
    const res = await fetch(url, opts);
    let body = null;
    try { body = await res.json(); } catch (e) { /* not JSON */ }
    if (!res.ok) { const err = new Error((body && (body.error || body.message)) || 'HTTP ' + res.status); err.status = res.status; throw err; }
    return body;
  }
  // Keyed providers go through the Netlify function, which adds the secret key server-side.
  const viaProxy = (p, params) => getJSON(FN + '?' + new URLSearchParams(Object.assign({ p }, params)));

  /* ---------- provider status (which keys the server has) ---------- */
  let statusPromise = null;
  function status(force) {
    if (!statusPromise || force) {
      statusPromise = getJSON(FN + '?p=status').then((s) => Object.assign({ proxy: true }, s)).catch(() => ({ proxy: false }));
    }
    return statusPromise;
  }

  /* ---------- Transitous (trains and buses: live timetables, no fares) ---------- */
  const OPERATOR_NAMES = [
    [/^Ceske Drahy$/i, 'České dráhy'], [/^OEBB.*/i, 'ÖBB'], [/^Österreichische Bundesbahnen/i, 'ÖBB'], [/^FlixBus.*/i, 'FlixBus'], [/^M[ÁA]V.*/i, 'MÁV'],
    [/^DB Fernverkehr.*/i, 'Deutsche Bahn'], [/^RegioJet.*/i, 'RegioJet'], [/^SNCF.*/i, 'SNCF'], [/^Trenitalia.*/i, 'Trenitalia'],
  ];
  const cleanOp = (n) => { const s = String(n || '').trim(); const hit = OPERATOR_NAMES.find(([re]) => re.test(s)); return hit ? hit[1] : s.replace(/\s*\(Data from:.*\)$/, ''); };
  const LOCAL = new Set(['WALK', 'BIKE', 'CAR', 'SUBWAY', 'TRAM', 'FERRY', 'AIRPLANE', 'CABLE_CAR', 'FUNICULAR', 'AERIAL_LIFT', 'ODM', 'FLEX']);
  const RAILISH = /RAIL|TRAIN|METRO/;
  const geoCache = new Map();
  async function geocode(text) {
    const key = text.trim().toLowerCase();
    if (geoCache.has(key)) return geoCache.get(key);
    const list = await getJSON(`${TRANSITOUS}/v1/geocode?text=${encodeURIComponent(text)}`);
    if (!list || !list.length) throw new Error(`Could not find “${text}”.`);
    const hit = list.find((x) => x.type === 'PLACE') || list[0];
    const out = { name: hit.name, lat: hit.lat, lon: hit.lon, tz: hit.tz, country: hit.country };
    geoCache.set(key, out);
    return out;
  }

  function mainLegs(it) {
    return it.legs.filter((l) => {
      if (l.mode === 'WALK') return false;
      const mins = (new Date(l.endTime) - new Date(l.startTime)) / 6e4;
      if (l.mode === 'COACH' || /HIGHSPEED|LONG_DISTANCE|NIGHT_RAIL/.test(l.mode)) return true;
      if (LOCAL.has(l.mode)) return false;
      return mins >= 35; // regional trains and intercity buses; skips short city hops
    });
  }

  // Rough fare ranges in USD, by type of service. No free API publishes European train and bus fares,
  // so these are clearly labelled estimates; the real fare is on the operator's site or Omio.
  const LOWCOST = /flix|regiojet|leo ?express|westbahn|arriva|blablacar|ouigo|iryo|avlo|italo|alsa|eurolines|student agency|nightjet/i;
  const kmBetween = (p, q) => {
    if (!p || !q || p.lat == null || q.lat == null) return 0;
    const r = Math.PI / 180, dLat = (q.lat - p.lat) * r, dLon = (q.lon - p.lon) * r;
    const x = Math.sin(dLat / 2) ** 2 + Math.cos(p.lat * r) * Math.cos(q.lat * r) * Math.sin(dLon / 2) ** 2;
    return 12742 * Math.asin(Math.sqrt(x));
  };
  function fareEstimate(legs) {
    let lo = 0, hi = 0;
    for (const l of legs) {
      const km = kmBetween(l.from, l.to) * 1.25; // tracks and roads are longer than a straight line
      const op = String(l.agencyName || '');
      if (/NIGHT_RAIL/.test(l.mode)) { lo += 30 + km * 0.03; hi += 90 + km * 0.12; }
      else if (LOWCOST.test(op) || l.mode === 'COACH') { lo += Math.max(7, 3 + km * 0.03); hi += 8 + km * 0.09; }
      else if (/HIGHSPEED|LONG_DISTANCE/.test(l.mode)) { lo += Math.max(10, 5 + km * 0.045); hi += 10 + km * 0.22; }
      else { lo += 2 + km * 0.11; hi += 4 + km * 0.17; } // regional trains and buses: fixed fares, no advance deals
    }
    const round = (n) => Math.max(5, Math.round(n / 5) * 5 || 5);
    return { lo: round(lo), hi: Math.max(round(lo) + 5, round(hi)) };
  }
  const slug = (t) => String(t || '').split(',')[0].normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const omioUrl = (kind, from, to) => `https://www.omio.com/${kind === 'bus' ? 'buses' : 'trains'}/${slug(from)}/${slug(to)}`;

  async function planDay(from, to, date, modes) {
    const url = `${TRANSITOUS}/v5/plan?` + new URLSearchParams({
      fromPlace: `${from.lat},${from.lon}`, toPlace: `${to.lat},${to.lon}`, time: `${date}T03:00:00Z`,
      numItineraries: '14', searchWindow: '64800', transitModes: modes, directModes: 'WALK', maxPreTransitTime: '1500', maxPostTransitTime: '1500',
    });
    const j = await getJSON(url);
    return j.itineraries || [];
  }

  const transitous = {
    id: 'transitous', name: 'Transitous', mode: 'live', cats: ['train', 'bus'], needsKey: false,
    covers: 'Train and bus timetables across Europe and beyond (schedules, operators such as FlixBus, RegioJet and national railways, transfers). Fares shown are estimates.',
    cost: 'Free, run by volunteers for open-source, non-commercial apps. About 720 journey searches a day is the stated limit for heavy use.',
    url: 'https://transitous.org/api/', attribution: 'https://transitous.org/sources/',
    // Trains tab: trains and long-distance buses side by side. Buses tab: buses only.
    // Round trips search the return day the other way round too.
    async search(cat, q) {
      const [a, b] = await Promise.all([geocode(q.from), geocode(q.to)]);
      const dirs = [{ dir: 'out', a, b, date: q.date, from: q.from, to: q.to }];
      if (q.trip === 'round' && q.ret) dirs.push({ dir: 'ret', a: b, b: a, date: q.ret, from: q.to, to: q.from });
      const modeSets = cat === 'bus' ? ['COACH,BUS,SUBWAY,TRAM'] : ['RAIL,SUBWAY,TRAM,BUS', 'COACH,BUS,SUBWAY,TRAM'];
      // Transitous refuses bursts of requests, so ask two at a time and retry a refused one once.
      const tasks = dirs.flatMap((d) => modeSets.map((m) => async () => {
        try { return { d, its: await planDay(d.a, d.b, d.date, m) }; }
        catch (e) { await new Promise((r) => setTimeout(r, 1500)); return { d, its: await planDay(d.a, d.b, d.date, m) }; }
      }));
      const jobs = [];
      let lastErr = null;
      for (let i = 0; i < tasks.length; i += 2) {
        for (const r of await Promise.allSettled(tasks.slice(i, i + 2).map((t) => t()))) {
          if (r.status === 'fulfilled') jobs.push(r.value); else lastErr = r.reason;
        }
      }
      if (!jobs.length && lastErr) throw lastErr;
      const seen = new Set();
      const results = [];
      for (const { d, its } of jobs) {
        for (const it of its) {
          const legs = mainLegs(it);
          if (!legs.length) continue;
          const first = legs[0], last = legs[legs.length - 1];
          const isBus = legs.some((l) => l.mode === 'COACH' || l.mode === 'BUS');
          const isRail = legs.some((l) => RAILISH.test(l.mode));
          if (cat === 'bus' && isRail) continue;
          if (toLocal(first.startTime, first.from.tz || d.a.tz).slice(0, 10) !== d.date) continue;
          const sig = legs.map((l) => (l.tripShortName || l.routeShortName || l.mode) + '@' + l.startTime).join('>');
          if (seen.has(sig)) continue;
          seen.add(sig);
          const ops = [...new Set(legs.map((l) => cleanOp(l.agencyName)).filter(Boolean))];
          const durMin = Math.round((new Date(last.endTime) - new Date(first.startTime)) / 6e4);
          const vehicle = isBus && isRail ? 'mixed' : isRail ? 'train' : 'bus';
          const est = fareEstimate(legs);
          results.push({
            id: 'tr-' + hash(sig).toString(36), cat, dir: d.dir, vehicle, provider: 'transitous', mode: 'live',
            title: legs.map((l) => l.tripShortName || l.routeShortName).filter(Boolean).join(' + ') || ops.join(' + '),
            operator: ops.join(' + '), from: first.from.name, to: last.to.name,
            dep: first.startTime, arr: last.endTime,
            depLocal: toLocal(first.startTime, first.from.tz || d.a.tz), arrLocal: toLocal(last.endTime, last.to.tz || d.b.tz),
            durMin, transfers: legs.length - 1, mixed: isBus && isRail,
            legs: legs.map((l) => ({ mode: l.mode, operator: cleanOp(l.agencyName), line: l.tripShortName || l.routeShortName || '', from: l.from.name, to: l.to.name, dep: toLocal(l.startTime, l.from.tz), arr: toLocal(l.endTime, l.to.tz) })),
            price: est.lo, priceHi: est.hi, priceEst: true, priceNote: 'Estimated fare, per traveller',
            bookUrl: first.agencyUrl || null, bookLabel: ops[0] ? `${ops[0]} website` : 'Operator website',
            compareUrl: omioUrl(vehicle === 'bus' ? 'bus' : 'train', d.a.name || d.from, d.b.name || d.to),
            matchKey: sig, params: { from: d.from, to: d.to, date: d.date },
          });
        }
      }
      results.sort((x, y) => x.depLocal.localeCompare(y.depLocal));
      return { results, meta: { fromName: a.name, toName: b.name } };
    },
  };

  /* ---------- Wikipedia + Wikidata (attractions with real photos and official websites) ---------- */
  // Keep places people visit; drop clubs, universities, municipalities, lists, logos and flags.
  const VISIT = /\b(basilica|cathedral|church|chapel|abbey|monastery|temple|mosque|synagogue|museum|gallery|park|garden|palace|castle|fortress|citadel|tower|monument|memorial|landmark|building by|building in|house|mansion|villa|opera|concert hall|theatre|theater|zoo|aquarium|market|square|plaza|hill|viewpoint|beach|bridge|old town|historic|quarter|fountain|stadium|amusement|cemetery|library|observatory|lighthouse|harbou?r|waterfront|promenade|boulevard|island|lake|canal)\b/i;
  const NOT = /\b(university|college|school|municipality|football club|team|party|parliament|organization|organisation|company|list of|rapid transit|metro line|tournament|state in|district of|station|indoor arena|sporting arena|demolished|former)\b/i;
  const wikipedia = {
    id: 'wikipedia', name: 'Wikipedia', mode: 'live', cats: ['attraction'], needsKey: false,
    covers: 'Attractions near a destination, ranked by Wikipedia relevance, with photos from Wikimedia Commons and official websites from Wikidata. No ticket prices or times.',
    cost: 'Free, no key. Photos keep their Wikimedia Commons licences.',
    url: 'https://www.mediawiki.org/wiki/API:Main_page',
    async search(cat, q) {
      const place = await geocode(q.to);
      const api = 'https://en.wikipedia.org/w/api.php?origin=*&format=json&';
      const j = await getJSON(api + new URLSearchParams({
        action: 'query', generator: 'search', gsrsearch: `${(q.term || '').replace(/[^\p{L}\p{N} '-]/gu, ' ').trim()} nearcoord:9km,${place.lat},${place.lon}`.trim(), gsrlimit: '50',
        prop: 'pageimages|description|pageprops|info', piprop: 'thumbnail', pithumbsize: '640', pilimit: '50', inprop: 'url', ppprop: 'wikibase_item',
      }));
      const pages = Object.values((j.query && j.query.pages) || {})
        .filter((p) => p.thumbnail && !/\.svg|logo|flag_of|coat_of_arms|crest/i.test(p.thumbnail.source) && !NOT.test(`${p.title} ${p.description || ''}`) && (q.term || VISIT.test(`${p.title} ${p.description || ''}`)))
        .sort((x, y) => x.index - y.index).slice(0, 24)
        .map((p) => ({ p, views: 1000 - p.index }));
      // Official websites (Wikidata P856) for the top results.
      const ids = pages.map((x) => x.p.pageprops && x.p.pageprops.wikibase_item).filter(Boolean);
      let sites = {};
      if (ids.length) {
        try {
          const wd = await getJSON('https://www.wikidata.org/w/api.php?origin=*&format=json&' + new URLSearchParams({ action: 'wbgetentities', ids: ids.join('|'), props: 'claims' }));
          for (const [id, ent] of Object.entries(wd.entities || {})) {
            const c = ent.claims && ent.claims.P856 && ent.claims.P856[0];
            if (c && c.mainsnak && c.mainsnak.datavalue) sites[id] = c.mainsnak.datavalue.value;
          }
        } catch (e) { sites = {}; }
      }
      const results = pages.map(({ p, views }) => {
        const qid = p.pageprops && p.pageprops.wikibase_item;
        return {
          id: 'wp-' + p.pageid, cat: 'attraction', provider: 'wikipedia', mode: 'live',
          title: p.title, desc: p.description || '', location: place.name,
          image: p.thumbnail.source, imageCredit: { label: 'Wikimedia Commons', url: p.fullurl },
          officialUrl: sites[qid] || null, infoUrl: p.fullurl, popularity: views,
          price: null, priceNote: 'See official site', times: [], dates: [],
          matchKey: 'wp:' + p.pageid, params: { to: q.to },
        };
      });
      return { results, meta: { place: place.name } };
    },
  };

  /* ---------- SerpApi: Google Flights and Google Hotels (needs SERPAPI_KEY) ---------- */
  const serpFlights = {
    id: 'serpapi-flights', name: 'Google Flights via SerpApi', mode: 'live', cats: ['flight'], needsKey: true, keyName: 'SERPAPI_KEY', statusKey: 'serpapi',
    covers: 'Live flight prices, airlines, times, stops, baggage notes and Google’s price history and typical price range for the route.',
    cost: 'Free plan: 250 searches a month. Paid plans start around $25 a month. Sign up at serpapi.com, no approval needed.',
    url: 'https://serpapi.com/google-flights-api',
    async search(cat, q) {
      if (q.trip === 'multi') {
        const legs = resolveLegs(q.legs);
        const j = await viaProxy('serpapi', multiParams(legs, q));
        return { results: serpFlightList(j, q, 0), meta: {} };
      }
      const from = Places.airport(q.from), to = Places.airport(q.to);
      if (!from || !to) throw new Error('Pick airports from the list (for example “Prague (PRG)”).');
      const j = await viaProxy('serpapi', {
        engine: 'google_flights', departure_id: from.code, arrival_id: to.code, outbound_date: q.date,
        ...(q.trip === 'round' && q.ret ? { return_date: q.ret, type: '1' } : { type: '2' }),
        adults: String(q.adults || 1), currency: 'USD', hl: 'en',
      });
      const results = serpFlightList(j, q, null);
      const pi = j.price_insights || null;
      const insights = pi ? {
        lowest: pi.lowest_price, level: pi.price_level, range: pi.typical_price_range,
        history: (pi.price_history || []).map(([ts, p]) => ({ d: iso(new Date(ts * 1000)), p })),
      } : null;
      return { results, meta: { insights } };
    },
    // Multi-city: flights for the next leg after the one picked in r. Costs one SerpApi search.
    async next(r) {
      const q = r.params;
      const legs = resolveLegs(q.legs);
      const j = await viaProxy('serpapi', Object.assign(multiParams(legs, q), { departure_token: r.multi.token }));
      return serpFlightList(j, q, r.multi.leg + 1);
    },
  };

  // Multi-city legs: each needs a known airport and a date, in order.
  function resolveLegs(legs) {
    if (!legs || legs.length < 2) throw new Error('Add at least two flights.');
    return legs.map((l, i) => {
      const a = Places.airport(l.from), b = Places.airport(l.to);
      if (!a || !b) throw new Error(`Flight ${i + 1}: pick airports from the list (for example “Rome (FCO)”).`);
      return { a, b, date: l.date };
    });
  }
  const multiParams = (legs, q) => ({
    engine: 'google_flights', type: '3', adults: String(q.adults || 1), currency: 'USD', hl: 'en',
    multi_city_json: JSON.stringify(legs.map((l) => ({ departure_id: l.a.code, arrival_id: l.b.code, date: l.date }))),
  });

  // leg: null for one-way/round trip, otherwise the multi-city leg these options are for.
  function serpFlightList(j, q, leg) {
    const all = [...(j.best_flights || []), ...(j.other_flights || [])];
    const multi = leg != null;
    return all.map((o) => {
      const segs = o.flights || [];
      const first = segs[0] || {}, last = segs[segs.length - 1] || {};
      const nums = segs.map((s) => s.flight_number).join('+');
      const ext = segs.flatMap((s) => s.extensions || []).concat(o.extensions || []);
      const bag = ext.filter((e) => /bag/i.test(e));
      return {
        id: 'gf-' + (multi ? leg + '-' : '') + hash(nums + first.departure_airport?.time).toString(36), cat: 'flight', provider: 'serpapi-flights', mode: 'live',
        title: [...new Set(segs.map((s) => s.airline))].join(' + '), operator: [...new Set(segs.map((s) => s.airline))].join(' + '),
        operatorLogo: o.airline_logo || first.airline_logo, flightNumbers: nums,
        from: `${first.departure_airport?.name || ''} (${first.departure_airport?.id || ''})`, to: `${last.arrival_airport?.name || ''} (${last.arrival_airport?.id || ''})`,
        depLocal: first.departure_airport?.time, arrLocal: last.arrival_airport?.time,
        durMin: o.total_duration, transfers: Math.max(0, segs.length - 1), layovers: (o.layovers || []).map((l) => `${l.id} ${Math.round(l.duration / 60 * 10) / 10}h`),
        price: o.price ?? null, priceNote: multi ? 'Whole trip, per traveller' : q.trip === 'round' ? 'Round trip, per traveller' : 'One way, per traveller',
        baggage: bag.length ? bag.join(' · ') : null, cabin: first.travel_class,
        bookUrl: (j.search_metadata && j.search_metadata.google_flights_url) || 'https://www.google.com/travel/flights', bookLabel: 'Google Flights',
        matchKey: nums, params: { from: q.from, to: q.to, date: q.date, ret: q.ret, trip: q.trip, adults: q.adults, ...(multi ? { legs: q.legs } : {}) },
        ...(multi ? { multi: { leg, token: o.departure_token || null } } : {}),
      };
    }).filter((r) => r.price != null || (multi && leg > 0)); // later legs sometimes come back without a price
  }

  const serpHotels = {
    id: 'serpapi-hotels', name: 'Google Hotels via SerpApi', mode: 'live', cats: ['stay'], needsKey: true, keyName: 'SERPAPI_KEY', statusKey: 'serpapi',
    covers: 'Live hotel, hostel and rental prices with real property photos, ratings and the booking sites offering each rate.',
    cost: 'Uses the same SerpApi key and monthly search allowance as flights.',
    url: 'https://serpapi.com/google-hotels-api',
    async search(cat, q) {
      const j = await viaProxy('serpapi', {
        engine: 'google_hotels', q: q.type === 'hostel' ? `hostels in ${q.to}` : q.to, check_in_date: q.checkIn, check_out_date: q.checkOut,
        adults: String(q.guests || 1), currency: 'USD', hl: 'en', gl: 'us',
      });
      const nights = nightsBetween(q.checkIn, q.checkOut);
      const results = (j.properties || []).map((p) => {
        const text = `${p.name} ${p.description || ''}`;
        const type = /hostel/i.test(text) ? 'Hostel' : p.type === 'vacation rental' ? 'Apartment' : 'Hotel';
        const nightly = p.rate_per_night?.extracted_lowest ?? null;
        const offer = (p.prices || [])[0];
        return {
          id: 'gh-' + hash(p.property_token || p.name).toString(36), cat: 'stay', provider: 'serpapi-hotels', mode: 'live',
          title: p.name, type, ...roomsOf(type, p.description || ''),
          location: q.to, image: gPhoto(p.images?.[0]),
          images: (p.images || []).map(gPhoto).filter(Boolean).slice(0, 10),
          imageCredit: { label: 'Property photo via Google Hotels', url: p.link || null },
          rating: p.overall_rating ?? null, reviews: p.reviews ?? null, stars: p.extracted_hotel_class ?? null,
          nightly, total: p.total_rate?.extracted_lowest ?? (nightly != null ? nightly * nights : null), nights,
          price: nightly, priceNote: 'per night', availability: nightly != null ? 'Available' : 'No rates for these dates',
          bookUrl: offer?.link || p.link || null, bookLabel: offer?.source || 'Property website',
          matchKey: p.property_token || p.name, params: { to: q.to, checkIn: q.checkIn, checkOut: q.checkOut, guests: q.guests, type: q.type },
        };
      }).filter((r) => r.nightly != null);
      return { results, meta: {} };
    },
  };

  /* ---------- Travelpayouts / Aviasales Data API (cached cheapest fares by day) ---------- */
  const travelpayouts = {
    id: 'travelpayouts', name: 'Aviasales data (Travelpayouts)', mode: 'cached', cats: ['flight-calendar'], needsKey: true, keyName: 'TRAVELPAYOUTS_TOKEN', statusKey: 'travelpayouts',
    covers: 'Cheapest fare found per day for a route, from Aviasales’ cache of recent searches (2 to 7 days old). Used for the cheapest-dates strip.',
    cost: 'Free after joining Travelpayouts and the Aviasales program. Prices are cached, not live.',
    url: 'https://support.travelpayouts.com/hc/en-us/articles/203956163',
    async calendar(q) {
      const from = Places.airport(q.from), to = Places.airport(q.to);
      if (!from || !to) return null;
      const j = await viaProxy('travelpayouts', { origin: from.code, destination: to.code, departure_at: q.date.slice(0, 7), group_by: 'departure_at', currency: 'usd' });
      const out = {};
      for (const [day, v] of Object.entries((j && j.data) || {})) out[day] = { p: v.price, airline: v.airline, transfers: v.transfers, link: v.link ? 'https://www.aviasales.com' + v.link : null };
      return out;
    },
  };

  /* ---------- Viator Partner API (attraction tickets; needs VIATOR_API_KEY) ---------- */
  const viator = {
    id: 'viator', name: 'Viator', mode: 'live', cats: ['attraction'], needsKey: true, keyName: 'VIATOR_API_KEY', statusKey: 'viator',
    covers: 'Bookable tours and attraction tickets with from-prices, photos and ratings.',
    cost: 'Free Basic Access key right after joining the Viator affiliate program. Booking access needs approval.',
    url: 'https://docs.viator.com/partner-api/',
    async search(cat, q) {
      const j = await viaProxy('viator', { term: q.term ? `${q.term} ${q.to}` : q.to, from: q.date || '', to: q.dateTo || q.date || '' });
      const list = (j.products && j.products.results) || [];
      const results = list.map((p) => {
        const img = (p.images || [])[0];
        const v = img && (img.variants || []).slice().sort((a, b) => Math.abs(a.width - 640) - Math.abs(b.width - 640))[0];
        const price = p.pricing?.summary?.fromPrice ?? null;
        return {
          id: 'vt-' + p.productCode, cat: 'attraction', provider: 'viator', mode: 'live', title: p.title, desc: (p.description || '').slice(0, 160),
          location: q.to, image: v ? v.url : null, imageCredit: { label: 'Photo via Viator', url: p.productUrl },
          rating: p.reviews?.combinedAverageRating ?? null, reviews: p.reviews?.totalReviews ?? null,
          price, priceNote: 'from, per person', bookUrl: p.productUrl, bookLabel: 'Viator', officialUrl: null,
          times: [], dates: q.date ? [q.date] : [], matchKey: 'vt:' + p.productCode, params: { to: q.to, term: q.term, date: q.date },
        };
      });
      return { results, meta: {} };
    },
  };

  /* ---------- Sagrada Família (live availability, existing integration) ---------- */
  const sagrada = {
    id: 'sagrada-watcher', name: 'Sagrada Watcher', mode: 'live', cats: ['attraction'], needsKey: false,
    covers: 'Sagrada Família basic-entry availability by date, and when sold-out dates reopen.',
    cost: 'Free public feed (CC BY 4.0). Independent of the basilica.',
    url: 'https://www.sagradawatcher.com/availability',
    matches: (q) => /barcelona|sagrada/i.test(`${q.to} ${q.term || ''}`),
  };

  /* ---------- Demo provider (sample data, always labelled) ---------- */
  const DEMO_OPS = {
    flight: ['Demo Air', 'Sample Airways', 'Northwind (demo)', 'Example Jet'],
    train: ['Demo Rail', 'Sample Express', 'Example Railways'],
    bus: ['Demo Coach', 'Sample Bus Lines', 'Example Shuttle'],
  };
  const SPEED = { flight: 750, train: 95, bus: 70 };
  // Demo multi-city: options for one leg, priced for the whole trip like Google Flights does.
  function demoMulti(q, leg, prev) {
    const legs = q.legs || [];
    const l = legs[leg];
    const km = (x) => { const a = Places.airport(x.from), b = Places.airport(x.to); return (a && b && Places.km(a, b)) || 600; };
    const tripBase = legs.reduce((sum, x) => sum + 45 + km(x) * 0.075, 0);
    const r = rng(hash(JSON.stringify(legs) + leg + (prev ? prev.id : '')));
    const a = Places.airport(l.from), b = Places.airport(l.to);
    const dist = km(l);
    const out = [];
    for (let i = 0; i < 7; i++) {
      const transfers = dist > 3000 ? 1 : r() < 0.6 ? 0 : 1;
      const durMin = Math.round((dist / 780) * 60 * (1 + transfers * 0.35) + 45 + r() * 40);
      const depH = 6 + Math.floor(r() * 15), depM = [0, 15, 30, 45][Math.floor(r() * 4)];
      const dep = `${l.date}T${pad(depH)}:${pad(depM)}:00`;
      const arrD = new Date(new Date(dep).getTime() + durMin * 6e4);
      const op = DEMO_OPS.flight[Math.floor(r() * DEMO_OPS.flight.length)];
      const base = prev ? prev.price : tripBase;
      const price = Math.max(40, Math.round((prev ? base * (1 + r() * 0.18) : base * (0.8 + r() * 0.5) * (transfers ? 0.92 : 1))));
      out.push({
        id: `demo-mc-${leg}-${i}-${hash(JSON.stringify(legs) + (prev ? prev.id : ''))}`, cat: 'flight', provider: 'demo', mode: 'demo',
        title: op, operator: op, flightNumbers: `DM ${100 + Math.floor(r() * 899)}`,
        from: a ? `${a.city} (${a.code})` : l.from, to: b ? `${b.city} (${b.code})` : l.to,
        depLocal: dep.replace('T', ' ').slice(0, 16), arrLocal: `${iso(arrD)} ${pad(arrD.getHours())}:${pad(arrD.getMinutes())}`, durMin, transfers,
        price, priceNote: 'Whole trip, per traveller', baggage: r() < 0.5 ? 'Carry-on included · checked bag extra' : 'Personal item only',
        bookUrl: null, bookLabel: 'Demo only', matchKey: `demo:mc:${leg}:${i}`,
        params: { from: q.from, to: q.to, date: q.date, trip: 'multi', adults: q.adults, legs }, multi: { leg, token: 'demo' },
      });
    }
    return out;
  }

  const demo = {
    id: 'demo', name: 'Demo data', mode: 'demo', cats: ['flight', 'train', 'bus', 'stay', 'attraction'], needsKey: false,
    covers: 'Generated sample results so every feature can be tried. Never real prices or availability.',
    cost: 'None.', url: null,
    async search(cat, q) {
      const r = rng(hash(JSON.stringify([cat, q.from, q.to, q.date, q.checkIn])));
      if (cat === 'stay') return { results: demoStays(q, r), meta: {} };
      if (cat === 'attraction') return { results: [], meta: {} };
      if (cat === 'flight' && q.trip === 'multi') return { results: demoMulti(q, 0, null), meta: {} };
      const a = Places.airport(q.from), b = Places.airport(q.to);
      const dist = (a && b && Places.km(a, b)) || 250 + (hash(q.from + q.to) % 900);
      const ops = DEMO_OPS[cat];
      const n = cat === 'flight' ? 9 : 7;
      const results = [];
      for (let i = 0; i < n; i++) {
        const transfers = cat === 'flight' ? (dist > 3000 ? 1 + (r() < 0.25 ? 1 : 0) : r() < 0.55 ? 0 : 1) : r() < 0.7 ? 0 : 1;
        const base = cat === 'flight' ? 60 + dist * 0.085 : cat === 'train' ? 9 + dist * 0.09 : 6 + dist * 0.05;
        const price = Math.max(5, Math.round(base * (0.7 + r() * 0.75) * (transfers ? 0.88 : 1)));
        const durMin = Math.round((dist / SPEED[cat]) * 60 * (1 + transfers * 0.35) + (cat === 'flight' ? 45 : 10) + r() * 40);
        const depH = 5 + Math.floor(r() * 17), depM = [0, 10, 15, 25, 30, 40, 45, 55][Math.floor(r() * 8)];
        const dep = `${q.date}T${pad(depH)}:${pad(depM)}:00`;
        const arrD = new Date(new Date(dep).getTime() + durMin * 6e4);
        const arrLocal = `${iso(arrD)}T${pad(arrD.getHours())}:${pad(arrD.getMinutes())}:00`;
        const op = ops[Math.floor(r() * ops.length)];
        results.push({
          id: `demo-${cat}-${i}-${hash(q.from + q.to + q.date)}`, cat, provider: 'demo', mode: 'demo',
          title: op, operator: op, flightNumbers: cat === 'flight' ? `DM ${100 + Math.floor(r() * 899)}` : null,
          from: cat === 'flight' && a ? `${a.city} (${a.code})` : `${q.from} (demo station)`, to: cat === 'flight' && b ? `${b.city} (${b.code})` : `${q.to} (demo station)`,
          depLocal: dep.replace('T', ' ').slice(0, 16), arrLocal: arrLocal.replace('T', ' ').slice(0, 16), durMin, transfers,
          price, priceNote: cat === 'flight' ? (q.trip === 'round' ? 'Round trip, per traveller' : 'One way, per traveller') : 'per traveller',
          baggage: cat === 'flight' ? (r() < 0.5 ? 'Carry-on included · checked bag extra' : 'Personal item only') : null,
          bookUrl: null, bookLabel: 'Demo only', matchKey: `demo:${cat}:${i}`, params: { from: q.from, to: q.to, date: q.date, ret: q.ret, trip: q.trip, adults: q.adults },
        });
      }
      return { results, meta: {} };
    },
    async next(r) { return demoMulti(r.params, r.multi.leg + 1, r); },
    calendar(q) {
      const r = rng(hash(q.from + q.to + q.date.slice(0, 7)));
      const a = Places.airport(q.from), b = Places.airport(q.to);
      const dist = a && b ? Places.km(a, b) : 1000;
      const base = 60 + dist * 0.085;
      const d0 = new Date(q.date + 'T12:00:00');
      const out = {};
      for (let k = -10; k <= 10; k++) {
        const d = new Date(d0); d.setDate(d.getDate() + k);
        const wk = d.getDay() === 2 || d.getDay() === 3 ? 0.88 : d.getDay() === 5 || d.getDay() === 0 ? 1.12 : 1;
        out[iso(d)] = { p: Math.round(base * wk * (0.75 + r() * 0.5)) };
      }
      return out;
    },
  };
  const STAY_NAMES = [['Demo Hostel Central', 'Hostel', 'Dorm bed'], ['Sample Garden Hostel', 'Hostel', 'Private room'], ['Example Grand Hotel', 'Hotel', 'Private room'],
    ['Demo Boutique Rooms', 'Hotel', 'Private room'], ['Sample Riverside Apartment', 'Apartment', 'Entire place'], ['Example Backpackers', 'Hostel', 'Dorm bed'],
    ['Demo Old Town Suites', 'Hotel', 'Private room'], ['Sample Loft Studio', 'Apartment', 'Entire place']];
  function demoStays(q, r) {
    const nights = nightsBetween(q.checkIn, q.checkOut);
    return STAY_NAMES.map(([name, type, room], i) => {
      const nightly = Math.round((type === 'Hostel' ? (room === 'Dorm bed' ? 22 : 58) : type === 'Hotel' ? 110 : 95) * (0.7 + r() * 0.7));
      const left = Math.floor(r() * 9);
      return {
        id: `demo-stay-${i}-${hash(q.to + q.checkIn)}`, cat: 'stay', provider: 'demo', mode: 'demo', title: name, type, room,
        location: q.to, image: null, scene: type === 'Apartment' ? 'rooftop' : 'courtyard',
        rating: Math.round((3.8 + r() * 1.15) * 10) / 10, reviews: 40 + Math.floor(r() * 2400),
        nightly, total: nightly * nights * (room === 'Dorm bed' ? q.guests || 1 : 1), nights, price: nightly, priceNote: 'per night',
        availability: left <= 2 ? `Limited · ${left + 1} left` : 'Available', bookUrl: null, bookLabel: 'Demo only',
        matchKey: `demo:stay:${i}`, params: { to: q.to, checkIn: q.checkIn, checkOut: q.checkOut, guests: q.guests, type: q.type },
      };
    });
  }

  const ALL = [transitous, wikipedia, serpFlights, serpHotels, travelpayouts, viator, sagrada, demo];
  const byId = (id) => ALL.find((p) => p.id === id);

  // Which adapters can run right now for a category.
  async function forCategory(cat, opts = {}) {
    const st = await status();
    return ALL.filter((p) => p.cats.includes(cat) && p.search && (p.id !== 'demo' || opts.demo) && (!p.needsKey || (st.proxy && st[p.statusKey])));
  }

  // Run every available real adapter for a category in parallel. Failures are reported, not thrown.
  // Demo results are only added when no real provider returned anything, so made-up prices never
  // sit between (or above) real ones.
  async function search(cat, q, opts = {}) {
    const list = await forCategory(cat, opts);
    const exec = (p) => (async () => {
      const t0 = Date.now();
      try { const out = await p.search(cat, q); return { provider: p.id, ok: true, ms: Date.now() - t0, ...out }; }
      catch (e) { return { provider: p.id, ok: false, error: e.message, results: [], meta: {} }; }
    })();
    const runs = await Promise.all(list.filter((p) => p.id !== 'demo').map(exec));
    const realCount = runs.reduce((a, r) => a + r.results.length, 0);
    const demoP = list.find((p) => p.id === 'demo');
    if (!realCount && demoP) runs.push(await exec(demoP));
    return { runs, results: runs.flatMap((r) => r.results), at: new Date().toISOString() };
  }

  async function calendar(q, opts = {}) {
    const st = await status();
    if (st.proxy && st.travelpayouts) {
      try { const c = await travelpayouts.calendar(q); if (c && Object.keys(c).length) return { mode: 'cached', provider: 'travelpayouts', days: c }; } catch (e) { /* fall through */ }
    }
    return opts.demo ? { mode: 'demo', provider: 'demo', days: demo.calendar(q) } : null;
  }

  // Re-run a tracked search and find the same item again, for monitoring.
  async function recheck(src) {
    const p = byId(src.provider);
    if (!p || !p.search) throw new Error('This provider cannot be re-checked.');
    const out = await p.search(src.cat, src.params);
    const hit = out.results.find((x) => x.matchKey === src.matchKey) || null;
    return hit && hit.priceEst ? Object.assign({}, hit, { price: null }) : hit;
  }

  // Multi-city: options for the flight after r. Live providers use one search per call.
  async function nextLeg(r) {
    const p = byId(r.provider);
    if (!p || !p.next) throw new Error('This provider cannot list the next flight.');
    if (!r.multi || !r.multi.token) throw new Error('Google Flights did not return a way to choose the next flight for this option.');
    return p.next(r);
  }

  window.Providers = { ALL, byId, status, search, calendar, recheck, nextLeg, geocode, UA_NOTE };
})();
