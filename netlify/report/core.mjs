// Monthly travel discovery report: research, caching, ranking, history and email.
//
// A report runs as a job of small tasks, so each scheduled run (30 s limit on Netlify) finishes a few and
// the next run continues. Phases: transport (free sources, plus a live flight search only where flying is
// the only way) → hotels (SerpApi Google Hotels, only for destinations whose cached price is stale or that
// look promising) → compile (rank, compare with history, save, email).
//
// Price labels used everywhere:
//   live      fetched from the provider during this run (ODsay timetable fares, SerpApi)
//   cached    a provider's stored price (Travelpayouts), or a hostel price TravelWatch fetched in an earlier month
//   estimate  a sum or projection (total trip cost); never presented as a fare
//   guide     food, local transport and entry fees from TravelWatch's reviewed guide (destinations.mjs), not live

import { DESTINATIONS, SEOUL, ODSAY_SEED, BOOKING, GUIDE, GUIDE_REVIEWED, FALLBACK_KRW_PER, ORIGINS, AIRLINES, HOME_AIRLINE, CAR, ADVANCE } from './destinations.mjs';

export const env = (k) => (globalThis.Netlify && Netlify.env && Netlify.env.get(k)) || process.env[k] || '';

export const DEFAULT_CONFIG = {
  enabled: true,
  day: 1, // day of the month the report runs (Korea time)
  startMonth: '2027-02',
  koreaOnlyThrough: '2027-03', // international destinations join after this month
  serpBudget: 30, // most SerpApi searches one report may use
  hotelMaxAgeDays: 45, // re-check a destination's hostel price when the saved one is older than this
  promising: 6, // also re-check hostels for this many best-value destinations each month
  intlPerMonth: 6,
  nights: 2, // Seoul weekend trips; Minneapolis trips are priced for one week and two weeks
  minneapolisFrom: '2027-07', // from this month the report plans trips from Minneapolis instead of Seoul
};

// Seoul or Minneapolis, depending on the report month.
export const originFor = (cfg, month) => (cfg.minneapolisFrom && month >= cfg.minneapolisFrom ? ORIGINS.msp : ORIGINS.seoul);
// Calendar month and day in a time zone.
function zoned(tz, t = Date.now()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date(t)).map((x) => [x.type, x.value]));
  return { month: `${p.year}-${p.month}`, day: +p.day };
}
// The month and day the scheduler goes by: Korea time while the report is about Seoul, Minneapolis time after.
export function reportClock(cfg, t = Date.now()) {
  const o = originFor(cfg, kstMonth(t));
  return Object.assign(zoned(o.tz, t), { origin: o });
}

/* ---------------- time (reports follow Korea time) ---------------- */
const KST = 9 * 3600e3;
export const kst = (t = Date.now()) => new Date(t + KST); // read with getUTC*
export const kstMonth = (t) => kst(t).toISOString().slice(0, 7);
export const kstDay = (t) => kst(t).getUTCDate();
const isoD = (d) => d.toISOString().slice(0, 10);
const addD = (s, n) => { const d = new Date(s + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return isoD(d); };
const daysBetween = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);

// Trip start dates in the report month: Fridays for Seoul weekends, Saturdays for Minneapolis weeks, at least
// a few days away. Prices are sampled for one of them.
export function weekends(month, nights = 2, now = Date.now(), origin = ORIGINS.seoul) {
  const out = [];
  const first = new Date(month + '-01T12:00:00Z');
  const minStart = isoD(new Date(kst(now).getTime() + origin.minLead * 864e5));
  for (let d = new Date(first); d.getUTCMonth() === first.getUTCMonth(); d.setUTCDate(d.getUTCDate() + 1)) {
    if (d.getUTCDay() !== origin.startDay) continue;
    const start = isoD(d);
    if (start >= minStart) out.push({ start, end: addD(start, nights) });
  }
  return out;
}

/* ---------------- storage: Netlify Blobs when deployed, files in .data/ locally ---------------- */
let storeP = null;
export function openStore() {
  if (!storeP) storeP = (async () => {
    const onNetlify = !!(globalThis.Netlify || process.env.NETLIFY || process.env.SITE_ID || process.env.AWS_LAMBDA_FUNCTION_NAME);
    if (onNetlify) {
      const { getStore } = await import('@netlify/blobs');
      const s = getStore('travelwatch-report');
      return {
        get: (k) => s.get(k, { type: 'json' }),
        set: (k, v) => s.setJSON(k, v),
        del: (k) => s.delete(k),
      };
    }
    const fs = await import('node:fs/promises');
    const path = await import('node:path');
    const { fileURLToPath } = await import('node:url');
    const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '.data', 'report');
    await fs.mkdir(dir, { recursive: true });
    const file = (k) => path.join(dir, k.replace(/[^a-z0-9-]/gi, '_') + '.json');
    return {
      get: async (k) => { try { return JSON.parse(await fs.readFile(file(k), 'utf8')); } catch (e) { return null; } },
      set: (k, v) => fs.writeFile(file(k), JSON.stringify(v, null, 1)),
      del: (k) => fs.rm(file(k), { force: true }),
    };
  })();
  return storeP;
}

export async function loadConfig(st) { return Object.assign({}, DEFAULT_CONFIG, (await st.get('config')) || {}); }

/* ---------------- HTTP helper ---------------- */
async function getJSON(url, opts = {}, ms = 20000) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), ms);
  try {
    const r = await fetch(url, Object.assign({ signal: ctl.signal, headers: { accept: 'application/json' } }, opts));
    const text = await r.text();
    let j; try { j = JSON.parse(text); } catch (e) { throw new Error(`Not JSON (${r.status}): ${text.slice(0, 120)}`); }
    if (!r.ok) throw new Error(j.error || j.message || `HTTP ${r.status}`);
    return j;
  } finally { clearTimeout(timer); }
}

/* ---------------- ODsay (lab.odsay.com): Korean train and express bus timetables with fares ---------------- */
// Free Basic plan: 30 calls a day. The report stays under ODSAY_DAILY_CAP calls per Korea-time day and continues
// the next day when it runs out. Station IDs are looked up once and kept in the 'odsay-ids' store.
// The key is registered for the site's address, so each request names it as the Referer (ODSAY_REFERER).
const ODSAY = 'https://api.odsay.com/v1/api/';
const ODSAY_DAILY_CAP = 28;
class QuotaError extends Error {}
const kstDate = () => kst().toISOString().slice(0, 10);
async function loadQuota(st) {
  const q = (await st.get('odsay-usage')) || {};
  return q.day === kstDate() ? q : { day: kstDate(), used: 0 };
}
const quotaLeft = (q) => (q.day === kstDate() ? ODSAY_DAILY_CAP - q.used : ODSAY_DAILY_CAP);
async function odsay(quota, op, params) {
  const key = env('ODSAY_API_KEY');
  if (!key) throw new Error('ODSAY_API_KEY is not set');
  if (quota.day !== kstDate()) Object.assign(quota, { day: kstDate(), used: 0 });
  if (quota.used >= ODSAY_DAILY_CAP) throw new QuotaError('ODsay daily limit reached');
  quota.used++;
  const qs = new URLSearchParams(Object.assign({ lang: '0', output: 'json' }, params, { apiKey: key }));
  const ref = env('ODSAY_REFERER') || 'https://travel-watch.netlify.app/';
  const j = await getJSON(`${ODSAY}${op}?${qs}`, { headers: { Referer: ref } });
  if (j.error) {
    const e = Array.isArray(j.error) ? j.error[0] : j.error;
    const msg = `ODsay ${e.code || ''}: ${e.message || e.msg || 'error'}`;
    // ODsay's own daily limit: wait for tomorrow like our cap, instead of failing the lookup.
    if (/한도|초과|limit|exceed|quota|횟수/i.test(msg)) { quota.used = ODSAY_DAILY_CAP; throw new QuotaError(msg); }
    throw new Error(msg);
  }
  return j.result || {};
}
const norm = (s) => String(s || '').replace(/\s+/g, '').toLowerCase();
const hm = (s) => { const m = String(s || '').match(/^(\d+):(\d+)/); return m ? +m[1] * 60 + +m[2] : null; };

