// Travel discovery: one search page for flights, trains, buses, stays and attractions.
// Uses helpers that app.js exposes as window.TW (read at call time, so load order does not matter).
(function () {
  const CATS = [
    ['flight', 'Flights', 'plane'], ['train', 'Trains', 'train'], ['bus', 'Buses', 'bus'], ['stay', 'Stays', 'bed'], ['attraction', 'Attractions', 'ticket'],
  ];
  const CACHE_KEY = 'travelwatch-search-cache';
  const CACHE_MIN = 30;
  const R = { key: null, cat: null, state: 'idle', runs: [], results: [], meta: {}, at: null, fromCache: false, calendar: null, open: {}, photo: {} };
  let status = { proxy: false };

  const h = () => window.TW;
  const pad = (n) => String(n).padStart(2, '0');
  const addDays = (iso, n) => { const d = new Date(iso + 'T12:00:00'); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
  const durText = (m) => (m == null ? '—' : m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ' ' + (m % 60) + ' min' : ''}` : `${m} min`);
  const timeOf = (local) => (local ? local.slice(11, 16) : '—');
  const dayShift = (a, b) => (a && b && b.slice(0, 10) > a.slice(0, 10) ? Math.round((new Date(b.slice(0, 10)) - new Date(a.slice(0, 10))) / 864e5) : 0);
  const cityOf = (s) => String(s || '').replace(/\s*\(.*\)\s*$/, '').trim();

  /* ---------- state ---------- */
  function st() {
    const S = h().S;
    if (!S.ui.search) S.ui.search = {};
    const s = S.ui.search;
    const t = h().isoDay(h().today());
    const soon = addDays(t, 10);
    s.cat = s.cat || 'flight';
    s.q = Object.assign({
      flight: { from: 'Minneapolis (MSP)', to: 'Barcelona (BCN)', date: '2026-12-26', ret: '2027-01-02', trip: 'round', adults: 1, flex: true },
      train: { from: 'Prague', to: 'Vienna', date: '2026-12-15', ret: '2026-12-22', trip: 'round', adults: 1 },
      bus: { from: 'Prague', to: 'Vienna', date: '2026-12-15', ret: '2026-12-22', trip: 'round', adults: 1 },
      stay: { to: 'Barcelona', checkIn: '2026-12-26', checkOut: '2027-01-02', guests: 1, type: 'any' },
      attraction: { to: 'Barcelona', term: '', date: '2026-12-29' },
    }, s.q || {});
    for (const k of Object.keys(s.q)) {
      const q = s.q[k];
      if ((k === 'train' || k === 'bus') && !q.trip) { q.trip = 'round'; q.ret = q.ret || addDays(q.date, 7); }
      for (const f of ['date', 'checkIn']) if (q[f] && q[f] < t) q[f] = soon;
      if (q.ret && q.ret <= q.date) q.ret = addDays(q.date, 7);
      if (q.checkOut && q.checkOut <= q.checkIn) q.checkOut = addDays(q.checkIn, 3);
    }
    const fq = s.q.flight;
    if (!fq.legs || fq.legs.length < 2) fq.legs = [{ from: 'Barcelona (BCN)', to: 'Rome (FCO)', date: addDays(soon, 20) }, { from: 'Rome (FCO)', to: 'Prague (PRG)', date: addDays(soon, 25) }];
    fq.legs.forEach((l, i) => { if (!l.date || l.date < t) l.date = addDays(soon, i * 4); });
    s.sort = s.sort || {};
    s.f = s.f || {};
    for (const [c] of CATS) s.f[c] = Object.assign({ exOps: [], maxPrice: null, maxDur: null, transfers: 'any', times: [], live: true, demo: true, types: [], rooms: [], minRating: 0, bag: false, official: false }, s.f[c] || {});
    s.recent = s.recent || [];
    return s;
  }
  const qKey = (cat, q) => JSON.stringify([cat, q]);

  function readCache() { try { return JSON.parse(sessionStorage.getItem(CACHE_KEY)) || {}; } catch (e) { return {}; } }
  function writeCache(key, val) {
    try {
      const c = readCache();
      c[key] = val;
      const keys = Object.keys(c).sort((a, b) => c[b].at.localeCompare(c[a].at)).slice(0, 12);
      sessionStorage.setItem(CACHE_KEY, JSON.stringify(Object.fromEntries(keys.map((k) => [k, c[k]]))));
    } catch (e) { /* storage full or blocked */ }
  }

  /* ---------- running a search ---------- */
  async function run(force) {
    const s = st();
    const cat = s.cat;
    const q = Object.assign({}, s.q[cat]);
    if ((cat === 'train' || cat === 'bus') && q.trip !== 'round') delete q.ret;
    if (cat === 'flight') { if (q.trip === 'multi') { q.legs = q.legs.map((l) => Object.assign({}, l)); syncMulti(q); delete q.ret; delete q.flex; } else delete q.legs; }
    const err = validate(cat, q);
    if (err) { h().toast(err); return; }
    const key = qKey(cat, q);
    const cached = readCache()[key];
    status = await Providers.status();
    if (!force && cached && Date.now() - Date.parse(cached.at) < CACHE_MIN * 60e3) {
      Object.assign(R, cached, { key, cat, state: 'done', fromCache: true, open: {}, mc: {} });
      paint();
      return;
    }
    Object.assign(R, { key, cat, state: 'loading', runs: [], results: [], meta: {}, calendar: null, fromCache: false, open: {}, mc: {} });
    remember(cat, q);
    paint();
    const demo = h().S.prefs.showDemo;
    const [out, cal] = await Promise.all([
      Providers.search(cat, q, { demo }),
      cat === 'flight' && q.trip !== 'multi' ? Providers.calendar(q, { demo }) : Promise.resolve(null),
    ]);
    if (R.key !== key) return; // a newer search started
    const meta = Object.assign({}, ...out.runs.map((r) => r.meta || {}));
    Object.assign(R, { state: 'done', runs: out.runs.map(({ results, ...rest }) => Object.assign(rest, { count: results.length })), results: out.results, meta, at: out.at, calendar: cal });
    writeCache(key, { runs: R.runs, results: R.results, meta: R.meta, at: R.at, calendar: R.calendar });
    paint();
  }

  function validate(cat, q) {
    const today = h().isoDay(h().today());
    if (cat === 'stay' || cat === 'attraction') { if (!q.to || !q.to.trim()) return 'Enter a destination.'; }
    else if (cat === 'flight' && q.trip === 'multi') {
      for (const [i, l] of q.legs.entries()) {
        if (!l.from || !l.to || !l.from.trim() || !l.to.trim()) return `Flight ${i + 1}: enter where you are leaving from and going to.`;
        if (!l.date) return `Flight ${i + 1}: pick a date.`;
        if (i && l.date < q.legs[i - 1].date) return `Flight ${i + 1} can't leave before flight ${i}.`;
      }
    }
    else if (!q.from || !q.to || !q.from.trim() || !q.to.trim()) return 'Enter where you are leaving from and going to.';
    if (cat === 'flight' && (!Places.airport(q.from) || !Places.airport(q.to)) && !status.serpapi) { /* demo works with any text */ }
    const d = q.date || q.checkIn;
    if (d && d < today) return 'Pick a date from today on.';
    if (cat === 'stay' && q.checkOut <= q.checkIn) return 'Check-out must be after check-in.';
    if ((cat === 'flight' || cat === 'train' || cat === 'bus') && q.trip === 'round' && (!q.ret || q.ret < q.date)) return 'Pick a return date on or after departure.';
    return null;
  }

  function remember(cat, q) {
    const s = st();
    const label = cat === 'stay' || cat === 'attraction' ? q.to : cat === 'flight' && q.trip === 'multi' ? [q.legs[0].from, ...q.legs.map((l) => l.to)].map(cityOf).join(' → ') : `${cityOf(q.from)} → ${cityOf(q.to)}`;
    s.recent = [{ cat, q, label }, ...s.recent.filter((x) => !(x.cat === cat && x.label === label))].slice(0, 6);
    h().save();
  }

  // Re-render only the results area so typing in the form is never interrupted.
  function paint() {
    const el = document.getElementById('search-results');
    if (el && h().route() === 'search') { el.innerHTML = resultsHTML(); mount(); } else if (h().route() === 'search') h().render(true);
  }

  /* ---------- view ---------- */
  function view() {
    const s = st();
    return `<div class="stack-v search-page">
      <section class="card search-box" aria-label="Search travel">
        <div class="cat-tabs" role="tablist" aria-label="What to search">${CATS.map(([k, l, ic]) =>
          `<button role="tab" data-action="s-cat" data-cat="${k}" aria-selected="${s.cat === k}">${h().icon(ic)}<span>${l}</span></button>`).join('')}</div>
        ${formHTML(s)}
      </section>
      <div id="search-results">${resultsHTML()}</div>
    </div>`;
  }

  function field(label, input, cls = '') { return `<label class="field ${cls}"><span>${label}</span>${input}</label>`; }
  function formHTML(s) {
    const c = s.cat, q = s.q[c], esc = h().esc;
    const minD = h().isoDay(h().today());
    const inp = (name, val, attrs = '') => `<input type="text" name="${name}" value="${esc(val || '')}" autocomplete="off" spellcheck="false" ${attrs}>`;
    const date = (name, val, min = minD) => `<input type="date" name="${name}" value="${esc(val || '')}" min="${min}">`;
    const num = (name, val, max = 9) => `<input type="number" name="${name}" value="${val || 1}" min="1" max="${max}">`;
    let f;
    if (c === 'flight') {
      const tripSeg = `<div class="trip-type seg" role="group" aria-label="Trip type">${[['round', 'Round trip'], ['one', 'One way'], ['multi', 'Multi-city']].map(([k, l]) => `<button type="button" data-action="s-trip" data-trip="${k}" aria-pressed="${q.trip === k}">${l}</button>`).join('')}</div>`;
      const dl = `<datalist id="airports">${Places.airports.map((a) => `<option value="${a.city} (${a.code})">${a.country}</option>`).join('')}</datalist>`;
      if (q.trip === 'multi') {
        f = `${tripSeg}
        <ol class="mc-legs">${q.legs.map((l, i) => `<li class="mc-leg">
          <span class="mc-n" aria-hidden="true">${i + 1}</span>
          ${field('From', inp(`leg-${i}-from`, l.from, `list="airports" placeholder="City or airport" aria-label="Flight ${i + 1} from"`))}
          ${field('To', inp(`leg-${i}-to`, l.to, `list="airports" placeholder="City or airport" aria-label="Flight ${i + 1} to"`))}
          ${field('Date', `<input type="date" name="leg-${i}-date" value="${esc(l.date || '')}" min="${i ? esc(q.legs[i - 1].date || minD) : minD}" aria-label="Flight ${i + 1} date">`)}
          <button type="button" class="icon-btn mc-del" data-action="s-leg-del" data-i="${i}" aria-label="Remove flight ${i + 1}" ${q.legs.length <= 2 ? 'disabled' : ''}>${h().icon('x')}</button>
        </li>`).join('')}</ol>
        <div class="row mc-foot">${q.legs.length < 5 ? `<button type="button" class="btn btn-sm" data-action="s-leg-add">${h().icon('plus')}Add flight</button>` : '<span class="muted">Up to 5 flights</span>'}
          ${field('Travellers', num('adults', q.adults), 'mc-trav')}</div>
        ${dl}`;
      } else
      f = `${tripSeg}
        <div class="sgrid sgrid-flight">
          ${field('From', inp('from', q.from, 'list="airports" placeholder="City or airport" required'), 'f-from')}
          <button type="button" class="icon-btn swap" data-action="s-swap" aria-label="Swap origin and destination">${h().icon('swap')}</button>
          ${field('To', inp('to', q.to, 'list="airports" placeholder="City or airport" required'), 'f-to')}
          ${field('Depart', date('date', q.date))}
          ${q.trip === 'round' ? field('Return', date('ret', q.ret, q.date || minD)) : ''}
          ${field('Travellers', num('adults', q.adults))}
        </div>
        <label class="switch flex-sw"><input type="checkbox" name="flex" ${q.flex ? 'checked' : ''}><span class="track"></span><span class="lbl">Flexible dates: show the cheapest days nearby</span></label>
        ${dl}`;
    } else if (c === 'train' || c === 'bus') {
      f = `<div class="trip-type seg" role="group" aria-label="Trip type">${[['round', 'Round trip'], ['one', 'One way']].map(([k, l]) => `<button type="button" data-action="s-trip" data-trip="${k}" aria-pressed="${q.trip === k}">${l}</button>`).join('')}</div>
        <div class="sgrid sgrid-ground${q.trip === 'round' ? ' rt' : ''}">
          ${field('From', inp('from', q.from, 'placeholder="City or station" required'), 'f-from')}
          <button type="button" class="icon-btn swap" data-action="s-swap" aria-label="Swap origin and destination">${h().icon('swap')}</button>
          ${field('To', inp('to', q.to, 'placeholder="City or station" required'), 'f-to')}
          ${field('Depart', date('date', q.date))}
          ${q.trip === 'round' ? field('Return', date('ret', q.ret, q.date || minD)) : ''}
          ${field('Travellers', num('adults', q.adults))}
        </div>`;
    } else if (c === 'stay') {
      f = `<div class="sgrid sgrid-stay">
          ${field('Destination', inp('to', q.to, 'placeholder="City or area" required'), 'f-to')}
          ${field('Check-in', date('checkIn', q.checkIn))}
          ${field('Check-out', date('checkOut', q.checkOut, q.checkIn || minD))}
          ${field('Guests', num('guests', q.guests, 16))}
          ${field('Type', `<select name="type">${[['any', 'Any'], ['hostel', 'Hostels'], ['hotel', 'Hotels'], ['apartment', 'Apartments']].map(([k, l]) => `<option value="${k}" ${q.type === k ? 'selected' : ''}>${l}</option>`).join('')}</select>`)}
        </div>`;
    } else {
      f = `<div class="sgrid sgrid-attr">
          ${field('Destination', inp('to', q.to, 'placeholder="City" required'), 'f-to')}
          ${field('Looking for', inp('term', q.term, 'placeholder="Optional: museum, tour, cathedral…"'))}
          ${field('Visit date', date('date', q.date))}
        </div>`;
    }
    return `<form id="sform" class="sform" data-cat="${c}" novalidate>${f}
      <div class="sform-foot"><span class="muted src-hint">${sourceHint(c)}</span><button class="btn btn-primary btn-search" type="submit">${h().icon('search')}Search ${CATS.find((x) => x[0] === c)[1].toLowerCase()}</button></div></form>`;
  }

  function sourceHint(c) {
    const live = { flight: status.serpapi ? 'Live prices from Google Flights' : 'Demo fares until a flight provider key is added', train: 'Live timetables for trains and buses (FlixBus, national railways and more) from Transitous, with estimated fares', bus: 'Live bus timetables from Transitous, with estimated fares', stay: status.serpapi ? 'Live rates and photos from Google Hotels' : 'Demo stays until a hotel provider key is added', attraction: `Live attractions and photos from Wikipedia${status.viator ? ', tickets from Viator' : ''}` };
    return `${live[c]} · <a class="link" href="#preferences" data-action="s-providers">Data sources</a>`;
  }

  /* ---------- results ---------- */
  function resultsHTML() {
    const s = st();
    if (R.state === 'idle' || R.cat !== s.cat) return idleHTML(s);
    if (R.state === 'loading') return `<div class="card res-loading" aria-busy="true">${[0, 1, 2, 3].map(() => '<div class="skel"><i></i><i></i><i></i></div>').join('')}<p class="muted">Searching ${providerNames(s.cat)}…</p></div>`;
    const cat = R.cat;
    const all = R.results;
    const shown = sortList(cat, applyFilters(cat, all));
    const failed = R.runs.filter((r) => !r.ok);
    const summary = `<div class="res-summary">
      <div><b>${all.length ? `${shown.length} of ${all.length}` : 'No'} results</b> <span class="muted">${R.fromCache ? `· cached from ${h().rel(R.at)}` : `· searched ${h().rel(R.at)}`}</span></div>
      <div class="row src-row">${R.runs.filter((r) => r.ok && r.count).map((r) => srcTag(r.provider, r.count)).join('')}
        <button class="btn btn-sm" data-action="s-refresh">${h().icon('refresh')}Refresh</button></div>
      ${sortSeg(cat)}
    </div>`;
    const warn = failed.length ? `<div class="notice warn-n">${h().icon('info')}<span>${failed.map((r) => `${h().esc(Providers.byId(r.provider).name)}: ${h().esc(r.error)}`).join('<br>')}</span></div>` : '';
    const noLive = !R.runs.some((r) => r.ok && r.count && Providers.byId(r.provider).mode !== 'demo');
    const demoNote = noLive && all.length ? `<div class="notice">${h().icon('info')}<span>${demoReason(cat)}</span></div>` : '';
    let extra = '';
    if (cat === 'flight') extra = calendarStrip() + insightsCard();
    if (cat === 'attraction') extra = sagradaCard();
    let list;
    if (!shown.length) list = `<div class="card empty">${all.length ? 'No results match these filters. <button class="btn btn-sm" data-action="s-clear-filters">Clear filters</button>' : emptyReason(cat)}</div>`;
    else if (cat === 'stay') list = `<div class="cards res-cards">${shown.map(stayCard).join('')}</div>`;
    else if (cat === 'attraction') list = `<div class="cards res-cards">${shown.map(attrCard).join('')}</div>`;
    else if (shown.some((r) => r.dir === 'ret')) {
      const part = (dir, label) => {
        const rows = shown.filter((r) => (r.dir || 'out') === dir);
        const p = (rows[0] && rows[0].params) || {};
        return `<h3 class="dir-h">${label} <span class="muted">${h().esc(cityOf(p.from || ''))} → ${h().esc(cityOf(p.to || ''))}${p.date ? ' · ' + h().fdw(p.date) : ''}</span></h3>`
          + (rows.length ? `<div class="card res-list">${rows.map(transportRow).join('')}</div>` : '<div class="card empty">Nothing matches for this day.</div>');
      };
      list = part('out', 'Outbound') + part('ret', 'Return');
    }
    else list = `<div class="card res-list">${shown.map(transportRow).join('')}</div>`;
    return `<div class="search-body">${filtersHTML(cat, all)}<div class="res-col">${warn}${demoNote}${summary}${extra}${list}${attribution(cat)}</div></div>`;
  }

  function providerNames(cat) {
    return { flight: status.serpapi ? 'Google Flights' : 'demo fares', train: 'Transitous timetables', bus: 'Transitous timetables', stay: status.serpapi ? 'Google Hotels' : 'demo stays', attraction: 'Wikipedia' }[cat];
  }
  function demoReason(cat) {
    if (cat === 'flight' || cat === 'stay') return `These are <span class="pill demo">Demo</span> results with made-up names and prices. For real ${cat === 'flight' ? 'fares' : 'rates and photos'}, add a SerpApi key (free plan: 250 searches a month). <a class="link" href="#preferences" data-action="s-providers">How to connect</a>`;
    return 'Live results were not available, so only demo results are shown.';
  }
  function emptyReason(cat) {
    if ((cat === 'flight' || cat === 'stay') && !h().S.prefs.showDemo && !status.serpapi) return 'No live provider is connected for this category and demo data is hidden. Connect a provider in Settings, or turn demo data back on.';
    if (cat === 'train' || cat === 'bus') return `No ${cat === 'bus' ? 'bus' : 'train'} connections found in the Transitous timetables for that day. Try nearby cities or the other transport type.`;
    return 'Nothing found. Try another place or date.';
  }

  function srcTag(provider, count) {
    const p = Providers.byId(provider);
    const cls = p.mode === 'demo' ? 'demo' : p.mode === 'cached' ? 'neutral' : 'live';
    return `<span class="pill ${cls}" title="${h().esc(p.covers)}">${cls === 'live' ? '<i></i>' : ''}${p.mode === 'demo' ? 'Demo' : h().esc(p.name.replace(/ via SerpApi$/, ''))}${count != null ? ` · ${count}` : ''}</span>`;
  }
  const modePill = (r) => r.mode === 'demo' ? '<span class="pill demo">Demo</span>' : r.mode === 'cached' ? '<span class="pill neutral">Cached</span>' : `<span class="pill live" title="Fetched from ${h().esc(Providers.byId(r.provider).name)} for this search"><i></i>Live</span>`;

  function sortSeg(cat) {
    const s = st();
    const opts = cat === 'stay' ? [['cheapest', 'Cheapest'], ['rating', 'Top rated'], ['total', 'Lowest total']]
      : cat === 'attraction' ? [['popular', 'Most popular'], ['cheapest', 'Cheapest']]
      : [['cheapest', 'Cheapest'], ['fastest', 'Fastest'], ['earliest', 'Earliest'], ['latest', 'Latest']];
    const cur = s.sort[cat] || opts[0][0];
    return `<div class="seg sort-seg" role="group" aria-label="Sort results">${opts.map(([k, l]) => `<button data-action="s-sort" data-sort="${k}" aria-pressed="${cur === k}">${l}</button>`).join('')}</div>`;
  }

  function sortList(cat, list) {
    const s = st();
    const k = s.sort[cat] || (cat === 'attraction' ? 'popular' : 'cheapest');
    const price = (r) => (r.price == null ? Infinity : r.price);
    const by = {
      cheapest: (a, b) => price(a) - price(b) || (a.durMin || 0) - (b.durMin || 0),
      fastest: (a, b) => (a.durMin || 1e9) - (b.durMin || 1e9),
      earliest: (a, b) => (a.depLocal || '').localeCompare(b.depLocal || ''),
      latest: (a, b) => (b.depLocal || '').localeCompare(a.depLocal || ''),
      rating: (a, b) => (b.rating || 0) - (a.rating || 0),
      total: (a, b) => (a.total ?? Infinity) - (b.total ?? Infinity),
      popular: (a, b) => (b.mode !== 'demo') - (a.mode !== 'demo') || (b.popularity || 0) - (a.popularity || 0),
    }[k];
    return list.slice().sort(by);
  }

  const TIMES = [['morning', 'Morning', 5, 12], ['afternoon', 'Afternoon', 12, 18], ['evening', 'Evening', 18, 24], ['night', 'Night', 0, 5]];
  function applyFilters(cat, list) {
    const f = st().f[cat];
    return list.filter((r) => {
      if (r.mode === 'demo' ? !f.demo : !f.live) return false;
      if (r.operator && f.exOps.includes(r.operator)) return false;
      if (f.maxPrice != null && r.price != null && r.price > f.maxPrice) return false;
      if (f.maxDur != null && r.durMin != null && r.durMin > f.maxDur * 60) return false;
      if (f.transfers === '0' && r.transfers > 0) return false;
      if (f.transfers === '1' && r.transfers > 1) return false;
      if (f.times.length && r.depLocal) { const hr = +r.depLocal.slice(11, 13); if (!f.times.some((t) => { const x = TIMES.find((y) => y[0] === t); return hr >= x[2] && hr < x[3]; })) return false; }
      if (f.bag && !(r.baggage && /carry-on|included/i.test(r.baggage))) return false;
      if (f.types.length && r.type && !f.types.includes(r.type)) return false;
      if (f.rooms.length) { const rs = r.rooms || (r.room ? [r.room] : []); if (rs.length && !rs.some((x) => f.rooms.includes(x))) return false; }
      if (f.minRating && (r.rating || 0) < f.minRating) return false;
      if (f.official && !r.officialUrl) return false;
      return true;
    });
  }

  function filtersHTML(cat, all) {
    const f = st().f[cat], esc = h().esc;
    const box = (attrs, on, label) => `<label class="fcheck"><input type="checkbox" ${attrs} ${on ? 'checked' : ''}><span>${label}</span></label>`;
    const group = (title, body) => `<div class="fgroup"><h4>${title}</h4>${body}</div>`;
    const prices = all.map((r) => r.price).filter((p) => p != null);
    const ops = [...new Set(all.map((r) => r.operator).filter(Boolean))].sort();
    const modes = [...new Set(all.map((r) => r.mode === 'demo' ? 'demo' : 'live'))];
    let g = '';
    if (modes.length > 1) g += group('Source', box('data-sf="live"', f.live, 'Live and cached') + box('data-sf="demo"', f.demo, 'Demo'));
    if (prices.length) {
      const max = Math.ceil(Math.max(...prices)), min = Math.floor(Math.min(...prices));
      const v = f.maxPrice == null ? max : Math.min(f.maxPrice, max);
      g += group(`Max price <span class="muted fval">${h().money(v)}${cat === 'stay' ? ' / night' : ''}</span>`, `<input type="range" data-sf="maxPrice" min="${min}" max="${max}" step="1" value="${v}" aria-label="Maximum price">`);
    }
    if (cat === 'flight' || cat === 'train' || cat === 'bus') {
      g += group(cat === 'flight' ? 'Stops' : 'Transfers', `<div class="seg fseg">${[['any', 'Any'], ['0', cat === 'flight' ? 'Nonstop' : 'Direct'], ['1', '1 or fewer']].map(([k, l]) => `<button data-action="s-transfers" data-v="${k}" aria-pressed="${f.transfers === k}">${l}</button>`).join('')}</div>`);
      const durs = all.map((r) => r.durMin).filter(Boolean);
      if (durs.length) {
        const maxH = Math.ceil(Math.max(...durs) / 60), minH = Math.max(1, Math.floor(Math.min(...durs) / 60));
        const v = f.maxDur == null ? maxH : Math.min(f.maxDur, maxH);
        g += group(`Max journey time <span class="muted fval">${v} h</span>`, `<input type="range" data-sf="maxDur" min="${minH}" max="${maxH}" step="1" value="${v}" aria-label="Maximum journey time in hours">`);
      }
      g += group('Departure time', `<div class="chips">${TIMES.map(([k, l]) => `<button class="chip chip-sm" data-action="s-time" data-v="${k}" aria-pressed="${f.times.includes(k)}">${l}</button>`).join('')}</div>`);
      if (cat === 'flight') g += group('Bags', box('data-sf="bag"', f.bag, 'Carry-on included'));
    }
    if (cat === 'stay') {
      g += group('Property type', ['Hostel', 'Hotel', 'Apartment'].map((t) => box(`data-sf-list="types" value="${t}"`, f.types.includes(t), t + 's')).join(''));
      g += group('Room', ['Dorm bed', 'Private room', 'Entire place'].map((t) => box(`data-sf-list="rooms" value="${t}"`, f.rooms.includes(t), t)).join(''));
      g += group('Guest rating', `<div class="seg fseg">${[[0, 'Any'], [4, '4+'], [4.5, '4.5+']].map(([k, l]) => `<button data-action="s-rating" data-v="${k}" aria-pressed="${f.minRating === k}">${l}</button>`).join('')}</div>`);
    }
    if (cat === 'attraction') g += group('Links', box('data-sf="official"', f.official, 'Has an official website'));
    if (ops.length > 1 && cat !== 'stay' && cat !== 'attraction') {
      g += group(cat === 'flight' ? 'Airlines' : 'Operators', `<div class="fops">${ops.map((o) => box(`data-sf-op="${esc(o)}"`, !f.exOps.includes(o), esc(o))).join('')}</div>`);
    }
    return `<aside class="card filters" aria-label="Filters"><details${(R.fOpen ?? !matchMedia('(max-width: 600px)').matches) ? ' open' : ''}><summary><h3>Filters</h3><span class="f-more">Show</span><button class="link spacer" data-action="s-clear-filters">Reset</button></summary>${g}</details></aside>`;
  }

  /* ---------- result renderers ---------- */
  function trackBtn(r) {
    const tracked = h().S.trackers.find((t) => t.src && t.src.matchKey === r.matchKey && t.src.provider === r.provider);
    if (tracked) return `<a class="btn btn-sm is-tracked" href="#tracker-${h().esc(tracked.id)}">${h().icon('check')}Tracking</a>`;
    // The Sagrada Família already has a live availability tracker: send people there instead of a second, weaker one.
    if (r.cat === 'attraction' && /^sagrada fam/i.test(r.title) && h().T('sagrada')) return `<a class="btn btn-sm btn-primary" href="#tickets">${h().icon('radar')}Live availability</a>`;
    const label = r.cat === 'attraction' ? 'Watch dates' : 'Track price';
    return `<button class="btn btn-sm btn-primary" data-action="s-track" data-rid="${h().esc(r.id)}">${h().icon('radar')}${label}</button>`;
  }
  function bookBtn(r, label) {
    if (!r.bookUrl) return r.mode === 'demo' ? '<span class="muted demo-book" title="Demo results have no booking link">Not bookable</span>' : '';
    return `<a class="btn btn-sm" href="${h().esc(r.bookUrl)}" target="_blank" rel="noopener">${label || 'Book'} ${h().icon('external')}</a>`;
  }
  function transportRow(r) {
    const esc = h().esc;
    const shift = dayShift(r.depLocal, r.arrLocal);
    const stopsTxt = r.transfers === 0 ? (r.cat === 'flight' ? 'Nonstop' : 'Direct') : `${r.transfers} ${r.cat === 'flight' ? 'stop' : 'transfer'}${r.transfers > 1 ? 's' : ''}`;
    const icon = r.cat === 'flight' ? 'plane' : r.vehicle === 'bus' || (!r.vehicle && r.cat === 'bus') ? 'bus' : 'train';
    const logo = r.operatorLogo ? `<img class="op-logo" src="${esc(r.operatorLogo)}" alt="" loading="lazy">` : `<span class="op-ic">${h().icon(r.mixed ? 'train' : icon)}</span>`;
    const open = !!R.open[r.id];
    const legs = r.legs && r.legs.length ? `<button class="link legs-btn" data-action="s-legs" data-rid="${esc(r.id)}" aria-expanded="${open}">${open ? 'Hide' : 'Show'} journey details</button>
      ${open ? `<ol class="legs">${r.legs.map((l) => `<li><b>${timeOf(l.dep)}</b> ${esc(l.from)} <span class="muted">→</span> <b>${timeOf(l.arr)}</b> ${esc(l.to)}<br><small class="muted">${esc(l.operator)}${l.line ? ' · ' + esc(l.line) : ''} · ${esc(l.mode.replace(/_/g, ' ').toLowerCase())}</small></li>`).join('')}</ol>` : ''}` : '';
    return `<article class="res">
      <div class="res-op">${logo}<div><b>${esc(r.operator)}</b><small class="muted">${esc(r.flightNumbers || (r.title !== r.operator ? r.title : ''))}</small></div></div>
      <div class="res-time">
        <div class="tcol"><b>${timeOf(r.depLocal)}</b><small title="${esc(r.from)}">${esc(r.from)}</small></div>
        <div class="tline"><small>${durText(r.durMin)}</small><i></i><small class="${r.transfers ? '' : 'good'}">${stopsTxt}${r.layovers && r.layovers.length ? ' · ' + esc(r.layovers.join(', ')) : ''}</small></div>
        <div class="tcol"><b>${timeOf(r.arrLocal)}${shift ? `<sup>+${shift}</sup>` : ''}</b><small title="${esc(r.to)}">${esc(r.to)}</small></div>
      </div>
      <div class="res-price">
        ${r.priceEst ? `<b class="est" title="A typical fare range for this kind of service and distance, not a live price. Check the operator or Omio for the real fare.">~${h().money(r.price)}–${h().money(r.priceHi)}</b><small class="muted">${esc(r.priceNote)}</small>` : r.price != null ? `<b>${h().money(r.price)}</b><small class="muted">${esc(r.priceNote)}</small>` : `<span class="no-fare">${esc(r.priceNote)}</span>`}
        <div class="row res-tags">${modePill(r)}${r.priceEst ? '<span class="pill neutral" title="Estimated from distance and type of service">Estimate</span>' : ''}${r.baggage ? `<span class="pill neutral" title="${esc(r.baggage)}">${h().icon('bag')}${/carry-on|included/i.test(r.baggage) ? 'Bag incl.' : 'Bag info'}</span>` : ''}</div>
      </div>
      <div class="res-actions">${trackBtn(r)}${bookBtn(r, r.bookLabel && r.bookLabel !== 'Demo only' ? r.bookLabel.replace(/ website$/, '') : 'Book')}${r.compareUrl ? `<a class="btn btn-sm" href="${esc(r.compareUrl)}" target="_blank" rel="noopener" title="See real fares from every operator on Omio">Compare fares ${h().icon('external')}</a>` : ''}</div>
      ${legs || r.baggage ? `<div class="res-foot">${r.baggage ? `<span class="muted">${esc(r.baggage)}</span>` : ''}${legs}</div>` : ''}
      ${r.multi ? mcPanel(r) : ''}
    </article>`;
  }

  /* ---------- multi-city ---------- */
  // Google Flights prices a multi-city trip as a whole, but lists one leg at a time: each option here is
  // a first flight, and choosing the next flight asks Google again (one SerpApi search per leg).
  const mcState = (id) => (R.mc[id] = R.mc[id] || { picks: [], options: null, loading: false, error: null });
  const legLine = (o) => `${timeOf(o.depLocal)}–${timeOf(o.arrLocal)}${dayShift(o.depLocal, o.arrLocal) ? `<sup>+${dayShift(o.depLocal, o.arrLocal)}</sup>` : ''} · ${durText(o.durMin)} · ${o.transfers ? plural(o.transfers, 'stop') : 'Nonstop'}`;
  const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
  function mcPanel(r) {
    const esc = h().esc, H = h();
    const plan = r.params.legs || [];
    const m = R.mc[r.id] || { picks: [] };
    const cost = r.mode === 'demo' ? '' : ' · uses 1 search';
    const rows = plan.slice(1).map((l, k) => {
      const i = k + 1, pick = m.picks[k];
      const head = `<span class="mc-n">${i + 1}</span><div class="mc-what"><b>${esc(cityOf(l.from))} → ${esc(cityOf(l.to))}</b><small class="muted">${H.fdw(l.date)}</small></div>`;
      if (pick) return `<li class="mc-row done">${head}<div class="mc-pick"><div><b>${esc(pick.operator)}</b> <small class="muted">${esc(pick.flightNumbers || '')}</small><br><small>${legLine(pick)}</small></div></div>
        <button class="link" data-action="s-mc-undo" data-rid="${esc(r.id)}" data-i="${k}">Change</button></li>`;
      if (k !== m.picks.length) return `<li class="mc-row">${head}<div class="mc-pick muted"><small>Choose flight ${i} first</small></div></li>`;
      if (m.loading) return `<li class="mc-row">${head}<div class="mc-pick muted" aria-busy="true"><small>Finding flights…</small></div></li>`;
      const body = m.options ? `<ul class="mc-opts">${m.options.length ? m.options.map((o) => `<li>
          ${o.operatorLogo ? `<img class="op-logo" src="${esc(o.operatorLogo)}" alt="" loading="lazy">` : `<span class="op-ic">${H.icon('plane')}</span>`}
          <div><b>${esc(o.operator)}</b> <small class="muted">${esc(o.flightNumbers || '')}</small><br><small>${legLine(o)}</small></div>
          <div class="mc-price">${o.price != null ? `<b>${H.money(o.price)}</b><small class="muted">trip total</small>` : '<small class="muted">Price on Google Flights</small>'}</div>
          <button class="btn btn-sm" data-action="s-mc-pick" data-rid="${esc(r.id)}" data-oid="${esc(o.id)}">Choose</button></li>`).join('') : `<li class="mc-none muted">${r.mode === 'demo' ? 'No flights found for this leg.' : `Google Flights has no flights for this leg that can be booked together with this first flight. This is common with low-cost airlines. Try another first flight, or book the legs separately on <a class="link" href="${esc(r.bookUrl)}" target="_blank" rel="noopener">Google Flights</a>.`}</li>`}</ul>`
        : `<button class="btn btn-sm" data-action="s-mc-next" data-rid="${esc(r.id)}">Choose flight ${i + 1}${cost}</button>${m.error ? `<small class="bad">${esc(m.error)}</small>` : ''}`;
      return `<li class="mc-row open">${head}<div class="mc-pick">${body}</div></li>`;
    });
    const all = m.picks.length === plan.length - 1;
    const total = all ? [r, ...m.picks].reduce((p, o) => (o.price != null ? o.price : p), null) : null;
    return `<div class="mc-panel"><div class="mc-head"><b>Rest of the trip</b><span class="muted">${all ? `All flights chosen · whole trip ${H.money(total)} per traveller` : (r.mode === 'demo' ? 'Sample prices for the whole trip starting with this flight. Choose the next flights here.' : `Price shown is Google's lowest for the whole trip starting with this flight. Choose the next flights here or on ${esc(r.bookLabel)}.`)}</span></div>
      <ol class="mc-rows">${rows.join('')}</ol></div>`;
  }
  async function mcNext(id) {
    const root = R.results.find((x) => x.id === id);
    if (!root) return;
    const m = mcState(id);
    const prev = m.picks[m.picks.length - 1] || root;
    m.loading = true; m.error = null; paint();
    try { m.options = (await Providers.nextLeg(prev)).sort((a, b) => (a.price ?? 1e9) - (b.price ?? 1e9)); }
    catch (e) { m.error = e.message; }
    m.loading = false; paint();
  }
  // What gets tracked: the first flight, any later flights chosen, and the latest whole-trip price.
  function mcComposite(root) {
    const m = R.mc[root.id] || { picks: [] };
    const chosen = [root, ...m.picks];
    const last = { price: chosen.reduce((p, o) => (o.price != null ? o.price : p), null) };
    const sum = (o) => ({ from: o.from, to: o.to, dep: o.depLocal, arr: o.arrLocal, operator: o.operator, line: o.flightNumbers, durMin: o.durMin, transfers: o.transfers });
    return Object.assign({}, root, { price: last.price, multi: Object.assign({}, root.multi, { plan: root.params.legs, chosen: chosen.map(sum) }) });
  }

  const cover = (r) => (r.image ? `<img src="${h().esc(r.image)}" alt="${h().esc(r.title)}" loading="lazy" referrerpolicy="no-referrer">` : Scenes.forResult(r));
  // Property photo gallery (Google Hotels returns several photos per hostel or hotel).
  const gallery = (r) => {
    const imgs = r.images && r.images.length ? r.images : r.image ? [r.image] : [];
    if (!imgs.length) return cover(r);
    const i = Math.min(R.photo[r.id] || 0, imgs.length - 1);
    const esc = h().esc;
    return `<img src="${esc(imgs[i])}" alt="${esc(r.title)}, photo ${i + 1} of ${imgs.length}" loading="lazy" referrerpolicy="no-referrer">${imgs.length > 1 ? `
      <button class="ph-nav prev" data-action="s-photo" data-rid="${esc(r.id)}" data-d="-1" aria-label="Previous photo" ${i === 0 ? 'disabled' : ''}>${h().icon('back')}</button>
      <button class="ph-nav next" data-action="s-photo" data-rid="${esc(r.id)}" data-d="1" aria-label="Next photo" ${i === imgs.length - 1 ? 'disabled' : ''}>${h().icon('back')}</button>
      <span class="ph-count">${i + 1} / ${imgs.length}</span>` : ''}`;
  };
  function stayCard(r) {
    const esc = h().esc;
    const avTone = /limited|left/i.test(r.availability) ? 'warn' : /no rates|sold/i.test(r.availability) ? 'bad' : 'good';
    return `<article class="tcard rcard">
      <div class="cover">${gallery(r)}<div class="tl">${modePill(r)}<span class="pill neutral">${esc(r.type)}</span></div>${!r.image ? '<span class="pill neutral paused-tag">Illustration</span>' : ''}</div>
      <div class="t-title"><b title="${esc(r.title)}">${esc(r.title)}</b>${r.rating ? `<span class="muted nowrap" style="margin-left:auto">★ ${r.rating}${r.reviews ? ` (${Number(r.reviews).toLocaleString()})` : ''}</span>` : ''}</div>
      <div class="t-meta">${esc(r.location)}${r.room ? ' · ' + esc(r.room) : ''}<br><span class="${avTone}">${esc(r.availability)}</span> · ${esc(r.bookLabel)}</div>
      <div class="t-price"><b>${h().money(r.nightly)}</b><span class="muted">night</span><span class="muted">·</span><span>${r.total != null ? h().money(r.total) + ' total' : ''}</span><span class="muted">${r.nights} night${r.nights > 1 ? 's' : ''}</span></div>
      <div class="row">${trackBtn(r)}${bookBtn(r, 'View')}</div>
    </article>`;
  }
  function attrCard(r) {
    const esc = h().esc;
    return `<article class="tcard rcard">
      <div class="cover">${cover(r)}<div class="tl">${modePill(r)}</div>${r.imageCredit && r.imageCredit.url ? `<a class="credit" href="${esc(r.imageCredit.url)}" target="_blank" rel="noopener">${esc(r.imageCredit.label)}</a>` : ''}</div>
      <div class="t-title"><b title="${esc(r.title)}">${esc(r.title)}</b>${r.rating ? `<span class="muted nowrap" style="margin-left:auto">★ ${Math.round(r.rating * 10) / 10}</span>` : ''}</div>
      <div class="t-meta">${esc(r.desc || r.location)}</div>
      <div class="t-price">${r.price != null ? `<b>${h().money(r.price)}</b><span class="muted">${esc(r.priceNote)}</span>` : `<span class="muted">Prices and entry times on the official site</span>`}</div>
      <div class="row">${trackBtn(r)}${r.officialUrl ? `<a class="btn btn-sm" href="${esc(r.officialUrl)}" target="_blank" rel="noopener">Official site ${h().icon('external')}</a>` : ''}${r.bookUrl ? bookBtn(r, r.bookLabel) : ''}${r.infoUrl ? `<a class="link" href="${esc(r.infoUrl)}" target="_blank" rel="noopener">About</a>` : ''}</div>
    </article>`;
  }

  function sagradaCard() {
    const q = st().q.attraction;
    if (!/barcelona|sagrada/i.test(`${q.to} ${q.term}`)) return '';
    const t = h().T('sagrada');
    const L = h().L;
    let status = 'Checking…', tone = 'neutral';
    if (L.feed && q.date) { const s = Sagrada.dateStatus(L.feed, q.date).status; [status, tone] = h().STATUS[s] || h().STATUS.unknown; }
    const watching = t && q.date && t.dates.includes(q.date);
    const times = L.feed && q.date ? Sagrada.recentTimes(L.feed, q.date) : [];
    return `<section class="card sg-card"><div class="sg-art">${Scenes.forTracker({ id: 'sagrada' })}</div>
      <div class="sg-body"><div class="row"><b>Sagrada Família · basic entry</b><span class="pill live"><i></i>Live</span></div>
        <p class="muted">${q.date ? `${h().fdw(q.date)}: <span class="pill ${tone}">${h().esc(status)}</span>` : 'Pick a visit date to see availability.'}${times.length ? ` · entry times seen this week: ${times.map(h().esc).join(', ')}` : ''}</p>
        <p class="muted" style="font-size:12.5px">From the Sagrada Watcher feed you already monitor. Tickets are sold only on the official site.</p>
        <div class="row">${t ? (q.date ? `<button class="btn btn-sm ${watching ? '' : 'btn-primary'}" data-action="s-sagrada-watch">${h().icon(watching ? 'check' : 'radar')}${watching ? `Watching ${h().fd(q.date)}` : `Watch ${h().fd(q.date)}`}</button>` : '') : '<button class="btn btn-sm" data-action="restore-sagrada">Restore Sagrada tracker</button>'}
          <a class="btn btn-sm" href="#tickets">Availability calendar</a><a class="btn btn-sm" href="${Sagrada.BOOKING_URL}" target="_blank" rel="noopener">Official tickets ${h().icon('external')}</a></div></div></section>`;
  }

  function calendarStrip() {
    const q = st().q.flight;
    const c = R.calendar;
    if (!c || !q.flex) return '';
    const days = Object.keys(c.days).filter((d) => d >= h().isoDay(h().today())).sort();
    const around = days.filter((d) => Math.abs((new Date(d) - new Date(q.date)) / 864e5) <= 10);
    if (!around.length) return '';
    const ps = around.map((d) => c.days[d].p);
    const lo = Math.min(...ps), hi = Math.max(...ps);
    const cheapest = around.find((d) => c.days[d].p === lo);
    return `<section class="card cal-strip"><div class="card-h"><h3>Cheapest days to fly</h3><span class="sub">${c.mode === 'cached' ? 'Lowest fares other travellers found recently (Aviasales cache, 2–7 days old)' : 'Sample fares by departure day'}</span>${c.mode === 'cached' ? '<span class="pill neutral">Cached</span>' : '<span class="pill demo">Demo</span>'}
        <span class="spacer muted" style="font-size:12.5px">Cheapest: <b class="good">${h().fdw(cheapest)} · ${h().money(lo)}</b></span></div>
      <div class="strip">${around.map((d) => {
        const p = c.days[d].p, tone = p <= lo + (hi - lo) * 0.2 ? 'lo' : p >= hi - (hi - lo) * 0.2 ? 'hi' : '';
        return `<button class="sday ${tone} ${d === q.date ? 'sel' : ''}" data-action="s-pick-day" data-date="${d}" aria-pressed="${d === q.date}" aria-label="${h().fdw(d)}, ${h().money(p)}"><small>${h().fd(d, { weekday: 'short' })}</small><span>${h().fd(d)}</span><b>${h().money(p)}</b></button>`;
      }).join('')}</div></section>`;
  }

  function insightsCard() {
    const i = R.meta && R.meta.insights;
    if (!i) return '';
    const lvl = { low: ['Prices are low', 'good'], typical: ['Prices are typical', 'neutral'], high: ['Prices are high', 'bad'] }[i.level] || [`Prices are ${i.level}`, 'neutral'];
    return `<section class="card insights"><div class="card-h"><h3>Price insight</h3><span class="pill ${lvl[1]}">${lvl[0]}</span><span class="sub">From Google Flights for this route and date</span><span class="pill live spacer"><i></i>Live</span></div>
      <div class="ins-body"><dl class="kv"><dt>Lowest right now</dt><dd>${h().money(i.lowest)}</dd>${i.range ? `<dt>Usually costs</dt><dd>${h().money(i.range[0])} – ${h().money(i.range[1])}</dd>` : ''}</dl>
      ${i.history && i.history.length > 2 ? `<div class="fig fig-sm" data-ref-chart="1"></div><p class="chart-foot">Lowest price Google saw for this search over the last ${i.history.length} days (historical observations).</p>` : ''}</div></section>`;
  }

  function attribution(cat) {
    const used = new Set(R.runs.filter((r) => r.ok).map((r) => r.provider));
    const parts = [];
    if (used.has('transitous')) parts.push('Timetables: <a class="link" href="https://transitous.org/sources/" target="_blank" rel="noopener">Transitous and its data sources</a>, © OpenStreetMap contributors. Times are scheduled; check the operator before you travel. Fares are estimates from distance and type of service (low-cost operators like FlixBus and RegioJet, national railways, regional trains), not live prices: use Compare fares or the operator’s site for the real fare.');
    if (used.has('wikipedia')) parts.push('Attractions and photos: Wikipedia and Wikimedia Commons (each photo keeps its own licence); official websites from Wikidata.');
    if (used.has('serpapi-flights') || used.has('serpapi-hotels')) parts.push('Prices: Google Flights and Google Hotels through SerpApi. Prices can change before you book.');
    if (used.has('viator')) parts.push('Tickets and tours: Viator.');
    if (used.has('demo')) parts.push('Demo results are generated samples with made-up names. They are never real prices or availability.');
    return parts.length ? `<p class="attrib res-attrib">${parts.join(' ')}</p>` : '';
  }

  function idleHTML(s) {
    const ex = {
      flight: [['Minneapolis → Barcelona', { from: 'Minneapolis (MSP)', to: 'Barcelona (BCN)' }], ['Chicago → Lisbon', { from: 'Chicago (ORD)', to: 'Lisbon (LIS)' }], ['New York → Rome', { from: 'New York (JFK)', to: 'Rome (FCO)' }]],
      train: [['Prague → Vienna', { from: 'Prague', to: 'Vienna' }], ['Paris → Amsterdam', { from: 'Paris', to: 'Amsterdam' }], ['Munich → Zurich', { from: 'Munich', to: 'Zurich' }]],
      bus: [['Prague → Vienna', { from: 'Prague', to: 'Vienna' }], ['Berlin → Prague', { from: 'Berlin', to: 'Prague' }], ['Budapest → Vienna', { from: 'Budapest', to: 'Vienna' }]],
      stay: [['Barcelona', { to: 'Barcelona' }], ['Lisbon', { to: 'Lisbon' }], ['Prague', { to: 'Prague' }]],
      attraction: [['Barcelona', { to: 'Barcelona' }], ['Vienna', { to: 'Vienna' }], ['Lisbon', { to: 'Lisbon' }]],
    }[s.cat];
    const recent = s.recent.filter((r) => r.cat === s.cat);
    return `<div class="idle"><section class="card card-b">
        <h3>Try a search</h3><div class="chips" style="margin-top:10px">${ex.map(([l, v]) => `<button class="chip" data-action="s-example" data-v='${h().esc(JSON.stringify(v))}'>${h().esc(l)}</button>`).join('')}</div>
        ${recent.length ? `<h3 style="margin-top:18px">Recent</h3><div class="chips" style="margin-top:10px">${recent.map((r, i) => `<button class="chip" data-action="s-recent" data-i="${s.recent.indexOf(r)}">${h().icon('back', 'i rot')}${h().esc(r.label)}</button>`).join('')}</div>` : ''}
      </section>
      <section class="card card-b how"><h3>How it works</h3><ol><li><b>Search</b> and compare options from several sources at once.</li><li><b>Track</b> the ones you like: set a target and a maximum price.</li><li>Tyler’s Travel <b>checks them</b> and alerts your phone when the price drops or tickets open.</li></ol></section></div>`;
  }

  /* ---------- track sheet ---------- */
  function track(r) {
    const H = h(), esc = H.esc, s = st();
    const q = r.dir ? Object.assign({}, s.q[r.cat], r.params, { trip: 'one', ret: null }) : s.q[r.cat];
    const isAttr = r.cat === 'attraction';
    const unit = r.cat === 'stay' ? ' / night' : isAttr ? ' / person' : ' / traveller';
    const p = r.priceEst ? null : r.price;
    const trip = H.S.trips.find((t) => { const d = q.date || q.checkIn; return d && d >= H.addDays(t.from, -3) && d <= t.to; });
    const tripOpts = `<option value="">No trip</option>${H.S.trips.map((x) => `<option value="${esc(x.id)}" ${trip && trip.id === x.id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}<option value="__new">New trip…</option>`;
    const summary = isAttr ? `<b>${esc(r.title)}</b><span class="muted">${esc(r.location || '')}</span>`
      : r.cat === 'stay' ? `<b>${esc(r.title)}</b><span class="muted">${esc(r.location)} · ${H.fd(q.checkIn)} – ${H.fd(q.checkOut)}${r.room ? ' · ' + esc(r.room) : ''}</span>`
      : r.multi ? `<b>${esc([r.multi.plan[0].from, ...r.multi.plan.map((l) => l.to)].map(cityOf).join(' → '))}</b><span class="muted">Multi-city · ${r.multi.plan.length} flights · ${H.fd(r.multi.plan[0].date)} – ${H.fd(r.multi.plan[r.multi.plan.length - 1].date)} · ${r.multi.chosen.length} of ${r.multi.plan.length} chosen</span>`
      : `<b>${esc(cityOf(r.from))} → ${esc(cityOf(r.to))}</b><span class="muted">${esc(r.operator)} · ${H.fdw(q.date)} · ${timeOf(r.depLocal)}–${timeOf(r.arrLocal)} · ${durText(r.durMin)}</span>`;
    const priceBlock = isAttr ? `
        <label class="field"><span>Visit dates to watch</span><input type="text" name="dates" value="${esc(q.date || '')}" placeholder="2026-12-29, 2026-12-30"><small>Separate dates with commas.</small></label>
        <label class="field"><span>Admission times to watch (optional)</span><input type="text" name="times" placeholder="10:00, 10:30"><small>Leave empty to watch any time.</small></label>
        ${p != null ? `<label class="field"><span>Target price per person ($)</span><input type="number" name="target" min="1" value="${Math.round(p * 0.9)}"></label>` : ''}`
      : `<div class="grid-2">
        ${p == null ? `<label class="field"><span>Fare you see now ($${unit})</span><input type="number" name="current" min="1" placeholder="Optional"><small>${esc(r.priceNote)}. ${r.bookUrl ? `<a class="link" href="${esc(r.bookUrl)}" target="_blank" rel="noopener">Open ${esc(r.bookLabel)}</a>` : ''}</small></label>` : ''}
        <label class="field"><span>Target price ($${unit})</span><input type="number" name="target" min="1" ${p != null ? `value="${Math.round(p * 0.9)}"` : 'placeholder="Alert at or below"'}><small>Alert when it drops to this.</small></label>
        <label class="field"><span>Maximum you would pay ($${unit})</span><input type="number" name="maxPrice" min="1" ${p != null ? `value="${Math.round(p * 1.1)}"` : ''}><small>Flags the tracker if the price goes above.</small></label>
        </div>`;
    const body = `<div class="track-sum">${r.image ? `<img src="${esc(r.image)}" alt="" referrerpolicy="no-referrer">` : `<span class="thumb">${r.cat === 'stay' ? Scenes.forResult(r) : H.icon(r.cat === 'flight' ? 'plane' : r.cat === 'bus' ? 'bus' : r.cat === 'train' ? 'train' : 'ticket')}</span>`}
        <div>${summary}<div class="row" style="margin-top:4px">${p != null ? `<b>${H.money(p)}</b><span class="muted">${esc(r.priceNote)}</span>` : ''}${modePill(r)}</div></div></div>
      <form id="trackform" class="stack-v" style="gap:12px" novalidate>${priceBlock}
        <div class="pref-rows card">
          <div class="pref-row"><div class="txt"><b>Automatic monitoring</b><span>${monitorNote(r)}</span></div><label class="switch"><input type="checkbox" name="monitoring" ${monitorDefault(r) ? 'checked' : ''} aria-label="Automatic monitoring"><span class="track"></span></label></div>
          <div class="pref-row"><div class="txt"><b>Phone notifications</b><span>${H.S.prefs.ntfyTopic ? 'Sent through ntfy.' : 'Set up ntfy in Settings to get pushes; alerts are listed here either way.'}</span></div><label class="switch"><input type="checkbox" name="notify" checked aria-label="Phone notifications"><span class="track"></span></label></div>
        </div>
        <label class="field"><span>Add to trip</span><select name="trip">${tripOpts}</select></label>
        <p id="trackerr" class="bad" style="font-size:13px" hidden></p></form>`;
    const foot = `<button class="btn" data-close>Cancel</button><button class="btn btn-primary" form="trackform" type="submit">${isAttr ? 'Start watching' : 'Track price'}</button>`;
    H.openSheet(isAttr ? 'Watch this attraction' : 'Track this price', body, foot, (scrim) => {
      scrim.querySelector('#trackform').addEventListener('submit', (e) => {
        e.preventDefault();
        const f = Object.fromEntries(new FormData(e.target));
        const err = (m) => { const el = scrim.querySelector('#trackerr'); el.textContent = m; el.hidden = false; };
        const opts = { target: +f.target || null, maxPrice: +f.maxPrice || null, current: +f.current || null, monitoring: !!f.monitoring, notify: !!f.notify, trip: f.trip };
        if (isAttr) {
          opts.dates = String(f.dates || '').split(/[,\s]+/).filter((d) => /^\d{4}-\d\d-\d\d$/.test(d));
          if (!opts.dates.length) return err('Enter at least one visit date as YYYY-MM-DD.');
          opts.times = String(f.times || '').split(/[,\s]+/).filter((t) => /^\d{1,2}:\d\d$/.test(t));
        }
        if (opts.target && opts.maxPrice && opts.maxPrice < opts.target) return err('The maximum should be at or above the target.');
        if (opts.trip === '__new') opts.trip = H.newTripFor(r, q);
        const t = H.createFromResult(r.priceEst ? Object.assign({}, r, { price: null }) : r, q, opts, R.meta);
        H.closeSheet();
        H.toast(`Tracking ${t.short || t.name}.`, 'Open', () => { location.hash = 'tracker-' + t.id; });
        paint();
      });
    });
  }
  function monitorNote(r) {
    if (r.mode === 'demo') return 'Demo: use “Simulate price check” on the tracker to see how alerts work.';
    if (r.provider === 'transitous') return 'Checks once a day that this connection still runs. Fares shown in search are estimates, so log the real fare yourself to build price history.';
    if (r.provider === 'wikipedia') return 'Reminds you about these dates. No live ticket feed exists for this attraction.';
    if (r.multi) return `Off by default. Turn on to re-check Google's lowest whole-trip price starting with your first flight every ${h().S.prefs.providerEvery} hours (1 search each).`;
    return `Off by default for flights and stays. Turn on to re-check ${Providers.byId(r.provider).name.replace(/ via SerpApi$/, '')} every ${h().S.prefs.providerEvery} hours while Tyler’s Travel is open.`;
  }
  // Live flights and stays use paid provider searches, so they start unmonitored until you turn it on.
  const monitorDefault = (r) => !(r.mode !== 'demo' && (r.cat === 'flight' || r.cat === 'stay'));

  /* ---------- events ---------- */
  function readForm() {
    const form = document.getElementById('sform');
    if (!form) return;
    const s = st();
    const q = s.q[s.cat];
    for (const el of form.elements) {
      if (!el.name) continue;
      const lm = el.name.match(/^leg-(\d+)-(from|to|date)$/);
      if (lm) { if (q.legs[+lm[1]]) q.legs[+lm[1]][lm[2]] = el.value; continue; }
      q[el.name] = el.type === 'checkbox' ? el.checked : el.type === 'number' ? Math.max(1, +el.value || 1) : el.value;
    }
    if (s.cat === 'flight' && q.trip === 'multi') syncMulti(q);
  }
  // Keep the single-trip fields in step with the legs (labels, trips and recents use them).
  function syncMulti(q) {
    q.from = q.legs[0].from; q.to = q.legs[q.legs.length - 1].to; q.date = q.legs[0].date;
  }

  function onClick(e, a) {
    const s = st(), d = a.dataset;
    switch (d.action) {
      case 's-cat': readForm(); s.cat = d.cat; h().save(); h().render(true); if (R.cat !== s.cat) R.state = 'idle'; return true;
      case 's-trip': { readForm(); const q = s.q[s.cat]; q.trip = d.trip; if (d.trip === 'round' && (!q.ret || q.ret < q.date)) q.ret = addDays(q.date, 7); h().save(); h().render(true); return true; }
      case 's-leg-add': {
        readForm(); const L = s.q.flight.legs, last = L[L.length - 1];
        L.push({ from: last.to, to: '', date: last.date ? addDays(last.date, 4) : '' });
        h().save(); h().render(true);
        const inp = document.querySelector(`[name="leg-${L.length - 1}-to"]`); if (inp) inp.focus();
        return true;
      }
      case 's-leg-del': readForm(); if (s.q.flight.legs.length > 2) s.q.flight.legs.splice(+d.i, 1); h().save(); h().render(true); return true;
      case 's-mc-next': mcNext(d.rid); return true;
      case 's-mc-pick': {
        const m = R.mc[d.rid]; const o = m && (m.options || []).find((x) => x.id === d.oid);
        if (!o) return true;
        m.picks.push(o); m.options = null; m.error = null; paint();
        return true;
      }
      case 's-mc-undo': { const m = R.mc[d.rid]; if (m) { m.picks = m.picks.slice(0, +d.i); m.options = null; m.error = null; } paint(); return true; }
      case 's-swap': { readForm(); const q = s.q[s.cat]; [q.from, q.to] = [q.to, q.from]; h().save(); h().render(true); return true; }
      case 's-sort': s.sort[R.cat] = d.sort; h().save(); paint(); return true;
      case 's-transfers': s.f[R.cat].transfers = d.v; h().save(); paint(); return true;
      case 's-rating': s.f[R.cat].minRating = +d.v; h().save(); paint(); return true;
      case 's-time': { const f = s.f[R.cat]; f.times = f.times.includes(d.v) ? f.times.filter((x) => x !== d.v) : [...f.times, d.v]; h().save(); paint(); return true; }
      case 's-clear-filters': e.preventDefault(); s.f[R.cat] = undefined; st(); h().save(); paint(); return true;
      case 's-refresh': run(true); return true;
      case 's-legs': R.open[d.rid] = !R.open[d.rid]; paint(); return true;
      case 's-photo': {
        const r = R.results.find((x) => x.id === d.rid);
        const n = (r && r.images && r.images.length) || 1;
        R.photo[d.rid] = Math.max(0, Math.min(n - 1, (R.photo[d.rid] || 0) + +d.d));
        paint();
        const again = document.querySelector(`[data-action=s-photo][data-rid="${d.rid}"][data-d="${d.d}"]`);
        if (again && !again.disabled) again.focus();
        return true;
      }
      case 's-track': { const r = R.results.find((x) => x.id === d.rid); if (r) track(r.multi ? mcComposite(r) : r); return true; }
      case 's-pick-day': readForm(); s.q.flight.date = d.date; if (s.q.flight.ret && s.q.flight.ret < d.date) s.q.flight.ret = addDays(d.date, 7); h().save(); h().render(true); run(); return true;
      case 's-example': readForm(); Object.assign(s.q[s.cat], JSON.parse(d.v)); h().save(); h().render(true); run(); return true;
      case 's-recent': { const r = s.recent[+d.i]; s.cat = r.cat; s.q[r.cat] = Object.assign({}, s.q[r.cat], r.q); h().save(); h().render(true); run(); return true; }
      case 's-providers': h().S.ui.prefsAnchor = 'providers'; return false;
      case 's-sagrada-watch': {
        const q = s.q.attraction, t = h().T('sagrada');
        if (t && q.date) h().watchSagradaDate(q.date);
        paint(); return true;
      }
    }
    return false;
  }

  function onChange(el) {
    const s = st();
    if (el.closest('#sform')) {
      readForm(); h().save();
      if (el.name === 'date' || el.name === 'checkIn' || el.name === 'flex' || el.name === 'trip' || /^leg-\d+-date$/.test(el.name)) h().render(true);
      return true;
    }
    if (el.dataset.sf) {
      const f = s.f[R.cat];
      const k = el.dataset.sf;
      f[k] = el.type === 'checkbox' ? el.checked : +el.value;
      h().save(); paint(); return true;
    }
    if (el.dataset.sfList) {
      const f = s.f[R.cat], k = el.dataset.sfList;
      f[k] = el.checked ? [...new Set([...f[k], el.value])] : f[k].filter((x) => x !== el.value);
      h().save(); paint(); return true;
    }
    if (el.dataset.sfOp != null) {
      const f = s.f[R.cat], o = el.dataset.sfOp;
      f.exOps = el.checked ? f.exOps.filter((x) => x !== o) : [...f.exOps, o];
      h().save(); paint(); return true;
    }
    return false;
  }

  // Live label next to range sliders while dragging.
  function onInput(el) {
    if (el.dataset.sf === 'maxPrice' || el.dataset.sf === 'maxDur') {
      const v = el.closest('.fgroup').querySelector('.fval');
      if (v) v.textContent = el.dataset.sf === 'maxDur' ? `${el.value} h` : h().money(+el.value) + (R.cat === 'stay' ? ' / night' : '');
      return true;
    }
    return false;
  }

  function onSubmit(e) {
    if (e.target.id !== 'sform') return false;
    e.preventDefault();
    readForm(); h().save(); run();
    return true;
  }

  // Charts inside results (route price history from Google Flights).
  function mount() {
    const el = document.querySelector('[data-ref-chart]');
    const i = R.meta && R.meta.insights;
    if (el && i && i.history) PriceChart.mount(el, { history: i.history, target: null, show: { target: false, avg: true, low: true } });
    const sel = document.querySelector('.strip .sday.sel');
    if (sel) sel.parentElement.scrollLeft = sel.offsetLeft - sel.parentElement.offsetLeft - sel.parentElement.clientWidth / 2 + sel.offsetWidth / 2;
    Providers.status().then((s) => {
      const changed = s.serpapi !== status.serpapi || s.viator !== status.viator || s.proxy !== status.proxy;
      status = s;
      const hint = document.querySelector('.src-hint');
      if (changed && hint) hint.innerHTML = sourceHint(st().cat);
    });
  }

  document.addEventListener('toggle', e => { if (e.target.matches && e.target.matches('.filters > details')) R.fOpen = e.target.open; }, true);
  window.SearchUI = { view, onClick, onChange, onInput, onSubmit, mount, results: () => R, run };
})();