async function ids(st) { return Object.assign({}, ODSAY_SEED, (await st.get('odsay-ids')) || {}); }
// stationClass 3 = train station, 4 = express bus terminal. Names are tried in order; exact match first.
async function placeId(cache, quota, cls, names) {
  for (const n of names) {
    const k = cls + ':' + n;
    if (cache[k] && !cache[k].none) return cache[k];
  }
  // Search each name in turn (one call each) until a station matches; remember a miss so it isn't searched again.
  for (const n of names) {
    const k = cls + ':' + n;
    if (cache[k] && cache[k].none) continue;
    const list = (await odsay(quota, 'searchStation', { stationName: n, stationClass: String(cls) })).station || [];
    const hit = list.find((x) => norm(x.stationName) === norm(n)) || list.find((x) => norm(x.stationName).startsWith(norm(n))) || list.find((x) => norm(x.stationName).includes(norm(n)));
    if (hit) { cache[k] = { id: hit.stationID, name: hit.stationName }; return cache[k]; }
    cache[k] = { none: true };
  }
  return { none: true };
}

// Train: the cheapest standard fare among that route's trains (weekend fare, since trips are on weekends).
async function trainOption(cache, quota, dest) {
  const from = await placeId(cache, quota, 3, [dest.train.from || '서울']);
  const b = await placeId(cache, quota, 3, dest.train.names);
  if (!from || from.none || !b || b.none) return [];
  const list = (await odsay(quota, 'trainServiceTime', { startStationID: from.id, endStationID: b.id })).station || [];
  const rows = list.map((x) => {
    const g = (x.generalFare && (x.generalFare.weekend || x.generalFare.weekday)) || (x.fare && x.fare.general);
    return { fare: +String(g || '').replace(/\D/g, '') || 0, grade: x.trainClass || x.railName || 'Train', dep: x.departureTime, arr: x.arrivalTime, min: hm(x.wasteTime) };
  }).filter((r) => r.min);
  if (!rows.length) return [];
  const priced = rows.filter((r) => r.fare > 0);
  const cheapest = priced.length ? priced.reduce((a, c) => (c.fare < a.fare ? c : a)) : null;
  const fastest = rows.reduce((a, c) => (c.min < a.min ? c : a));
  const best = cheapest || fastest;
  return [{
    mode: 'train', grade: best.grade, from: from.name, to: b.name, departures: rows.length,
    oneWay: cheapest ? cheapest.fare : null, roundTrip: cheapest ? cheapest.fare * 2 : null,
    durationMin: best.min, fastestMin: fastest.min, sample: { dep: best.dep, arr: best.arr },
    fastestGrade: fastest.grade, fastestFare: fastest.fare || null,
    label: cheapest ? 'live' : 'timetable',
    note: cheapest ? `Standard weekend fare from the current timetable; round trip is 2 × one way.${fastest !== best && fastest.fare ? ` Fastest: ${fastest.grade}, ${fastest.fare.toLocaleString('en-US')} won each way.` : ''}` : 'Timetable only: fare on the booking site.',
    link: BOOKING.train, source: 'ODsay (Korean transit data)',
  }];
}

// Express bus: standard fare (premium if that is all there is) from the first Seoul terminal with a route.
async function busOption(cache, quota, dest) {
  const b = await placeId(cache, quota, 4, dest.bus);
  if (!b || b.none) return [];
  for (const a of SEOUL.bus) {
    const res = (await odsay(quota, 'expressServiceTime', { startStationID: a.id, endStationID: b.id })).station || [];
    const r = res[0];
    if (!r) continue;
    const fare = +r.normalFare || +r.specialFare || 0;
    const departures = String(r.schedule || '').split(',').filter(Boolean).length + String(r.nightSchedule || '').split(',').filter(Boolean).length;
    return [{
      mode: 'bus', grade: +r.normalFare ? '일반' : '우등', from: r.startTerminal || a.name, to: r.destTerminal || b.name, departures,
      oneWay: fare || null, roundTrip: fare ? fare * 2 : null, durationMin: hm(r.wasteTime),
      premiumFare: +r.specialFare || null,
      label: fare ? 'live' : 'timetable',
      note: fare ? `Standard fare from the current timetable${+r.specialFare && +r.normalFare ? `; premium seats ${(+r.specialFare).toLocaleString('en-US')} won` : ''}. Round trip is 2 × one way.` : 'Timetable only: fare on the booking site.',
      link: BOOKING.bus, source: 'ODsay (Korean transit data)',
    }];
  }
  return [];
}

/* ---------------- flights: Travelpayouts cached fares (free), SerpApi only where flying is the only way ---------------- */
const SERP_AIRPORT = { OSA: 'KIX', TYO: 'NRT,HND', SPK: 'CTS', SEL: 'ICN' };
async function flightCached(dest, wk, origin = ORIGINS.seoul, nights = 2) {
  const token = env('TRAVELPAYOUTS_TOKEN');
  if (!token) return null;
  const week = origin.trip === 'week';
  const q = new URLSearchParams({ origin: dest.flight.from, destination: dest.flight.to, departure_at: wk.start.slice(0, 7), one_way: 'false', currency: origin.cur.toLowerCase(), sorting: 'price', limit: week ? '30' : '10', token });
  if (!week) q.set('return_at', wk.start.slice(0, 7));
  const j = await getJSON('https://api.travelpayouts.com/aviasales/v3/prices_for_dates?' + q);
  // Week trips: only fares whose stay is close to the trip length (the return can fall in the next month).
  const len = (x) => (x.return_at ? daysBetween(x.departure_at.slice(0, 10), x.return_at.slice(0, 10)) : null);
  const rows = (j.data || []).filter((x) => x.price && (!week || (len(x) != null && len(x) >= nights - 1 && len(x) <= nights + 2)));
  if (!rows.length) return null;
  const best = rows[0];
  return {
    mode: 'flight', grade: best.airline || 'Flight', from: best.origin_airport || dest.flight.from, to: best.destination_airport || dest.flight.to,
    oneWay: null, roundTrip: Math.round(best.price), durationMin: best.duration_to || null,
    sample: { dep: (best.departure_at || '').slice(0, 16), ret: (best.return_at || '').slice(0, 16) },
    label: 'cached', note: `Lowest round-trip fare other travellers found ${week ? `leaving this month (${len(best)}-night trip)` : 'this month'} (Aviasales cache, a few days old). Check before booking.`,
    link: { label: 'Aviasales', url: best.link ? 'https://www.aviasales.com' + best.link : 'https://www.aviasales.com' },
    source: 'Travelpayouts', checkedAt: new Date().toISOString(),
  };
}
async function flightLive(dest, wk, origin = ORIGINS.seoul) {
  const key = env('SERPAPI_KEY');
  if (!key) return null;
  const to = dest.flight.serpTo || SERP_AIRPORT[dest.flight.to] || dest.flight.to;
  const from = dest.flight.serp || origin.serp;
  const q = new URLSearchParams({ engine: 'google_flights', departure_id: from, arrival_id: to, outbound_date: wk.start, return_date: wk.end, type: '1', adults: '1', currency: origin.cur, hl: 'en', gl: origin.gl, api_key: key });
  const j = await getJSON('https://serpapi.com/search.json?' + q, {}, 28000);
  const all = [...(j.best_flights || []), ...(j.other_flights || [])].filter((o) => o.price);
  if (!all.length) return null;
  const best = all.reduce((a, b) => (b.price < a.price ? b : a));
  const segs = best.flights || [];
  return {
    mode: 'flight', grade: [...new Set(segs.map((s) => s.airline))].join(' + ') || 'Flight',
    from: segs[0] && segs[0].departure_airport.id, to: segs.length ? segs[segs.length - 1].arrival_airport.id : to,
    oneWay: null, roundTrip: best.price, durationMin: best.total_duration || null,
    sample: { dep: segs[0] && segs[0].departure_airport.time }, label: 'live',
    note: `Cheapest round trip on Google Flights for ${wk.start} – ${wk.end}.`,
    link: { label: 'Google Flights', url: (j.search_metadata && j.search_metadata.google_flights_url) || 'https://www.google.com/travel/flights' },
    insight: j.price_insights ? { level: j.price_insights.price_level, range: j.price_insights.typical_price_range } : null,
    source: 'Google Flights via SerpApi', checkedAt: new Date().toISOString(),
  };
}

/* ---------------- hostels: SerpApi Google Hotels, lowest price first ---------------- */
async function hostelLive(dest, wk, origin = ORIGINS.seoul) {
  const key = env('SERPAPI_KEY');
  if (!key) throw new Error('SERPAPI_KEY is not set');
  const q = new URLSearchParams({ engine: 'google_hotels', q: dest.hotel, check_in_date: wk.start, check_out_date: wk.end, adults: '1', currency: origin.cur, hl: 'en', gl: origin.gl, sort_by: '3', api_key: key });
  const j = await getJSON('https://serpapi.com/search.json?' + q, {}, 28000);
  const props = (j.properties || []).filter((p) => p.rate_per_night && p.rate_per_night.extracted_lowest);
  if (!props.length) return { none: true, cur: origin.cur, checkedAt: new Date().toISOString() };
  // Prefer hostels and guesthouses; skip motels (in Korea often love hotels) unless nothing else is listed.
  const isBudget = (p) => /hostel|guest ?house|backpacker|dorm|hanok/i.test(`${p.name} ${p.description || ''}`);
  const pool = props.filter((p) => !/motel/i.test(p.name));
  const budget = pool.filter(isBudget);
  const use = (budget.length ? budget : pool.length ? pool : props).slice().sort((a, b) => a.rate_per_night.extracted_lowest - b.rate_per_night.extracted_lowest);
  const best = use[0];
  const rated = use.filter((p) => (p.overall_rating || 0) >= 4).slice(0, 1)[0];
  const fmt = (p) => p && ({ name: p.name, nightly: p.rate_per_night.extracted_lowest, rating: p.overall_rating || null, reviews: p.reviews || null, link: p.link || null, kind: isBudget(p) ? 'Hostel / guesthouse' : 'Budget hotel' });
  return {
    cur: origin.cur, cheapest: fmt(best), wellRated: rated && rated !== best ? fmt(rated) : null, listed: props.length,
    dates: wk, checkedAt: new Date().toISOString(), source: 'Google Hotels via SerpApi',
    searchUrl: (j.search_metadata && j.search_metadata.google_hotels_url) || `https://www.google.com/travel/search?q=${encodeURIComponent(dest.hotel)}`,
  };
}

/* ---------------- currency (for an approximate USD figure next to KRW) ---------------- */
// KRW to USD for the email, plus won per yen and per Hong Kong dollar for the guide figures.
// (Frankfurter has no Taiwan dollar; that one uses the rough fallback rate.)
async function krwToUsd() {
  try {
    const j = await getJSON('https://api.frankfurter.app/latest?from=KRW&to=USD,JPY,HKD', {}, 8000);
    if (!j.rates || !j.rates.USD) return null;
    const per = {};
    for (const c of ['JPY', 'HKD']) if (j.rates[c]) per[c] = 1 / j.rates[c];
    return { rate: j.rates.USD, date: j.date, per };
  } catch (e) { return null; }
}

// Food, local transport and sights for a trip of `nights` nights (nights + 1 days on the ground), in the report's
// currency (won from Seoul, dollars from Minneapolis).
function spending(id, nights, fx, cur = 'KRW') {
  const g = GUIDE[id];
  if (!g) return null;
  const live = fx && fx.per && fx.per[g.cur];
  const per = g.cur === cur ? 1 : cur === 'KRW' ? live || FALLBACK_KRW_PER[g.cur] : null;
  if (!per) return null;
  const days = nights + 1;
  const sights = g.sights.map((x) => ({ name: x.name, fee: x.fee, feeR: x.fee == null ? null : Math.round(x.fee * per) }));
  const food = Math.round(g.food * per * days), local = Math.round(g.local * per * days);
  const entry = sights.reduce((a, x) => a + (x.feeR || 0), 0);
  return { cur: g.cur, rateSource: g.cur === cur ? null : live ? 'live' : 'fallback', perUnit: per, days, eat: g.eat,
    stay: g.stay != null ? Math.round(g.stay * per) : null,
    foodPerDay: g.food, localPerDay: g.local, food, local, entry, sights, unknownFees: sights.filter((x) => x.fee == null).length,
    total: food + local + entry, reviewed: GUIDE_REVIEWED };
}

/* ---------------- booking links ---------------- */
// Flights, places to stay, a rental car where one helps, and sights to book ahead, for the dates priced.
function bookingLinks(d, origin, wk, nights, best) {
  const city = d.hotel.replace(/^(hostel|guesthouse) in /i, '');
  const enc = encodeURIComponent;
  const flights = [], stay = [];
  if (d.flight) {
    const to = (d.flight.serpTo || d.flight.to).split(',')[0];
    const from = d.flight.serp || origin.serp;
    flights.push({ label: 'Google Flights for these dates', url: `https://www.google.com/travel/flights?q=${enc(`Flights from ${from} to ${to} on ${wk.start} through ${wk.end}`)}` });
    const home = HOME_AIRLINE[origin.id];
    const names = String((best && best.mode === 'flight' && best.grade) || '').split(/\s*\+\s*|,\s*/);
    for (const n of names) {
      const k = Object.keys(AIRLINES).find((a) => n.toLowerCase().startsWith(a.toLowerCase()));
      if (k && !flights.some((x) => x.url === AIRLINES[k])) flights.push({ label: `${k} (cheapest fare)`, url: AIRLINES[k] });
    }
    if (home && !flights.some((x) => x.url === home.url)) flights.push({ label: home.name, url: home.url });
  }
  if (d.train) flights.push({ label: BOOKING.train.label, url: BOOKING.train.url });
  if (d.bus) flights.push({ label: BOOKING.bus.label, url: BOOKING.bus.url });
  stay.push({ label: 'Booking.com', url: `https://www.booking.com/searchresults.html?ss=${enc(city)}&checkin=${wk.start}&checkout=${wk.end}&group_adults=1&no_rooms=1` });
  stay.push({ label: 'Airbnb', url: `https://www.airbnb.com/s/${enc(city)}/homes?checkin=${wk.start}&checkout=${wk.end}&adults=1` });
  stay.push({ label: 'Google Hotels', url: `https://www.google.com/travel/search?q=${enc(d.hotel)}` });
  const c = CAR[d.id];
  const carAt = d.flight ? (d.flight.serpTo || d.flight.to).split(',')[0] : null;
  const car = c ? Object.assign({}, c, { links: carAt ? [{ label: 'Kayak rental cars', url: `https://www.kayak.com/cars/${carAt}/${wk.start}/${wk.end}` }] : [{ label: 'Kayak rental cars', url: `https://www.kayak.com/cars/${enc(city)}/${wk.start}/${wk.end}` }] }) : null;
  return { flights, stay, car, advance: ADVANCE[d.id] || [] };
}

/* ---------------- job planning ---------------- */
export function eligible(cfg, month) {
  if (originFor(cfg, month).id === 'msp') return DESTINATIONS.filter((d) => d.home === 'msp');
  const kr = DESTINATIONS.filter((d) => d.region === 'kr');
  if (month <= cfg.koreaOnlyThrough) return kr;
  // International destinations rotate so each month covers a few, oldest-checked first.
  const intl = DESTINATIONS.filter((d) => d.region === 'intl');
  const n = Math.max(0, Math.min(intl.length, cfg.intlPerMonth));
  const offset = (Number(month.slice(5, 7)) * n) % intl.length;
  const rot = [...intl.slice(offset), ...intl.slice(0, offset)].slice(0, n);
  return [...kr, ...rot];
}

export async function startJob(st, cfg, month, opts = {}) {
  const origin = originFor(cfg, month);
  const nights = origin.trip === 'week' ? origin.nights : cfg.nights;
  const wks = weekends(month, nights, Date.now(), origin);
  let wk = wks[Math.min(1, wks.length - 1)];
  if (!wk) {
    // Late in the month there may be no start date left: use the first one far enough ahead, even next month.
    let d = isoD(new Date(kst().getTime() + origin.minLead * 864e5));
    while (new Date(d + 'T12:00:00Z').getUTCDay() !== origin.startDay) d = addD(d, 1);
    wk = { start: d, end: addD(d, nights) };
  }
  const dests = eligible(cfg, month);
  // Flights whose saved fare is missing or oldest go first, so live searches (if the budget runs short) go where
  // they are most needed; the rest reuse their saved fare.
  const fc = (await st.get('flight-cache')) || {};
  const age = (id) => (fc[id] ? Date.parse(fc[id].checkedAt) : 0);
  const tasks = [];
  for (const d of dests) {
    if (d.train || d.bus) tasks.push({ id: d.id + ':ground', dest: d.id, kind: 'ground', state: 'todo', tries: 0 });
  }
  for (const d of dests.filter((x) => x.flight).sort((a, b) => age(a.id) - age(b.id))) tasks.push({ id: d.id + ':flight', dest: d.id, kind: 'flight', state: 'todo', tries: 0 });
  const budget = opts.preview ? 0 : cfg.serpBudget;
  const job = {
    month, origin: origin.id, nights, longNights: origin.longNights, preview: !!opts.preview, send: opts.send !== false, createdAt: new Date().toISOString(), phase: 'transport',
    weekend: wk, weekends: wks, dests: dests.map((d) => d.id), tasks, results: {}, serpUsed: 0, budget, log: [],
    // From Minneapolis every destination is a flight; keep room in the budget for the most promising hostels.
    flightBudget: origin.id === 'msp' ? Math.max(0, budget - cfg.promising) : budget,
  };
  await st.set('job', job);
  return job;
}

function addHotelTasks(job, cfg, cache) {
  // Rank by estimated cost first (transport, plus the guide's typical stay and spending where there is one), so the
  // hostel searches go where the deals look best.
  const cur = (ORIGINS[job.origin] || ORIGINS.seoul).cur;
  const est = (id) => {
    const t = cheapestTransport(job.results[id]);
    if (!t) return 9e12;
    const sp = spending(id, job.nights, null, cur);
    return t.roundTrip + (sp && sp.stay != null ? sp.stay * job.nights + sp.total : 0);
  };
  const byCost = job.dests.map((id) => ({ id, e: est(id) })).sort((a, b) => a.e - b.e);
  const promising = new Set(byCost.slice(0, cfg.promising).map((x) => x.id));
  const order = [...byCost.filter((x) => promising.has(x.id)), ...byCost.filter((x) => !promising.has(x.id))];
  // From Minneapolis only the most promising destinations are searched; the others use the guide's typical stay.
  const promisingOnly = job.origin === 'msp';
  for (const { id } of order) {
    const c = cache[id] && cache[id].cur === cur ? cache[id] : cur === 'KRW' ? cache[id] : null;
    const age = c ? daysBetween(c.checkedAt, new Date().toISOString()) : Infinity;
    const stale = age > cfg.hotelMaxAgeDays;
    const refresh = promisingOnly ? promising.has(id) && (stale || age > 20) : stale || (promising.has(id) && age > 20);
    job.tasks.push({ id: id + ':hotel', dest: id, kind: 'hotel', state: refresh && !job.preview ? 'todo' : 'skip', tries: 0, reason: !c ? (promisingOnly && !promising.has(id) ? 'not among the cheapest; guide figure used' : 'no saved price') : stale ? `saved price is ${age} days old` : promising.has(id) ? 'promising, refreshed every 3 weeks' : `saved ${age} days ago` });
  }
}

const cheapestTransport = (r) => {
  const opts = ((r && r.transport) || []).filter((o) => o.roundTrip != null);
  return opts.length ? opts.reduce((a, b) => (b.roundTrip < a.roundTrip ? b : a)) : null;
};

/* ---------------- running tasks ---------------- */
async function runTask(st, job, task, cfg, idCache, quota) {
  const d = DESTINATIONS.find((x) => x.id === task.dest);
  const origin = ORIGINS[job.origin] || ORIGINS.seoul;
  const r = (job.results[d.id] = job.results[d.id] || { transport: [], errors: [] });
  const wk = job.weekend;
  if (task.kind === 'ground') {
    task.parts = task.parts || {};
    for (const [part, fn, label] of [['train', trainOption, 'Train'], ['bus', busOption, 'Bus']]) {
      if (!d[part] || task.parts[part]) continue;
      try { task.parts[part] = (await fn(idCache, quota, d)).map((o) => Object.assign(o, { checkedAt: new Date().toISOString() })); }
      catch (e) { if (e instanceof QuotaError) throw e; task.parts[part] = []; r.errors.push(label + ': ' + e.message); }
    }
    r.transport.push(...(task.parts.train || []), ...(task.parts.bus || []));
  } else if (task.kind === 'flight') {
    let f = null;
    try { f = await flightCached(d, wk, origin, job.nights); } catch (e) { r.errors.push('Cached flights: ' + e.message); }
    // A live search only where flying is the only practical way (Jeju, abroad, everything from Minneapolis)
    // and the budget allows.
    const flightCap = job.flightBudget ?? job.budget;
    if (!f && (d.flightOnly || d.region !== 'kr') && !job.preview && job.serpUsed < flightCap && env('SERPAPI_KEY')) {
      if (!task.searched) job.serpUsed++; // a retry repeats the same search, which SerpApi serves free from its cache
      task.searched = true;
      try { f = await flightLive(d, wk, origin); if (f) task.save = true; } catch (e) { r.errors.push('Live flights: ' + e.message); }
    }
    // No fare this month: reuse the last live fare TravelWatch found for this destination, marked with its age.
    if (!f && job.origin === 'msp') {
      const old = ((await st.get('flight-cache')) || {})[d.id];
      if (old && old.cur === origin.cur) {
        const days = daysBetween(old.checkedAt, new Date().toISOString());
        f = Object.assign({}, old, { label: 'cached', reused: true, insight: null, note: `Fare Tyler’s Travel found ${days} days ago for ${fdate(old.dates && old.dates.start)} – ${fdate(old.dates && old.dates.end)}; not searched again this month to save searches.` });
      }
    }
    if (f) r.transport.push(f);
  } else if (task.kind === 'hotel') {
    if (!task.searched && job.serpUsed >= job.budget) { task.state = 'skip'; task.reason = 'search budget reached'; return; }
    if (!task.searched) job.serpUsed++;
    task.searched = true;
    r.hotel = await hostelLive(d, wk, origin); // saved to the shared cache after the batch (tasks run in parallel)
  }
}

// Work through pending tasks until the deadline; returns the job. Safe to call repeatedly.
export async function step(st, { deadlineMs = 22000 } = {}) {
  const t0 = Date.now();
  let job = await st.get('job');
  if (!job || job.phase === 'done') return job;
  // A short lease so the scheduler and a "Run now" from the app never work on the job at once
  // (that could repeat a paid search).
  if (job.lockUntil && job.lockUntil > t0) return Object.assign(job, { busy: true });
  job.lockUntil = t0 + deadlineMs + 5000;
  await st.set('job', job);
  const cfg = await loadConfig(st);
  const idCache = await ids(st);
  const quota = await loadQuota(st);
  const timeLeft = () => deadlineMs - (Date.now() - t0);

  while (timeLeft() > 3000) {
    if (job.phase === 'transport' || job.phase === 'hotels') {
      const groundBlocked = quotaLeft(quota) <= 0;
      const todo = job.tasks.filter((t) => t.state === 'todo' && (job.phase === 'transport' ? t.kind !== 'hotel' : t.kind === 'hotel') && !(t.kind === 'ground' && groundBlocked));
      if (!todo.length) {
        if (job.phase === 'transport' && groundBlocked && job.tasks.some((t) => t.state === 'todo' && t.kind === 'ground')) {
          job.waiting = 'ODsay daily limit reached; train and bus lookups continue tomorrow (Korea time)';
          break;
        }
        if (job.phase === 'transport') { addHotelTasks(job, cfg, (await st.get('hotel-cache')) || {}); job.phase = 'hotels'; }
        else job.phase = 'compile';
        await st.set('job', job);
        continue;
      }
      // Run up to 3 tasks at once, each limited to the time left in this run.
      job.waiting = null;
      const batch = todo.slice(0, 3);
      await Promise.all(batch.map(async (task) => {
        task.tries++;
        try {
          await Promise.race([runTask(st, job, task, cfg, idCache, quota), new Promise((_, rej) => setTimeout(() => rej(new Error('timed out')), Math.max(2000, timeLeft() - 1500)))]);
          if (task.state === 'todo') task.state = 'done';
        } catch (e) {
          if (e instanceof QuotaError) { task.tries--; return; }
          job.log.push(`${task.id}: ${e.message}`);
          if (task.tries >= 2) task.state = 'error';
        }
      }));
      const fresh = batch.filter((t) => t.kind === 'hotel' && t.state === 'done' && job.results[t.dest] && job.results[t.dest].hotel);
      if (fresh.length) {
        const cache = (await st.get('hotel-cache')) || {};
        for (const t of fresh) cache[t.dest] = job.results[t.dest].hotel;
        await st.set('hotel-cache', cache);
      }
      // Live flight fares are kept, so a later month can reuse them instead of searching again.
      const flown = batch.filter((t) => t.save);
      if (flown.length) {
        const cache = (await st.get('flight-cache')) || {};
        const cur = (ORIGINS[job.origin] || ORIGINS.seoul).cur;
        for (const t of flown) {
          const f = (job.results[t.dest].transport || []).find((o) => o.mode === 'flight' && o.label === 'live');
          if (f) cache[t.dest] = Object.assign({}, f, { cur, dates: job.weekend });
          delete t.save;
        }
        await st.set('flight-cache', cache);
      }
      await st.set('odsay-ids', idCache);
      await st.set('odsay-usage', quota);
      await st.set('job', job);
    } else if (job.phase === 'compile') {
      await compile(st, job, cfg);
      job.phase = 'done';
      job.finishedAt = new Date().toISOString();
      await st.set('job', job);
      break;
    } else break;
  }
  job.lockUntil = 0;
  await st.set('job', job);
  return job;
}

/* ---------------- compile: rank, compare with history, save, email ---------------- */
const median = (a) => { const s = a.slice().sort((x, y) => x - y); return s.length ? (s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2) : null; };

async function compile(st, job, cfg) {
  const hotelCache = (await st.get('hotel-cache')) || {};
  const history = (await st.get('history')) || {};
  const origin = ORIGINS[job.origin] || ORIGINS.seoul;
  const cur = origin.cur;
  const fx = cur === 'KRW' ? await krwToUsd() : null;
  const nightsFor = job.nights || cfg.nights;
  const longNights = job.longNights || null;
  const items = job.dests.map((id) => {
    const d = DESTINATIONS.find((x) => x.id === id);
    const r = job.results[id] || { transport: [], errors: [] };
    const best = cheapestTransport(r);
    const fastest = (r.transport || []).filter((o) => o.durationMin).sort((a, b) => a.durationMin - b.durationMin)[0] || null;
    const hc = hotelCache[id] && (hotelCache[id].cur || 'KRW') === cur ? hotelCache[id] : null;
    const h = hc && !hc.none ? hc : null;
    const hotelTask = job.tasks.find((t) => t.id === id + ':hotel');
    const hotelFresh = h && hotelTask && hotelTask.state === 'done';
    const spend = spending(id, nightsFor, fx, cur);
    // No hostel price yet: use the guide's typical budget night, labelled as a guide figure.
    const nightly = h && h.cheapest ? h.cheapest.nightly : spend && spend.stay != null ? spend.stay : null;
    const stayGuide = !(h && h.cheapest) && nightly != null;
    const tripCost = best && nightly != null ? best.roundTrip + nightly * nightsFor : null;
    const total = tripCost != null ? tripCost + (spend ? spend.total : 0) : null;
    const book = bookingLinks(d, origin, job.weekend, nightsFor, best);
    const spendLong = longNights ? spending(id, longNights, fx, cur) : null;
    const totalLong = longNights && best && nightly != null ? best.roundTrip + nightly * longNights + (spendLong ? spendLong.total : 0) : null;
    const hist = (history[id] || []).filter((x) => x.month < job.month);
    const prev = hist[hist.length - 1] || null;
    const medTotal = median(hist.map((x) => x.total).filter(Boolean)); // travel + stay
    const medHotel = median(hist.map((x) => x.nightly).filter(Boolean));
    const medTrans = median(hist.map((x) => x.transport).filter(Boolean));
    const flags = [];
    if (tripCost && prev && prev.total && tripCost <= prev.total * 0.88) flags.push(`Travel and stay down ${Math.round((1 - tripCost / prev.total) * 100)}% since ${prev.month}`);
    if (nightly && !stayGuide && medHotel && hist.length >= 2 && nightly <= medHotel * 0.85) flags.push(`Hostel ${Math.round((1 - nightly / medHotel) * 100)}% below its usual price`);
    if (best && medTrans && hist.length >= 2 && best.roundTrip <= medTrans * 0.85) flags.push(`Transport ${Math.round((1 - best.roundTrip / medTrans) * 100)}% below usual`);
    if (best && best.insight && best.insight.level === 'low') flags.push('Google Flights rates this fare as low');
    return {
      id, name: d.name, region: d.region, country: d.country || 'South Korea', why: d.why, tags: d.tags, interest: d.interest, suggest: d.suggest,
      transport: (r.transport || []).sort((a, b) => (a.roundTrip ?? 9e9) - (b.roundTrip ?? 9e9)), best, fastest, errors: r.errors,
      hotel: h ? Object.assign({}, h, { fresh: !!hotelFresh, ageDays: daysBetween(h.checkedAt, new Date().toISOString()) }) : null,
      nights: nightsFor, total, tripCost, spend, medTotal, historyCount: hist.length, flags,
      nightly, stayGuide, longNights, totalLong, spendLong, book,
    };
  });

  // Score: cheaper total, shorter travel and a better match for the report's interests rank higher. From
  // Minneapolis cost counts most (origin.weights), so cheaper trips come first.
  const priced = items.filter((x) => x.total);
  const minTotal = Math.min(...priced.map((x) => x.total));
  const W = origin.weights;
  for (const x of items) {
    const travel = x.fastest ? x.fastest.durationMin : x.best ? x.best.durationMin : null;
    const cost = x.total ? minTotal / x.total : 0;
    const conv = travel ? Math.max(0, Math.min(1, 1 - (travel - origin.quickMin) / (origin.slowMin - origin.quickMin))) : 0.4;
    const deal = x.flags.length ? 0.08 : 0;
    x.score = Math.min(100, Math.round((W.cost * cost + W.time * conv + W.interest * (x.interest / 5) + deal) * 100));
    x.travelMin = travel;
  }
  // Seoul: best score first. Minneapolis: cheapest first, as asked; the score still picks the overall recommendation.
  const cheapestFirst = origin.trip === 'week';
  items.sort((a, b) => (b.total ? 1 : 0) - (a.total ? 1 : 0) || (cheapestFirst ? (a.total || 0) - (b.total || 0) : 0) || b.score - a.score);
  const bestOverall = items.filter((x) => x.total).reduce((a, x) => (!a || x.score > a.score ? x : a), null);

  const report = {
    month: job.month, origin: origin.id, from: origin.name, cur, tz: origin.tz, tzLabel: origin.tzLabel, trip: origin.trip, longNights,
    generatedAt: new Date().toISOString(), preview: job.preview, weekend: job.weekend, weekends: job.weekends,
    items, bestOverall, alerts: items.filter((x) => x.flags.length).map((x) => ({ id: x.id, name: x.name, flags: x.flags })),
    serpUsed: job.serpUsed, budget: job.budget, fx, nights: nightsFor, maxAge: cfg.hotelMaxAgeDays,
    hotelPlan: job.tasks.filter((t) => t.kind === 'hotel').map((t) => ({ dest: t.dest, state: t.state, reason: t.reason })),
    problems: job.log.slice(0, 30),
  };
  report.html = renderHTML(report);
  report.text = renderText(report);

  if (!job.preview) {
    for (const x of items) {
      const arr = (history[x.id] = (history[x.id] || []).filter((h) => h.month !== job.month));
      arr.push({ month: job.month, cur, total: x.stayGuide ? null : x.tripCost, spend: x.spend ? x.spend.total : null, transport: x.best && !x.best.reused ? x.best.roundTrip : null, nightly: x.hotel && x.hotel.cheapest ? x.hotel.cheapest.nightly : null, checkedAt: report.generatedAt });
    }
    await st.set('history', history);
  }
  const key = job.preview ? 'report-preview' : 'report-' + job.month;
  // Email only now that the research is complete.
  report.email = job.send ? await sendEmail(report) : { sent: false, reason: 'Email not requested for this run' };
  await st.set(key, report);
  const index = (await st.get('reports')) || [];
  const entry = { key, month: job.month, preview: job.preview, generatedAt: report.generatedAt, destinations: items.length, priced: priced.length, serpUsed: job.serpUsed, email: report.email };
  await st.set('reports', [entry, ...index.filter((x) => x.key !== key)].slice(0, 36));
}

/* ---------------- email (Resend) ---------------- */
async function sendEmail(report) {
  const key = env('RESEND_API_KEY'), to = env('REPORT_EMAIL');
  if (!key || !to) return { sent: false, reason: !key ? 'RESEND_API_KEY is not set' : 'REPORT_EMAIL is not set' };
  try {
    const j = await getJSON('https://api.resend.com/emails', {
      method: 'POST', headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' },
      body: JSON.stringify({
        from: env('REPORT_FROM') || "Tyler's Travel <onboarding@resend.dev>", to: to.split(',').map((s) => s.trim()),
        subject: `${report.preview ? '[Preview] ' : ''}Your ${monthName(report.month)} trip deals from ${report.from || 'Seoul'}`, html: report.html, text: report.text,
      }),
    });
    return { sent: true, id: j.id, at: new Date().toISOString() };
  } catch (e) { return { sent: false, reason: e.message }; }
}

/* ---------------- rendering ---------------- */
const monthName = (m) => new Date(m + '-01T12:00:00Z').toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
const won = (n) => (n == null ? '—' : '₩' + Math.round(n).toLocaleString('en-US'));
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fdate = (s) => (s ? new Date(s.slice(0, 10) + 'T12:00:00Z').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' }) : '');
const stamp = (s, tz = 'Asia/Seoul') => (s ? new Date(s).toLocaleString('en-US', Object.assign({ timeZone: tz, month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }, tz === 'Asia/Seoul' ? {} : { timeZoneName: 'short' })) + (tz === 'Asia/Seoul' ? ' KST' : '') : '');
const dur = (m) => (m == null ? '' : `${Math.floor(m / 60)} h ${m % 60 ? (m % 60) + ' min' : ''}`.trim());
const SYM = { KRW: '₩', JPY: '¥', TWD: 'NT$', HKD: 'HK$', USD: '$' };
const money = (n, cur) => (cur === 'KRW' ? won(n) : (SYM[cur] || cur + ' ') + Math.round(n).toLocaleString('en-US'));
const MODE = { train: 'Train', bus: 'Express bus', flight: 'Flight' };
// English names for Korean grades, stations and terminals (the Korean stays alongside, as ticket sites use it).
const EN = {
  '일반': 'Standard', '우등': 'Premium (wide seats)', '프리미엄': 'Premium', '심야일반': 'Late-night standard', '심야우등': 'Late-night premium',
  '무궁화호': 'Mugunghwa (regular train)', '새마을호': 'Saemaeul', 'ITX-새마을': 'ITX-Saemaeul', 'ITX-청춘': 'ITX-Cheongchun', 'KTX-산천': 'KTX-Sancheon', 'KTX-이음': 'KTX-Eum', '누리로': 'Nuriro',
  '서울': 'Seoul', '용산': 'Yongsan', '청량리': 'Cheongnyangni', '부산': 'Busan', '신경주': 'Singyeongju', '경주': 'Gyeongju', '전주': 'Jeonju', '강릉': 'Gangneung',
  '여수EXPO': 'Yeosu Expo', '여수엑스포': 'Yeosu Expo', '여수': 'Yeosu', '순천': 'Suncheon', '안동': 'Andong', '동대구': 'Dongdaegu', '목포': 'Mokpo', '춘천': 'Chuncheon',
  '속초': 'Sokcho', '통영': 'Tongyeong', '공주': 'Gongju', '서울경부': 'Seoul Express Bus Terminal', '센트럴시티(서울)': 'Seoul Central City', '동서울': 'Dong Seoul',
  '서울고속버스터미널': 'Seoul Express Bus Terminal', '서울남부터미널': 'Seoul Nambu Terminal', '부산종합버스터미널': 'Busan Central Bus Terminal',
  'KTX': 'KTX', '무궁화': 'Mugunghwa (regular train)', '새마을': 'Saemaeul', 'ITX-마음': 'ITX-Maeum', '청춘': 'ITX-Cheongchun',
};
const en = (k) => (k && EN[k] ? `${EN[k]} <span style="color:#999">(${esc(k)})</span>` : esc(k || ''));
// One line per transport type: the cheapest option, with the other departure points listed after it.
function byMode(list) {
  const groups = {};
  for (const o of list) (groups[o.mode] = groups[o.mode] || []).push(o);
  return Object.values(groups).map((g) => {
    const sorted = g.slice().sort((a, b) => (a.roundTrip ?? 9e9) - (b.roundTrip ?? 9e9));
    return Object.assign({}, sorted[0], { others: sorted.slice(1) });
  }).sort((a, b) => (a.roundTrip ?? 9e9) - (b.roundTrip ?? 9e9));
}
const LABEL = { live: ['#0f7a43', 'Live'], cached: ['#7a5a0f', 'Cached'], timetable: ['#555', 'Timetable only'], estimate: ['#3a4fa0', 'Estimate'], guide: ['#8a3f8f', 'Guide estimate'] };
const pill = (k, extra = '') => { const [c, t] = LABEL[k] || LABEL.estimate; return `<span style="display:inline-block;padding:1px 7px;border-radius:10px;border:1px solid ${c};color:${c};font-size:11px;font-weight:600">${t}${extra}</span>`; };

const links = (list) => list.map((l) => `<a href="${esc(l.url)}">${esc(l.label)}</a>`).join(' · ');
const bookRow = (b) => (!b ? '—' : `<b>Getting there:</b> ${links(b.flights)}<br><b>Stay:</b> ${links(b.stay)}${b.car ? `<br><b>Rental car</b> (${b.car.need === 'useful' ? 'recommended' : 'optional'}): ${esc(b.car.why)} ${links(b.car.links)}` : ''}`);
const rM = (r) => (n) => (n == null ? '—' : money(n, r.cur || 'KRW'));
const rTs = (r) => (s) => stamp(s, r.tz || 'Asia/Seoul');
function renderHTML(r) {
  const M = rM(r), ts = rTs(r);
  const week = r.trip === 'week';
  const usd = (n) => (r.fx && n != null ? ` <span style="color:#777">≈ $${Math.round(n * r.fx.rate)}</span>` : '');
  const top = r.items.filter((x) => x.total).slice(0, 5);
  const cell = 'padding:8px 10px;border-bottom:1px solid #eee;vertical-align:top;font-size:13px';
  const dest = (x) => `
  <div style="border:1px solid #e3e3e3;border-radius:10px;padding:14px 16px;margin:0 0 14px">
    <div style="font-size:16px;font-weight:700">${esc(x.name)} <span style="font-weight:400;color:#777;font-size:13px">${esc(x.country)}${x.total ? ` · score ${x.score}` : ''}</span></div>
    <div style="color:#555;font-size:13px;margin:4px 0 10px">${esc(x.why)}</div>
    <table style="border-collapse:collapse;width:100%">
      <tr><td style="${cell};width:34%;color:#777">Transport options</td><td style="${cell}">${x.transport.length ? byMode(x.transport).map((o) => `
        <div style="margin-bottom:8px"><b>${MODE[o.mode]}</b> · ${en(o.grade)} ${o.from ? `· ${en(o.from)} → ${en(o.to)}` : ''} ${pill(o.label)}<br>
        ${o.roundTrip != null ? `Round trip <b>${M(o.roundTrip)}</b>${usd(o.roundTrip)}${o.oneWay ? ` <span style="color:#777">(${M(o.oneWay)} each way)</span>` : ''}` : '<span style="color:#777">Fare on booking site</span>'}
        ${o.durationMin ? ` · ${dur(o.durationMin)}` : ''}${o.departures ? ` · ${o.departures} departures that day` : ''}
        ${o.others.length ? `<br><span style="color:#555;font-size:12px">Also from ${o.others.map((x) => `${en(x.from)}${x.roundTrip != null ? ' ' + M(x.roundTrip) : ''}`).join(', ')}</span>` : ''}
        <br><span style="color:#888;font-size:12px">${esc(o.note)} Checked ${ts(o.checkedAt)}. <a href="${esc(o.link.url)}">${esc(o.link.label)}</a></span></div>`).join('') : `<span style="color:#777">No transport prices found${x.errors.length ? ' (' + esc(x.errors[0]) + ')' : ''}.</span>`}</td></tr>
      <tr><td style="${cell};color:#777">Cheapest round trip</td><td style="${cell}">${x.best ? `<b>${M(x.best.roundTrip)}</b>${usd(x.best.roundTrip)} by ${MODE[x.best.mode].toLowerCase()}` : '—'}</td></tr>
      <tr><td style="${cell};color:#777">Accommodation</td><td style="${cell}">${x.hotel && x.hotel.cheapest ? `<b>${M(x.hotel.cheapest.nightly)}</b> / night${usd(x.hotel.cheapest.nightly)} · ${esc(x.hotel.cheapest.name)} (${esc(x.hotel.cheapest.kind)}${x.hotel.cheapest.rating ? `, ★ ${x.hotel.cheapest.rating}` : ''}) ${x.hotel.fresh ? pill('live') : pill('cached', ` · ${x.hotel.ageDays} days old`)}
        ${x.hotel.wellRated ? `<br><span style="color:#555">Well rated: ${esc(x.hotel.wellRated.name)} ${M(x.hotel.wellRated.nightly)} / night, ★ ${x.hotel.wellRated.rating}</span>` : ''}
        <br><span style="color:#888;font-size:12px">For ${fdate(x.hotel.dates.start)} – ${fdate(x.hotel.dates.end)}. Checked ${ts(x.hotel.checkedAt)}. ${x.hotel.cheapest.link ? `<a href="${esc(x.hotel.cheapest.link)}">Property site</a> · ` : ''}<a href="${esc(x.hotel.searchUrl)}">Google Hotels</a></span>` : x.stayGuide ? `About <b>${M(x.nightly)}</b> / night ${pill('guide')}<br><span style="color:#888;font-size:12px">A typical budget night (hostel bed or simple room). Not searched this month: live hostel searches go to the cheapest destinations first.</span>` : '<span style="color:#777">Not priced yet</span>'}</td></tr>
      ${x.spend ? `<tr><td style="${cell};color:#777">Food and local transport</td><td style="${cell}"><b>${M(x.spend.food + x.spend.local)}</b>${usd(x.spend.food + x.spend.local)} for ${x.spend.days} days ${pill('guide')}<br>
        <span style="color:#555">Meals about ${money(x.spend.foodPerDay, x.spend.cur)} a day, buses and trains about ${money(x.spend.localPerDay, x.spend.cur)} a day.</span>
        <br><span style="color:#555">Try: ${esc(x.spend.eat)}</span></td></tr>
      <tr><td style="${cell};color:#777">Sights</td><td style="${cell}">${x.spend.sights.map((s) => `${esc(s.name)} <span style="color:#777">${s.fee === 0 ? 'free' : s.fee == null ? 'fee: check on site' : money(s.fee, x.spend.cur)}</span>`).join('<br>')}
        <br><span style="color:#888;font-size:12px">Entry fees about ${M(x.spend.entry)} in all ${pill('guide')}${x.spend.unknownFees ? ` · ${x.spend.unknownFees} not included (check on site)` : ''}</span></td></tr>` : ''}
      <tr><td style="${cell};color:#777">Estimated total</td><td style="${cell}">${x.total ? `<b style="font-size:15px">${M(x.total)}</b>${usd(x.total)} ${pill('estimate')}<br><span style="color:#888;font-size:12px">Round trip ${M(x.best.roundTrip)} + ${x.nights} nights ${M(x.nightly * x.nights)}${x.spend ? ` + food and local transport ${M(x.spend.food + x.spend.local)} + entry fees ${M(x.spend.entry)}` : ''}. One person.</span>
        ${x.totalLong ? `<br><b>${M(x.totalLong)}</b> for ${x.longNights} nights ${pill('estimate')} <span style="color:#888;font-size:12px">(same flight, ${x.longNights} nights ${M(x.nightly * x.longNights)}${x.spendLong ? `, food, transport and fees ${M(x.spendLong.total)}` : ''})</span>` : ''}` : '—'}</td></tr>
      <tr><td style="${cell};color:#777">Book</td><td style="${cell}">${bookRow(x.book)}</td></tr>
      ${x.book && x.book.advance.length ? `<tr><td style="${cell};color:#b45309"><b>Book ahead</b></td><td style="${cell}">${x.book.advance.map((a) => `<a href="${esc(a.url)}">${esc(a.name)}</a> <span style="color:#777">· ${esc(a.lead)}</span>`).join('<br>')}</td></tr>` : ''}
      <tr><td style="${cell};color:#777">Suggested trip</td><td style="${cell}">${esc(x.suggest)}</td></tr>
      <tr><td style="${cell};color:#777">Travel dates</td><td style="${cell}">${week ? 'Saturdays to leave' : 'Weekends'} this month: ${r.weekends.map((w) => week ? fdate(w.start) : fdate(w.start) + '–' + fdate(w.end).replace(/^\w+, /, '')).join(' · ') || '—'}<br><span style="color:#888;font-size:12px">Prices above were checked for ${fdate(r.weekend.start)} – ${fdate(r.weekend.end)}.</span></td></tr>
      ${x.flags.length ? `<tr><td style="${cell};color:#777">Deal signals</td><td style="${cell};color:#0f7a43"><b>${x.flags.map(esc).join('<br>')}</b></td></tr>` : ''}
    </table>
  </div>`;
  return `<!doctype html><html><body style="margin:0;background:#f5f5f3;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#1a1a1a">
<div style="max-width:720px;margin:0 auto;padding:24px 16px">
  <div style="font-size:13px;color:#777">Tyler’s Travel monthly report${r.preview ? ' · PREVIEW (no new searches)' : ''}</div>
  <h1 style="font-size:24px;margin:4px 0 6px">${week ? 'Vacations' : 'Trips'} from ${esc(r.from || 'Seoul')} · ${monthName(r.month)}</h1>
  ${week ? `<div style="font-size:13px;color:#555;margin-bottom:4px">One-week trips (with a two-week total), cheapest first. Places you have already been are left out.</div>` : ''}
  <div style="font-size:13px;color:#555">Researched ${ts(r.generatedAt)} · ${r.items.length} destinations · ${r.serpUsed} SerpApi searches used${r.fx ? ` · USD at ${r.fx.rate.toFixed(6)} per won (${r.fx.date})` : ''}</div>

  <h2 style="font-size:18px;margin:26px 0 10px">A. Best deals this month</h2>
  ${top.length ? `<table style="border-collapse:collapse;width:100%;background:#fff;border:1px solid #e3e3e3;border-radius:10px">
    <tr style="text-align:left;color:#777;font-size:12px"><th style="${cell}">#</th><th style="${cell}">Destination</th><th style="${cell}">Getting there</th><th style="${cell}">Stay</th><th style="${cell}">Food &amp; sights</th><th style="${cell}">Est. total${week ? ` (${r.nights} nights)` : ''}</th>${r.longNights ? `<th style="${cell}">${r.longNights} nights</th>` : ''}</tr>
    ${top.map((x, i) => `<tr><td style="${cell}">${i + 1}</td><td style="${cell}"><b>${esc(x.name)}</b>${x.flags.length ? ' <span style="color:#0f7a43">●</span>' : ''}</td><td style="${cell}">${M(x.best.roundTrip)} ${MODE[x.best.mode].toLowerCase()}${x.travelMin ? `<br><span style="color:#888">${dur(x.travelMin)}</span>` : ''}</td><td style="${cell}">${M(x.nightly)}/night${x.stayGuide ? '<br><span style="color:#8a3f8f;font-size:11px">guide</span>' : ''}</td><td style="${cell}">${x.spend ? M(x.spend.total) : '—'}</td><td style="${cell}"><b>${M(x.total)}</b>${usd(x.total)}</td>${r.longNights ? `<td style="${cell}">${M(x.totalLong)}</td>` : ''}</tr>`).join('')}
  </table>` : '<p style="color:#777">No destination could be fully priced this month. See the details below.</p>'}

  <h2 style="font-size:18px;margin:26px 0 10px">B. Best overall recommendation</h2>
  ${r.bestOverall ? `<div style="background:#fff;border:1px solid #cfe3d6;border-radius:10px;padding:14px 16px"><b style="font-size:16px">${esc(r.bestOverall.name)}</b> · about <b>${M(r.bestOverall.total)}</b>${usd(r.bestOverall.total)} for ${esc(r.bestOverall.suggest)}<br><span style="color:#555;font-size:13px">${esc(r.bestOverall.why)} ${week ? 'Best mix with price counting most' : 'Best mix of price'}, travel time (${dur(r.bestOverall.travelMin) || 'n/a'}) and what there is to see without a car.</span></div>` : '<p style="color:#777">Not enough prices this month.</p>'}

  ${(() => { const ahead = top.filter((x) => x.book && x.book.advance.length); return ahead.length ? `<div style="background:#fff8eb;border:1px solid #f0d7a8;border-radius:10px;padding:12px 16px;margin-top:12px;font-size:13px"><b>Book these ahead</b> (for the best deals above):<br>${ahead.map((x) => `<b>${esc(x.name)}:</b> ${x.book.advance.map((a) => `<a href="${esc(a.url)}">${esc(a.name)}</a> (${esc(a.lead)})`).join('; ')}`).join('<br>')}</div>` : ''; })()}

  <h2 style="font-size:18px;margin:26px 0 10px">C. Price alerts</h2>
  ${r.alerts.length ? r.alerts.map((a) => `<div style="margin-bottom:6px"><b>${esc(a.name)}</b>: ${a.flags.map(esc).join('; ')}</div>`).join('') : `<p style="color:#777;font-size:13px">No unusual drops this month.${r.items.every((x) => x.historyCount < 2) ? ' Price history is still building: alerts compare against earlier months, so they start after two reports.' : ''}</p>`}

  <h2 style="font-size:18px;margin:26px 0 10px">D. Destination comparisons</h2>
  ${r.items.map(dest).join('')}

  <div style="font-size:12px;color:#777;line-height:1.5;margin-top:20px">
    <b>How to read this.</b> ${pill('live')} fetched during this report. ${pill('cached')} a stored price: Aviasales fares other travellers found, or a hostel price Tyler’s Travel checked in an earlier month (to save searches it re-checks a destination when that price is over ${r.maxAge} days old or the destination looks promising). ${pill('estimate')} a calculation, not a fare. ${pill('guide')} food, local transport and entry fees are Tyler’s Travel’s typical budget figures (reviewed ${GUIDE_REVIEWED}), not live prices; foreign amounts are converted at ${r.fx && r.fx.per && Object.keys(r.fx.per).length ? "today's rate" : 'a rough fixed rate'}. ${pill('timetable')} the schedule is live but the fare must be checked on the booking site.
    ${week ? 'Flights only: driving, Amtrak and intercity buses have no free price feed.' : 'Ferries are not compared: no ferry operator offers a price feed.'} Prices can change before you book.
    ${r.problems.length ? `<br><br><b>Sources that failed this month:</b> ${r.problems.slice(0, 6).map(esc).join(' · ')}` : ''}
  </div>
</div></body></html>`;
}

function renderText(r) {
  const M = rM(r), ts = rTs(r);
  const lines = [`${r.trip === 'week' ? 'Vacations' : 'Trips'} from ${r.from || 'Seoul'} · ${monthName(r.month)}`, `Researched ${ts(r.generatedAt)}. Estimates are marked; fares labelled live/cached.`, ''];
  lines.push('Best deals:');
  r.items.filter((x) => x.total).slice(0, 5).forEach((x, i) => lines.push(`${i + 1}. ${x.name}: about ${M(x.total)} (${MODE[x.best.mode].toLowerCase()} ${M(x.best.roundTrip)} round trip [${x.best.label}] + ${x.nights} nights at ${M(x.nightly)} [${x.stayGuide ? 'guide' : x.hotel.fresh ? 'live' : 'cached'}]${x.spend ? ` + food, transit and sights ${M(x.spend.total)} [guide]` : ''})${x.totalLong ? `; ${x.longNights} nights about ${M(x.totalLong)}` : ''}`));
  if (r.bestOverall) lines.push('', `Best overall: ${r.bestOverall.name}, about ${M(r.bestOverall.total)}.`);
  if (r.alerts.length) lines.push('', 'Price alerts:', ...r.alerts.map((a) => `- ${a.name}: ${a.flags.join('; ')}`));
  return lines.join('\n');
}
