// TravelWatch: routing, views, monitoring and alerts.
{
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const money = (v) => PriceChart.money(v, '$');
  const KEY = 'travelwatch-v1';

  /* ---------- icons ---------- */
  const ICONS = {
    home: '<path d="M4 10.5 12 4l8 6.5V20H4z"/><path d="M10 20v-5h4v5"/>',
    radar: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.5"/><path d="M12 12 17.5 6.5"/>',
    tag: '<path d="M3.5 12.5V4.5h8l9 9-8 8z"/><circle cx="8" cy="9" r="1.4"/>',
    ticket: '<path d="M4 7h16v3a2 2 0 0 0 0 4v3H4v-3a2 2 0 0 0 0-4z"/><path d="M14 7.5v9" stroke-dasharray="2 2"/>',
    map: '<path d="M9 4 3.5 6v14L9 18l6 2 5.5-2V4L15 6z"/><path d="M9 4v14M15 6v14"/>',
    wallet: '<rect x="3.5" y="6" width="17" height="13" rx="2"/><path d="M3.5 9.5h17M16 14h1.5"/>',
    bell: '<path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
    bellOff: '<path d="M6 16V11a6 6 0 0 1 9.5-4.9M18 11v5l1.5 2H8"/><path d="M10 20.5a2 2 0 0 0 4 0M4 4l16 16"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M5.6 18.4l1.8-1.8M16.6 7.4l1.8-1.8"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
    trash: '<path d="M5 7h14M10 7V4.5h4V7M7 7l1 13h8l1-13"/>',
    back: '<path d="M15 5l-7 7 7 7"/>',
    down: '<path d="M4 7l6 6 4-4 6 6"/><path d="M20 11v4h-4"/>',
    up: '<path d="M4 17l6-6 4 4 6-6"/><path d="M20 13V9h-4"/>',
    plane: '<path d="M2.5 13.5 21 6l-4 14-5-5-4 3v-5z"/>',
    bed: '<path d="M3 18V7M3 13h18v5M21 13a3 3 0 0 0-3-3h-7v3"/><circle cx="7" cy="10.5" r="1.5"/>',
    refresh: '<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 5v6h-6"/>',
    external: '<path d="M14 4h6v6M20 4l-9 9M18 14v5H5V6h5"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    more: '<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>',
    info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8h.01"/>',
    send: '<path d="M4 12 20 4l-6 16-3-7z"/>',
    pause: '<path d="M9 6v12M15 6v12"/>',
    phone: '<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/>',
    calendar: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
    train: '<rect x="6" y="3.5" width="12" height="13" rx="3"/><path d="M6 10h12M9 20l1.5-3.5M15 20l-1.5-3.5"/><circle cx="9.5" cy="13.5" r=".6"/><circle cx="14.5" cy="13.5" r=".6"/>',
    bus: '<rect x="4.5" y="4" width="15" height="13" rx="2.5"/><path d="M4.5 10.5h15M8 17v2.5M16 17v2.5"/><circle cx="8" cy="14" r=".6"/><circle cx="16" cy="14" r=".6"/>',
    swap: '<path d="M7 4 3.5 7.5 7 11M3.5 7.5h13M17 13l3.5 3.5L17 20M20.5 16.5h-13"/>',
    bag: '<rect x="5" y="7.5" width="14" height="12" rx="2"/><path d="M9 7.5V5h6v2.5M9 11v5M15 11v5"/>',
    log: '<path d="M12 5v14M5 12h14"/><circle cx="12" cy="12" r="9"/>',
  };
  const icon = (n, cls = 'i') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ''}</svg>`;

  /* ---------- dates ---------- */
  const pad = (n) => String(n).padStart(2, '0');
  const isoDay = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const noon = (iso) => new Date(iso + 'T12:00:00');
  const today = () => { const d = new Date(); d.setHours(12, 0, 0, 0); return d; };
  const fd = (iso, o = { month: 'short', day: 'numeric' }) => noon(iso).toLocaleDateString('en-US', o);
  const fdw = (iso) => fd(iso, { weekday: 'short', month: 'short', day: 'numeric' });
  const fdt = (ts) => new Date(ts).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
  const daysUntil = (iso) => Math.round((noon(iso) - today()) / 864e5);
  const nightsOf = (t) => Math.max(1, Math.round((noon(t.checkOut) - noon(t.checkIn)) / 864e5));
  const addDays = (iso, n) => { const d = noon(iso); d.setDate(d.getDate() + n); return isoDay(d); };
  const TRANSPORT = ['flight', 'train', 'bus'];
  const isTransport = (t) => TRANSPORT.includes(t.kind);
  const timeOf = (local) => (local ? String(local).slice(11, 16) : '');
  function rel(ts) {
    const s = (Date.now() - new Date(ts).getTime()) / 1000;
    if (s < 60) return 'just now';
    if (s < 3600) return Math.round(s / 60) + ' min ago';
    if (s < 86400) return Math.round(s / 3600) + ' h ago';
    const d = Math.round(s / 86400);
    return d === 1 ? 'yesterday' : d + ' days ago';
  }
  const plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');

  /* ---------- state ---------- */
  const clone = (o) => JSON.parse(JSON.stringify(o));
  function defaults() {
    return {
      trackers: clone(DEMO.trackers),
      notifications: clone(DEMO.notifications),
      trips: clone(DEMO.trips),
      sagradaPrev: null,
      staleWarned: false,
      prefs: {
        ntfyTopic: '', ntfyServer: 'https://ntfy.sh', browserPush: false,
        types: { drop: true, target: true, deal: true, availability: true, prediction: true, system: true },
        quiet: { on: false, from: '22:00', to: '07:00' }, urgentBypass: true,
        checkEvery: 5, providerEvery: 6, showDemo: true,
      },
      ui: { chartId: 'bcn-msp', range: 90, show: { target: true, avg: true, low: true }, cat: 'all', savedOnly: false, sort: 'recent', alertFilter: 'all', tableFilter: 'all' },
    };
  }
  function rebase(h) {
    const t = today(), n = h.length;
    return h.map((pt, i) => { const d = new Date(t); d.setDate(d.getDate() - (n - 1 - i)); return { d: isoDay(d), p: pt.p }; });
  }
  function load() {
    const base = defaults();
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const s = JSON.parse(raw);
        const merged = Object.assign(base, s);
        merged.prefs = Object.assign(defaults().prefs, s.prefs);
        merged.prefs.types = Object.assign(defaults().prefs.types, s.prefs && s.prefs.types);
        merged.prefs.quiet = Object.assign(defaults().prefs.quiet, s.prefs && s.prefs.quiet);
        merged.ui = Object.assign(defaults().ui, s.ui);
        merged.ui.show = Object.assign(defaults().ui.show, s.ui && s.ui.show);
        merged.trackers.forEach((t) => { if (t.history && t.demo) t.history = rebase(t.history); }); // real observations keep their dates
        return merged;
      }
    } catch (e) { /* storage unavailable: run on defaults */ }
    return base;
  }
  let S = load();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* ignore */ } };
  const L = { state: 'loading', source: null, feed: null, snap: null, checkedAt: null, error: null, timer: null, checking: false };
  let query = '';

  const T = (id) => S.trackers.find((t) => t.id === id);
  const shown = () => S.trackers.filter((t) => S.prefs.showDemo || !t.demo);
  const priced = (t) => t.kind !== 'tickets' && t.history && t.history.length >= 1;
  const tripOf = (t) => S.trips.find((x) => x.id === t.trip);

  /* ---------- metrics ---------- */
  function metrics(t) {
    if (!priced(t)) return null;
    const p = t.history.map((h) => h.p);
    const cur = p[p.length - 1];
    const low = Math.min(...p), high = Math.max(...p);
    const lowAt = t.history[p.indexOf(low)].d;
    const avg = p.reduce((a, b) => a + b, 0) / p.length;
    let j = p.length - 2;
    while (j >= 0 && p[j] === cur) j--;
    const lastChange = j >= 0 ? { delta: cur - p[j], days: p.length - 2 - j } : null;
    const qty = t.kind === 'stay' ? nightsOf(t) : t.passengers || 1;
    const trend14 = cur - p[Math.max(0, p.length - 15)];
    const n = p.length;
    // Share of recorded prices that were higher than today's: "cheaper than 80% of prices seen".
    const pctile = n >= 5 ? Math.round((p.filter((x) => x > cur).length / (n - 1)) * 100) : null;
    const first = p[0];
    const wk = p[Math.max(0, n - 8)];
    let deal;
    if (t.maxPrice && cur > t.maxPrice) deal = { label: 'Over your max', tone: 'bad' };
    else if (t.target && cur <= t.target) deal = { label: 'Below target', tone: 'good' };
    else if (n < 5) deal = { label: n === 1 ? 'First price recorded' : 'Building history', tone: 'neutral' };
    else if (cur <= low * 1.03) deal = { label: `Near ${t.demo ? '90-day' : 'recorded'} low`, tone: 'good' };
    else if (cur < avg * 0.85) deal = { label: 'Well below average', tone: 'good' };
    else if (cur < avg) deal = { label: 'Below average', tone: 'neutral' };
    else if (cur > avg * 1.08) deal = { label: 'Expensive', tone: 'bad' };
    else deal = { label: 'Above average', tone: 'warn' };
    return { cur, low, lowAt, high, avg, lastChange, qty, total: cur * qty, trend14, deal, n, pctile,
      pctFirst: first ? (cur - first) / first : 0, pct7: wk ? (cur - wk) / wk : 0,
      savings: Math.max(0, avg - cur) * qty, vsTarget: t.target ? cur - t.target : null, pctVsAvg: (cur - avg) / avg };
  }

  const STATUS = {
    on_sale: ['On sale', 'good'], sold_out: ['Sold out', 'bad'], closed: ['Closed', 'neutral'],
    not_released: ['Not released yet', 'neutral'], past: ['Past', 'neutral'], unknown: ['Unknown', 'neutral'], limited: ['Limited', 'warn'],
  };

  function sagradaInfo() {
    const t = T('sagrada');
    if (!t || !L.snap) return null;
    const rows = t.dates.map((d) => ({ date: d, ...(L.snap[d] || { status: 'unknown' }) }));
    const onSale = rows.filter((r) => r.status === 'on_sale');
    const lastBack = rows.map((r) => r.lastCameBackAt).filter(Boolean).sort().pop() || null;
    const weekAgo = new Date(Date.now() - 7 * 864e5).toISOString();
    const reopenedThisWeek = rows.filter((r) => r.lastCameBackAt && r.lastCameBackAt > weekAgo).length;
    return { rows, onSale, lastBack, reopenedThisWeek };
  }

  function availability(t) {
    if (t.id === 'sagrada') {
      if (!L.snap) return { text: 'Checking…', tone: 'neutral' };
      const i = sagradaInfo();
      if (i.onSale.length) return { text: `On sale · ${plural(i.onSale.length, 'date')}`, tone: 'good' };
      return { text: `Sold out · ${plural(i.rows.length, 'date')} watched`, tone: 'bad' };
    }
    const a = t.availability || 'Unknown';
    return { text: a, tone: /sold out|no longer|not in/i.test(a) ? 'bad' : /limited|few|left/i.test(a) ? 'warn' : /watching|unknown/i.test(a) ? 'neutral' : 'good' };
  }

  function predict(t) {
    const m = metrics(t);
    if (!m) return null;
    const days = daysUntil(t.date || t.checkIn);
    if (t.target && m.cur <= t.target)
      return { rec: 'Book now', tone: 'good', conf: 0.8, why: `${money(m.cur)} is ${money(t.target - m.cur)} under your target${m.cur <= m.low * 1.02 && m.n >= 5 ? ` and the lowest price ${t.demo ? 'in 90 days' : 'recorded'}` : ''}. Prices this low rarely last.` };
    if (m.n < 5)
      return { rec: 'Keep watching', tone: 'neutral', conf: 0.3, why: `Only ${plural(m.n, 'price')} recorded so far. A buy-or-wait estimate needs about a week of checks.` };
    if (days <= 21)
      return { rec: 'Book soon', tone: 'warn', conf: 0.7, why: `${plural(days, 'day')} to go. Prices like this usually rise in the last three weeks, and it is ${money(m.cur - m.low)} above its 90-day low.` };
    if (m.trend14 < 0)
      return { rec: 'Wait', tone: 'neutral', conf: 0.55, why: `Down ${money(-m.trend14)} over the last 14 days with ${days} days to go. Waiting a week or two may pay off.` };
    return { rec: 'Keep watching', tone: 'neutral', conf: 0.5, why: `Up ${money(Math.max(0, m.trend14))} in 14 days with ${days} days to go. No strong signal yet.` };
  }

  /* ---------- small renderers ---------- */
  // Demo = sample data · Live = recorded from a provider · Cached = provider cache · Manual = prices you logged.
  function srcPill(t) {
    if (t.demo) return '<span class="pill demo" title="Sample data, not a real monitored price">Demo</span>';
    if (t.id === 'sagrada') return `<span class="pill live ${L.source === 'live' ? 'pulse' : ''}"><i></i>${L.source === 'snapshot' ? 'Snapshot' : 'Live'}</span>`;
    const p = t.src && Providers.byId(t.src.provider);
    if (t.priceSource === 'manual' || !p) return `<span class="pill neutral" title="Prices you logged yourself${p ? '; schedule from ' + esc(p.name) : ''}">Manual</span>`;
    if (p.mode === 'cached') return '<span class="pill neutral" title="Cached provider prices">Cached</span>';
    if (p.id === 'wikipedia') return '<span class="pill neutral" title="Details and photo from Wikipedia. There is no live ticket feed for this attraction.">Info only</span>';
    return `<span class="pill live" title="Prices recorded from ${esc(p.name)}"><i></i>Live</span>`;
  }
  const tonePill = (label, tone) => `<span class="pill ${tone === 'neutral' ? 'neutral' : tone}">${esc(label)}</span>`;
  const art = (t) => (t.image ? `<img src="${esc(t.image)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : Scenes.forTracker(t));
  const thumb = (t) => `<span class="thumb">${art(t)}</span>`;
  const sw = (id, field, on, label) => `<label class="switch" title="${field === 'monitoring' ? 'Monitoring' : 'Notifications'}"><input type="checkbox" data-toggle="${field}" data-id="${esc(id)}" ${on ? 'checked' : ''} aria-label="${esc(label)}"><span class="track"></span></label>`;
  const changeText = (m) => {
    if (!m || !m.lastChange) return '<span class="muted">No change</span>';
    const d = m.lastChange.delta;
    const when = m.lastChange.days === 0 ? 'today' : m.lastChange.days === 1 ? 'yesterday' : m.lastChange.days + 'd ago';
    return `<span class="${d < 0 ? 'good' : 'bad'} nowrap">${d < 0 ? '−' : '+'}${money(Math.abs(d))}</span> <span class="muted nowrap">${when}</span>`;
  };
  const priceUnit = (t) => (t.kind === 'stay' ? ' <span class="muted">/ night</span>' : '');
  const KIND_ICON = { flight: 'plane', train: 'train', bus: 'bus', stay: 'bed', tickets: 'ticket' };
  const durText = (m) => (m == null ? '' : m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ' ' + (m % 60) + ' min' : ''}` : `${m} min`);
  const whenText = (t) => {
    if (t.kind === 'stay') return `${fd(t.checkIn)} – ${fd(t.checkOut)} · ${plural(nightsOf(t), 'night')}`;
    if (t.multiCity) return `Multi-city · ${fd(t.date)} – ${fd(t.endDate)} · ${plural(t.multiCity.length, 'flight')} · ${plural(t.passengers || 1, 'traveller')}`;
    if (isTransport(t)) return `${fdw(t.date)}${t.depTime ? ' · ' + t.depTime : ''} · ${plural(t.passengers || 1, 'traveller')}`;
    return (t.dates || []).map((d) => fd(d)).join(', ') + (t.times && t.times.length ? ' · ' + t.times.join(', ') : '');
  };

  /* ---------- nav ---------- */
  const NAV = [
    ['dashboard', 'Dashboard', 'home'], ['search', 'Search', 'search'], ['trackers', 'My Trackers', 'radar'], ['deals', 'Deals', 'tag'],
    ['tickets', 'Ticket Availability', 'ticket'], ['trips', 'My Trips', 'map'], ['budget', 'Budget', 'wallet'],
    ['alerts', 'Notifications', 'bell'], ['preferences', 'Settings', 'gear'],
  ];
  const TABS = [['dashboard', 'Home', 'home'], ['search', 'Search', 'search'], ['trackers', 'Trackers', 'radar'], ['alerts', 'Alerts', 'bell']];
  const unread = () => S.notifications.filter((n) => !n.read).length;
  const dealCount = () => shown().filter((t) => { const m = metrics(t); return m && t.target && m.cur <= t.target; }).length;

  function renderNav(route) {
    const section = route.startsWith('tracker-') ? 'trackers' : route;
    const counts = { trackers: shown().length, deals: dealCount(), alerts: unread() };
    $('#side-nav').innerHTML = NAV.map(([id, label, ic], i) =>
      (id === 'alerts' ? '<div class="side-sep"></div>' : '') +
      `<a href="#${id}" ${section === id ? 'aria-current="page"' : ''}>${icon(ic)}${label}${counts[id] ? `<span class="count ${id !== 'trackers' ? 'hot' : ''}">${counts[id]}</span>` : ''}</a>`).join('');
    const inTabs = TABS.some(([id]) => id === section);
    $('#tabbar').innerHTML = TABS.map(([id, label, ic]) =>
      `<a href="#${id}" ${section === id ? 'aria-current="page"' : ''}>${icon(ic)}${label}${id === 'alerts' && unread() ? `<span class="tb-badge">${unread()}</span>` : ''}</a>`).join('') +
      `<button data-action="more" ${!inTabs ? 'aria-current="page"' : ''}>${icon('more')}More</button>`;
    $('#bell .dot-badge').hidden = !unread();
  }

  /* ---------- views ---------- */
  function viewDashboard() {
    const list = shown();
    const active = list.filter((t) => t.monitoring);
    const pricedList = list.filter(priced);
    const deals = pricedList.filter((t) => metrics(t).cur <= t.target);
    const nearLow = pricedList.filter((t) => { const m = metrics(t); return m.cur > t.target && m.cur <= m.low * 1.03; });
    const sg = sagradaInfo();
    const limited = list.filter((t) => t.id !== 'sagrada' && availability(t).tone === 'warn').length;
    const availCount = (sg ? sg.onSale.length : 0) + limited;
    const savings = pricedList.reduce((a, t) => a + metrics(t).savings, 0);
    const anyDemo = list.some((t) => t.demo);

    let chartT = T(S.ui.chartId);
    if (!chartT || !priced(chartT) || !list.includes(chartT)) chartT = pricedList[0];

    const stats = `
      <div class="stats">
        <a class="card stat" href="#trackers"><span class="k">Active trackers</span><span class="v">${active.length}</span><span class="d">${list.length - active.length} paused · ${list.length} total</span></a>
        <a class="card stat" href="#deals"><span class="k">Current deals ${anyDemo ? '<span class="pill demo">Demo</span>' : ''}</span><span class="v ${deals.length ? 'good' : ''}">${deals.length}</span><span class="d">${deals.length ? 'Under your target price' : 'None under target yet'}${nearLow.length ? ` · ${nearLow.length} near 90-day low` : ''}</span></a>
        <a class="card stat" href="#tickets"><span class="k">Availability alerts</span><span class="v">${availCount}</span><span class="d">${sg ? `Sagrada: ${sg.onSale.length ? plural(sg.onSale.length, 'date') + ' on sale' : 'sold out'}${sg.reopenedThisWeek ? `, ${sg.reopenedThisWeek} reopened this week` : ''}` : 'Checking ticket feed…'}${limited ? ` · ${limited} limited` : ''}</span></a>
        <a class="card stat" href="#budget"><span class="k">Estimated savings ${anyDemo ? '<span class="pill demo">Demo</span>' : ''}</span><span class="v">${money(savings)}</span><span class="d">Current prices vs. 90-day average</span></a>
      </div>`;

    const quick = `<div class="quick" aria-label="Active trackers">${active.map((t) => {
      const m = metrics(t), a = availability(t);
      return `<a class="card q-card" href="#tracker-${esc(t.id)}"><div class="top">${thumb(t)}<b>${esc(t.short || t.name)}</b></div>
        <div class="p ${m && m.cur <= t.target ? 'good' : ''}">${m ? money(m.cur) : esc(a.text.split(' · ')[0])}</div>
        <div class="row">${m ? tonePill(m.deal.label, m.deal.tone) : tonePill(a.text.split(' · ')[0], a.tone)}${srcPill(t)}</div></a>`;
    }).join('')}</div>`;

    const analytics = chartT ? analyticsCard(chartT, pricedList) : '';
    const launch = `<section class="card launch"><div class="launch-txt"><b>Find something new to watch</b><span class="muted">Compare flights, trains, buses, stays and attractions, then track the ones you like.</span></div>
      <div class="launch-btns">${[['flight', 'Flights', 'plane'], ['train', 'Trains', 'train'], ['bus', 'Buses', 'bus'], ['stay', 'Stays', 'bed'], ['attraction', 'Attractions', 'ticket']].map(([k, l, ic]) =>
        `<a class="btn btn-sm" href="#search" data-action="go-search" data-cat="${k}">${icon(ic)}${l}</a>`).join('')}</div></section>`;
    return `${heroBanner()}${travelGallery()}${noticeBar()}${quick}${stats}${launch}${analytics}${trackersTable(list)}`;
  }

  // Dashboard banner: a drawing of a rainforest waterfall pool with two Puerto Rico flags hanging straight.
  let heroSvg = '';
  function heroScene() {
    if (heroSvg) return heroSvg;
    let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const f = (n) => n.toFixed(1);
    const greens = ['#2f6b35', '#3d8340', '#275a2d', '#4f9a4a', '#1f4a26', '#5aa85a'];
    let canopy = '', leaves = '', rain = '';
    for (let i = 0; i < 70; i++) canopy += `<ellipse cx="${f(450 + rnd() * 760)}" cy="${f(rnd() * 170)}" rx="${f(30 + rnd() * 60)}" ry="${f(20 + rnd() * 40)}" fill="${greens[i % 6]}" opacity=".9"/>`;
    for (let i = 0; i < 25; i++) canopy += `<ellipse cx="${f(rnd() * 520)}" cy="${f(rnd() * 320)}" rx="${f(12 + rnd() * 30)}" ry="${f(6 + rnd() * 14)}" fill="${greens[(i + 2) % 6]}" opacity=".85"/>`;
    const leaf = (x, y, s, rot, c) => `<path d="M0 0C${f(12 * s)} ${f(-10 * s)} ${f(34 * s)} ${f(-8 * s)} ${f(46 * s)} 0C${f(34 * s)} ${f(8 * s)} ${f(12 * s)} ${f(10 * s)} 0 0Z" fill="${c}" transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)})"/>`;
    for (let i = 0; i < 26; i++) leaves += leaf(1000 + rnd() * 200, 80 + rnd() * 200, 0.8 + rnd(), -160 + rnd() * 120, greens[i % 6]);
    for (let i = 0; i < 14; i++) leaves += leaf(rnd() * 160, 230 + rnd() * 110, 0.7 + rnd() * 0.8, -40 + rnd() * 80, greens[(i + 3) % 6]);
    for (let i = 0; i < 10; i++) leaves += leaf(540 + rnd() * 120, 180 + rnd() * 60, 0.6 + rnd() * 0.5, -120 + rnd() * 90, greens[(i + 1) % 6]);
    for (let i = 0; i < 180; i++) { const x = rnd() * 1200, y = rnd() * 340; rain += `<line x1="${f(x)}" y1="${f(y)}" x2="${f(x - 2)}" y2="${f(y + 7)}" stroke="#e9f6ff" stroke-width="1"/>`; }
    for (let i = 0; i < 60; i++) rain += `<ellipse cx="${f(520 + rnd() * 680)}" cy="${f(296 + rnd() * 40)}" rx="${f(3 + rnd() * 5)}" ry="1" fill="none" stroke="#d7f1ec" stroke-width=".8" opacity=".7"/>`;
    const star = (cx, cy, R) => Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? R * 0.382 : R, a = -Math.PI / 2 + i * Math.PI / 5; return f(cx + r * Math.cos(a)) + ',' + f(cy + r * Math.sin(a)); }).join(' ');
    const flag = (x, y, w, h, blue) => [0, 1, 2, 3, 4].map((i) => `<rect x="${x}" y="${f(y + i * h / 5)}" width="${w}" height="${f(h / 5 + 0.3)}" fill="${i % 2 ? '#fff' : '#e8403a'}"/>`).join('')
      + `<polygon points="${x},${y} ${f(x + w * 0.42)},${y + h / 2} ${x},${y + h}" fill="${blue}"/><polygon points="${star(x + w * 0.15, y + h / 2, h * 0.17)}" fill="#fff"/>`
      + `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="rgba(0,0,0,.25)"/><circle cx="${x + 3}" cy="${y}" r="2.5" fill="#2a241b"/><circle cx="${x + w - 3}" cy="${y}" r="2.5" fill="#2a241b"/>`;
    heroSvg = `<svg viewBox="0 0 1200 340" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="hs-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f4a2c"/><stop offset="1" stop-color="#16261a"/></linearGradient>
        <linearGradient id="hs-pool" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6cc2b3"/><stop offset="1" stop-color="#2d7f78"/></linearGradient>
        <linearGradient id="hs-fall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#dff5ff" stop-opacity=".75"/></linearGradient>
        <linearGradient id="hs-shade" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#07110d" stop-opacity=".85"/><stop offset=".38" stop-color="#07110d" stop-opacity=".2"/><stop offset=".5" stop-color="#07110d" stop-opacity="0"/></linearGradient>
        <linearGradient id="hs-bottom" x1="0" y1="0" x2="0" y2="1"><stop offset=".55" stop-color="#07110d" stop-opacity="0"/><stop offset="1" stop-color="#07110d" stop-opacity=".6"/></linearGradient>
        <filter id="hs-soft"><feGaussianBlur stdDeviation="1.2"/></filter>
      </defs>
      <rect width="1200" height="340" fill="url(#hs-sky)"/>${canopy}
      <path d="M760 120L900 90L1010 140L1200 110L1200 300L960 290L830 250Z" fill="#3b3d35"/><path d="M880 170L980 160L1060 200L1000 250L900 240Z" fill="#2d2f29"/>
      <path d="M560 200Q640 170 760 190L820 250L620 260Z" fill="#7a4a33"/>
      <path d="M0 0L470 0L520 60L540 180L600 260L560 340L0 340Z" fill="#45463e"/>
      <path d="M60 40L200 30L260 120L180 200L80 170ZM300 150L420 130L470 220L380 280L290 250Z" fill="#38392f"/>
      <path d="M520 60L540 180L600 260L575 300L470 250L430 120Z" fill="#8a5a3e" opacity=".55"/>
      <path d="M478 -10C500 60 520 130 548 190C566 232 592 268 606 292L668 294C640 262 616 226 600 184C578 124 560 60 548 -10Z" fill="url(#hs-fall)" opacity=".95"/>
      <path d="M500 -10C520 60 540 130 566 190M522 -10C540 70 560 140 584 200M536 -10C552 60 572 130 596 196" stroke="#cdeefc" stroke-width="2" fill="none" opacity=".8"/>
      <g fill="#fff" opacity=".6"><circle cx="560" cy="120" r="3"/><circle cx="590" cy="170" r="2.5"/><circle cx="545" cy="210" r="2"/><circle cx="620" cy="240" r="3"/><circle cx="600" cy="262" r="4"/><circle cx="650" cy="280" r="3"/></g>
      <path d="M520 292Q760 268 1200 290L1200 340L470 340Z" fill="url(#hs-pool)"/>
      <ellipse cx="625" cy="296" rx="70" ry="9" fill="#fff" opacity=".55" filter="url(#hs-soft)"/>
      <path d="M800 300Q790 248 840 236Q900 228 930 262Q950 300 900 310Q840 316 800 300Z" fill="#4b4c44"/><path d="M830 250Q870 240 905 258" stroke="#6f705f" stroke-width="3" fill="none"/>
      <rect x="660" y="40" width="6" height="190" fill="#5c4a35"/><rect x="868" y="20" width="6" height="200" fill="#5c4a35"/>
      <line x1="663" y1="112" x2="871" y2="112" stroke="#2a241b" stroke-width="2"/>
      ${flag(690, 112, 72, 48, '#41a9e6')}${flag(778, 112, 72, 48, '#1e5fd6')}
      ${leaves}<g opacity=".55">${rain}</g>
      <rect width="1200" height="340" fill="url(#hs-shade)"/><rect width="1200" height="340" fill="url(#hs-bottom)"/>
    </svg>`;
    return heroSvg;
  }
  const TRAVELS = [
    { file: 'puerto-rico-waterfall', place: 'Puerto Rico', alt: 'Rainforest waterfall in Puerto Rico with two Puerto Rican flags' },
    { file: 'yosemite-valley', place: 'Yosemite National Park', alt: 'Looking down Yosemite Valley from a cliff' },
    { file: 'yosemite-el-capitan', place: 'El Capitan, Yosemite', alt: 'El Capitan rising above the trees in Yosemite' },
    { file: 'london-big-ben', place: 'Big Ben, London', alt: 'Tyler at a red telephone box by Big Ben in London' },
  ];
  function travelGallery() {
    const cards = TRAVELS.map((p, i) => `<button class="trip-photo" data-action="photo" data-i="${i}" aria-label="View ${esc(p.place)} photo">
      <img src="img/travels/${p.file}-sm.webp" alt="${esc(p.alt)}" loading="lazy" width="640" height="480"><span>${esc(p.place)}</span></button>`).join('');
    return `<section class="travel-gallery" aria-label="My travels"><h2 class="section-t">My travels</h2><div class="tg-row">${cards}</div></section>`;
  }
  function heroBanner() {
    return `<section class="home-hero" aria-label="Welcome">${heroScene()}
      <div class="hero-copy"><h2>Where to next?</h2>
        <p>Find your next trip, cheapest first: flights, places to stay and what to book ahead.</p>
        <div class="hero-btns"><a class="hero-btn red" href="#search">Start a search</a><a class="hero-btn" href="#preferences">Monthly trip report</a><a class="hero-btn" href="#trips">My trips</a></div>
      </div></section>`;
  }

  function noticeBar() {
    const demo = S.prefs.showDemo && S.trackers.some((t) => t.demo);
    const stale = L.feed && L.source === 'live' && Sagrada.isStale(L.feed);
    let s = '';
    if (demo) s += `<div class="notice">${icon('info')}<span>Items marked <span class="pill demo">Demo</span> use sample prices. Sagrada Família availability is <span class="pill live"><i></i>Live</span> from the Sagrada Watcher feed.</span><a class="link spacer" href="#preferences">Hide demo data</a></div>`;
    if (L.source === 'snapshot') s += `<div class="notice warn-n">${icon('info')}<span>The live ticket feed could not be reached, so ticket availability shows a saved snapshot from ${fdt(L.feed.generated_at)}.</span><button class="btn btn-sm spacer" data-action="check-now">Try again</button></div>`;
    if (stale) s += `<div class="notice warn-n">${icon('info')}<span>The ticket feed stopped updating ${rel(L.feed.generated_at)}. Check the official site yourself for now.</span></div>`;
    return s;
  }

  function analyticsCard(t, pricedList) {
    const m = metrics(t);
    const p = predict(t);
    return `
      <section class="card analytics" aria-label="Price analytics">
        <div class="chart-col">
          <div class="card-h"><h2>Price analytics</h2><span class="sub">${esc(t.name)} · ${esc(whenText(t))}</span>${srcPill(t)}<a class="link spacer hide-m" href="#tracker-${esc(t.id)}">Open tracker</a></div>
          <div class="tracker-switch" role="group" aria-label="Choose tracker">${pricedList.map((x) =>
            `<button class="chip" data-action="chart-pick" data-id="${esc(x.id)}" aria-pressed="${x.id === t.id}">${esc(x.short || x.name)}</button>`).join('')}</div>
          ${chartTools()}
          <div class="fig" data-chart="${esc(t.id)}"></div>
          <p class="chart-foot">Hover or use arrow keys on the chart to read daily prices. ${t.kind === 'stay' ? 'Prices are per night.' : 'Prices are per traveller.'}</p>
        </div>
        <div class="side-stats">
          <div class="verdict">
            <span class="muted">Current ${t.kind === 'stay' ? 'nightly price' : 'fare'}</span>
            <span class="big ${m.cur <= t.target ? 'good' : ''}">${money(m.cur)}</span>
            <div class="row">${tonePill(m.deal.label, m.deal.tone)}<span class="muted" style="font-size:13px">${m.vsTarget <= 0 ? money(-m.vsTarget) + ' under target' : money(m.vsTarget) + ' over target'}</span></div>
            ${m.pctile != null ? `<span class="muted" style="font-size:12.5px">Cheaper than ${m.pctile}% of ${plural(m.n - 1, 'other recorded price')}</span>` : ''}
            <div class="row" style="margin-top:6px"><b>${p.rec}</b><span class="muted" style="font-size:12.5px">estimate</span></div>
          </div>
          <dl class="kv">
            <dt>Target</dt><dd class="good">${money(t.target)}</dd>
            <dt>Lowest ${t.demo ? '(90 days)' : 'recorded'}</dt><dd>${money(m.low)} <span class="muted">${fd(m.lowAt)}</span></dd>
            <dt>Average</dt><dd>${money(m.avg)}</dd>
            <dt>Highest</dt><dd>${money(m.high)}</dd>
            <dt>Last 7 days</dt><dd class="${m.pct7 < 0 ? 'good' : m.pct7 > 0 ? 'bad' : ''}">${pct(m.pct7)}</dd>
            <dt>Since tracking began</dt><dd class="${m.pctFirst < 0 ? 'good' : m.pctFirst > 0 ? 'bad' : ''}">${pct(m.pctFirst)}</dd>
            <dt>Total (${t.kind === 'stay' ? plural(m.qty, 'night') : plural(m.qty, 'traveller')})</dt><dd>${money(m.total)}</dd>
          </dl>
        </div>
      </section>`;
  }

  const pct = (x) => (Math.abs(x) < 0.005 ? '0%' : (x < 0 ? '−' : '+') + Math.round(Math.abs(x) * 100) + '%');

  function chartTools() {
    const sh = S.ui.show;
    return `<div class="chart-tools">
      <div class="seg" role="group" aria-label="Date range">${[30, 60, 90].map((r) => `<button data-action="range" data-range="${r}" aria-pressed="${S.ui.range === r}">${r}D</button>`).join('')}</div>
      <div class="legend">
        <span><i class="key"></i>Price</span>
        <label><input type="checkbox" data-show="target" ${sh.target ? 'checked' : ''}><i class="key k-target"></i>Target</label>
        <label><input type="checkbox" data-show="avg" ${sh.avg ? 'checked' : ''}><i class="key k-avg"></i>Average</label>
        <label><input type="checkbox" data-show="low" ${sh.low ? 'checked' : ''}><i class="key k-low"></i>Lowest</label>
        ${sh.target ? '<span><i class="key k-zone"></i>Under target</span>' : ''}
      </div></div>`;
  }

  function trackersTable(list) {
    const f = S.ui.tableFilter;
    const rows = list.filter((t) => f === 'all' || (f === 'on' ? t.monitoring : !t.monitoring));
    return `
      <section class="card">
        <div class="card-h"><h2>Active trackers</h2><span class="sub">${plural(rows.length, 'item')}</span>
          <div class="seg spacer" role="group" aria-label="Filter trackers">${[['all', 'All'], ['on', 'Monitoring'], ['off', 'Paused']].map(([k, l]) =>
            `<button data-action="table-filter" data-f="${k}" aria-pressed="${f === k}">${l}</button>`).join('')}</div></div>
        ${rows.length ? `<div class="table-wrap"><table class="stack">
          <thead><tr><th>Item</th><th>Category</th><th class="num">Current price</th><th class="num">Target</th><th class="c-spark">30-day trend</th><th>Last price change</th><th>Availability</th><th>Monitoring</th><th>Notifications</th></tr></thead>
          <tbody>${rows.map((t) => {
            const m = metrics(t), a = availability(t), sg = t.id === 'sagrada' ? sagradaInfo() : null;
            return `<tr data-href="#tracker-${esc(t.id)}">
              <td class="c-item"><div class="item-cell">${thumb(t)}<div><b>${esc(t.name)}</b><small>${esc(whenText(t))}</small></div>${srcPill(t)}</div></td>
              <td class="c-cat" data-l="Category">${esc(t.category)}</td>
              <td class="num" data-l="Current price">${m ? `<b class="${m.cur <= t.target ? 'good' : ''}">${money(m.cur)}</b>${priceUnit(t)}` : '<span class="muted">Official price</span>'}</td>
              <td class="num" data-l="Target">${t.target && m ? money(t.target) : '<span class="muted">—</span>'}</td>
              <td class="c-spark" data-l="Trend">${m ? PriceChart.spark(t.history, t.target) : ''}</td>
              <td data-l="Last price change">${m ? changeText(m) : sg && sg.lastBack ? `<span class="nowrap">Tickets came back</span> <span class="muted nowrap">${rel(sg.lastBack)}</span>` : '<span class="muted">—</span>'}</td>
              <td data-l="Availability"><span class="status-dot ${a.tone === 'good' ? 'on' : a.tone === 'warn' ? 'warn' : a.tone === 'bad' ? 'bad' : ''}">${esc(a.text)}</span></td>
              <td data-l="Monitoring">${sw(t.id, 'monitoring', t.monitoring, 'Monitoring for ' + t.name)}</td>
              <td data-l="Notifications">${sw(t.id, 'notify', t.notify, 'Notifications for ' + t.name)}</td>
            </tr>`;
          }).join('')}</tbody></table></div>` : `<div class="empty">No trackers match this filter.</div>`}
      </section>`;
  }

  function viewTrackers() {
    const u = S.ui;
    const q = query.trim().toLowerCase();
    let list = shown().filter((t) =>
      (u.cat === 'all' || t.kind === u.cat) &&
      (!u.savedOnly || t.saved) &&
      (!q || [t.name, t.destination, t.place, t.category].join(' ').toLowerCase().includes(q)));
    const sorters = {
      recent: (a, b) => (b.created || '').localeCompare(a.created || ''),
      drop: (a, b) => ((metrics(a) || { pctVsAvg: 0 }).pctVsAvg - (metrics(b) || { pctVsAvg: 0 }).pctVsAvg),
      price: (a, b) => ((metrics(a) || { total: 1e9 }).total - (metrics(b) || { total: 1e9 }).total),
      target: (a, b) => ((metrics(a) || { vsTarget: 1e9 }).vsTarget / (a.target || 1) - (metrics(b) || { vsTarget: 1e9 }).vsTarget / (b.target || 1)),
    };
    list = list.sort(sorters[u.sort] || sorters.recent);
    return `
      <div class="toolbar">
        <div class="chips" role="group" aria-label="Category">${[['all', 'All'], ['flight', 'Flights'], ['train', 'Trains'], ['bus', 'Buses'], ['stay', 'Stays'], ['tickets', 'Tickets']].map(([k, l]) => {
          const n = k === 'all' ? shown().length : shown().filter((t) => t.kind === k).length;
          return `<button class="chip" data-action="cat" data-cat="${k}" aria-pressed="${u.cat === k}">${l}${n ? ` <span class="chip-n">${n}</span>` : ''}</button>`;
        }).join('')}</div>
        <label class="switch">${'<input type="checkbox" data-ui="savedOnly" ' + (u.savedOnly ? 'checked' : '') + '>'}<span class="track"></span><span class="lbl">Saved only</span></label>
        <select data-ui="sort" style="width:auto" aria-label="Sort">${[['recent', 'Recently added'], ['drop', 'Biggest drop vs. average'], ['price', 'Total price, low to high'], ['target', 'Closest to target']].map(([k, l]) =>
          `<option value="${k}" ${u.sort === k ? 'selected' : ''}>${l}</option>`).join('')}</select>
        ${q ? `<span class="muted">Matching “${esc(query)}”</span><button class="btn btn-sm" data-action="clear-search">Clear</button>` : ''}
      </div>
      ${list.length ? `<div class="cards">${list.map(trackerCard).join('')}</div><p class="cover-note">Photos come from the provider or Wikimedia Commons; other covers are illustrations.</p>`
        : `<div class="card empty">No trackers match. <button class="btn btn-sm" data-action="reset-filters">Clear filters</button> <a class="btn btn-sm btn-primary" href="#search">Search to add one</a></div>`}`;
  }

  function trackerCard(t) {
    const m = metrics(t), a = availability(t);
    const rating = t.rating ? `<span class="muted nowrap" style="margin-left:auto">★ ${t.rating} (${t.reviews.toLocaleString()})</span>` : '';
    let price;
    if (m && t.kind === 'stay') price = `<b>${money(m.cur)}</b><span class="muted">night</span><span class="muted">·</span><span>${money(m.total)} total</span>`;
    else if (m) price = `<b>${money(m.cur)}</b><span class="muted">${t.passengers > 1 ? `per traveller · ${money(m.total)} total` : 'per traveller'}</span>`;
    else if (isTransport(t)) price = `<span class="muted">No fare logged yet</span>`;
    else if (t.price) price = `<b>${money(t.price)}</b><span class="muted">from, per person</span><span class="muted">·</span><span class="${a.tone === 'good' ? 'good' : a.tone === 'bad' ? 'bad' : ''}">${esc(a.text)}</span>`;
    else price = `<b class="${a.tone === 'good' ? 'good' : ''}">${esc(a.text)}</b>`;
    const sub = isTransport(t) && !t.operator ? esc(t.place) : isTransport(t) ? `${esc(t.operator)}${t.durMin ? ' · ' + durText(t.durMin) : ''}${t.transfers != null ? ' · ' + (t.transfers ? plural(t.transfers, t.kind === 'flight' ? 'stop' : 'transfer') : t.kind === 'flight' ? 'nonstop' : 'direct') : ''}` : esc(t.destination);
    return `<article class="tcard" data-href="#tracker-${esc(t.id)}">
      <div class="cover ${t.image ? 'has-img' : ''}">${art(t)}<span class="kind-tag">${icon(KIND_ICON[t.kind] || 'radar')}${esc(t.category)}</span>
        <div class="tl">${srcPill(t)}${m && m.cur <= t.target ? '<span class="pill good">Below target</span>' : ''}</div>
        <button class="save-btn" data-action="save" data-id="${esc(t.id)}" aria-pressed="${!!t.saved}" aria-label="${t.saved ? 'Remove from saved' : 'Save'}">${icon('heart')}</button>
        ${!t.monitoring ? `<span class="pill neutral paused-tag">${icon('pause')}Monitoring paused</span>` : !t.notify ? `<span class="pill neutral paused-tag">${icon('bellOff')}Alerts off</span>` : ''}
      </div>
      <div class="t-title"><b>${esc(t.name)}</b>${rating}</div>
      <div class="t-meta">${sub}<br>${esc(whenText(t))}${t.room ? ' · ' + esc(t.room) : ''}</div>
      <div class="t-price">${price}</div>
      <div class="row">${m ? tonePill(m.deal.label, m.deal.tone) + (t.target ? `<span class="muted" style="font-size:12.5px">Target ${money(t.target)}</span>` : '') : tonePill(a.tone === 'good' ? 'Available' : a.tone === 'bad' ? 'Watching' : a.tone === 'warn' ? 'Limited' : a.text.split(' · ')[0], a.tone)}</div>
    </article>`;
  }

  function viewDeals() {
    const list = shown().filter(priced);
    const under = list.filter((t) => metrics(t).cur <= t.target).sort((a, b) => metrics(a).vsTarget - metrics(b).vsTarget);
    const worth = list.filter((t) => { const m = metrics(t); return m.cur > t.target && (m.cur < m.avg || m.cur <= m.low * 1.03); });
    const sg = sagradaInfo();
    const row = (t) => {
      const m = metrics(t);
      const why = m.cur <= t.target ? `${money(t.target - m.cur)} under your target` : `${Math.round(-m.pctVsAvg * 100)}% below the 90-day average`;
      return `<div class="deal-row" data-href="#tracker-${esc(t.id)}">${thumb(t)}
        <div><div class="row"><b>${esc(t.name)}</b>${srcPill(t)}</div><div class="muted" style="font-size:13px">${esc(whenText(t))}</div>
          <div style="font-size:13px;margin-top:3px"><span class="good">${why}</span>${m.cur <= m.low * 1.02 ? ' · <span class="good">lowest in 90 days</span>' : ''}</div></div>
        <div class="price"><b class="good">${money(m.cur)}</b><span class="strike">${money(m.avg)} avg</span></div></div>`;
    };
    const ticketRows = sg ? sg.rows.filter((r) => r.status === 'on_sale' || r.lastCameBackAt).map((r) => {
      const times = L.feed ? Sagrada.recentTimes(L.feed, r.date) : [];
      return `<div class="deal-row" data-href="#tracker-sagrada">${thumb(T('sagrada'))}
        <div><div class="row"><b>Sagrada Família · ${fdw(r.date)}</b>${srcPill(T('sagrada'))}</div>
        <div class="muted" style="font-size:13px">${r.status === 'on_sale' ? 'On sale now' : `Sold out · tickets came back ${plural(r.ticketsCameBack, 'time')}, last ${rel(r.lastCameBackAt)}`}${times.length ? ` · entry times seen: ${times.map(esc).join(', ')}` : ''}</div></div>
        <div class="price">${r.status === 'on_sale' ? `<a class="btn btn-sm btn-primary" href="${Sagrada.BOOKING_URL}" target="_blank" rel="noopener">Book ${icon('external')}</a>` : tonePill('Sold out', 'bad')}</div></div>`;
    }).join('') : '';
    return `<div class="stack-v">
      <section class="card"><div class="card-h"><h2>Under your target</h2><span class="sub">${plural(under.length, 'deal')}</span></div>
        ${under.length ? under.map(row).join('') : '<div class="empty">Nothing is under target right now. We will alert you when something drops.</div>'}</section>
      <section class="card"><div class="card-h"><h2>Worth a look</h2><span class="sub">Below average, or close to the lowest price, but above your target</span></div>
        ${worth.length ? worth.map(row).join('') : '<div class="empty">No other price drops right now.</div>'}</section>
      <section class="card"><div class="card-h"><h2>Ticket openings</h2><span class="sub">Watched Sagrada Família dates</span></div>
        ${ticketRows || '<div class="empty">No openings recorded for your dates yet.</div>'}</section>
      <section class="card"><div class="card-h"><h2>Buy or wait</h2><span class="sub">Estimates from tracked price history, not a guarantee</span></div>
        <div class="list">${list.map((t) => {
          const p = predict(t);
          return `<div class="list-item" data-href="#tracker-${esc(t.id)}"><div class="ic-wrap ${p.tone === 'neutral' ? '' : p.tone}">${icon(p.tone === 'good' ? 'check' : p.tone === 'warn' ? 'up' : 'down')}</div>
            <div class="body"><div class="row"><b>${esc(t.name)}</b>${tonePill(p.rec, p.tone)}</div><p>${esc(p.why)}</p>
            <div class="row" style="max-width:260px"><small>Confidence</small><div class="meter ${p.tone === 'neutral' ? '' : p.tone}" style="flex:1"><i style="width:${p.conf * 100}%"></i></div></div></div></div>`;
        }).join('')}</div></section></div>`;
  }

  /* ---------- tickets ---------- */
  function sagradaPanel(t) {
    const sg = sagradaInfo();
    const head = `<div class="card-h">${thumb(t)}<div><h2>${esc(t.name)}</h2><span class="sub">Basic entry · alerts when a watched date reopens</span></div>${srcPill(t)}
      <div class="row spacer">${sw(t.id, 'monitoring', t.monitoring, 'Monitoring')}<span class="lbl muted">Monitor</span>${sw(t.id, 'notify', t.notify, 'Notifications')}<span class="lbl muted">Notify</span>
      <button class="btn btn-sm" data-action="check-now" ${L.checking ? 'disabled' : ''}>${icon('refresh')}${L.checking ? 'Checking…' : 'Check now'}</button></div></div>`;
    if (!sg) return `<section class="card">${head}<div class="empty">Loading ticket availability…</div></section>`;
    const fresh = L.feed ? `Feed updated ${rel(L.feed.generated_at)}` : '';
    const bar = `<div class="feed-bar"><span>${fresh}${L.checkedAt ? ` · checked ${L.checkedAt.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}` : ''}</span>
      <span class="muted">${t.monitoring ? `Checks every ${plural(S.prefs.checkEvery, 'minute')} while Tyler’s Travel is open` : 'Monitoring paused: no new checks'}</span>
      ${!t.notify ? '<span class="pill neutral">' + icon('bellOff') + 'Alerts off, still monitoring</span>' : ''}
      <a class="link spacer" href="${Sagrada.BOOKING_URL}" target="_blank" rel="noopener">Official ticket shop ${icon('external')}</a></div>`;
    const tiles = `<div class="date-tiles">${sg.rows.map((r) => {
      const [label, tone] = STATUS[r.status] || STATUS.unknown;
      const times = L.feed ? Sagrada.recentTimes(L.feed, r.date) : [];
      return `<div class="dtile ${r.status === 'on_sale' ? 'on-sale' : ''}">
        <div class="row"><span class="dd">${fdw(r.date)}</span><button class="icon-btn spacer" style="width:28px;height:28px" data-action="watch-date" data-date="${r.date}" aria-label="Stop watching ${fd(r.date)}">${icon('x')}</button></div>
        ${tonePill(label, tone)}
        <div class="meta">${r.ticketsCameBack ? `Tickets came back ${plural(r.ticketsCameBack, 'time')}<br>Last ${fdt(r.lastCameBackAt)}` : 'No tickets have come back yet'}${times.length ? `<br>Entry times this week: ${times.map(esc).join(', ')}` : ''}</div>
        ${r.status === 'on_sale' ? `<a class="btn btn-sm btn-primary" href="${Sagrada.BOOKING_URL}" target="_blank" rel="noopener">Book on official site ${icon('external')}</a>` : ''}
      </div>`;
    }).join('')}${sg.rows.length ? '' : '<div class="muted">No dates watched. Pick dates in the calendar below.</div>'}</div>`;
    return `<section class="card" id="sagrada-panel">${head}${bar}${tiles}
      <div class="card-h" style="border-top:1px solid var(--line)"><h3>Availability calendar</h3><span class="sub">Click a date to watch or stop watching it</span></div>
      ${calendarMonths(t)}
      <div class="cal-legend"><span><i class="sw" style="background:var(--good-bg);border:1px solid var(--good)"></i>On sale</span><span><i class="sw" style="background:var(--bad-bg)"></i>Sold out</span><span><i class="sw" style="background:var(--hover)"></i>Closed or not released</span><span><i class="sw" style="box-shadow:inset 0 0 0 2px var(--ink)"></i>Watching</span></div>
      <p class="attrib">Availability data: Sagrada Watcher (<a class="link" href="https://www.sagradawatcher.com/availability" target="_blank" rel="noopener">sagradawatcher.com</a>), CC BY 4.0, an independent tool not affiliated with the Sagrada Família. The feed can lag the official shop by a few minutes. Tyler’s Travel never books or pays; you buy tickets yourself on the official site. For alerts while this page is closed, run the Cloudflare worker from your <a class="link" href="https://github.com/tylerduzcode/Sagrada-Famalia-Tracker" target="_blank" rel="noopener">Sagrada-Famalia-Tracker</a> with the same ntfy topic.</p>
    </section>`;
  }

  function calendarMonths(t) {
    if (!L.feed) return '';
    const start = today();
    const months = [0, 1, 2].map((k) => new Date(start.getFullYear(), start.getMonth() + k, 1, 12));
    const last = new Date(months[2].getFullYear(), months[2].getMonth() + 1, 0, 12);
    const st = Sagrada.monthStatuses(L.feed, isoDay(months[0]), isoDay(last));
    const tIso = isoDay(start);
    return `<div class="month-grid">${months.map((m) => {
      const first = (m.getDay() + 6) % 7;
      const dim = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
      let cells = ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d) => `<div class="cal-head">${d}</div>`).join('');
      for (let i = 0; i < first; i++) cells += '<div class="cal-cell blank"></div>';
      for (let d = 1; d <= dim; d++) {
        const iso = `${m.getFullYear()}-${pad(m.getMonth() + 1)}-${pad(d)}`;
        const s = iso < tIso ? 'past' : st[iso];
        const watched = t.dates.includes(iso);
        const label = (STATUS[s] || STATUS.unknown)[0];
        cells += iso < tIso ? `<div class="cal-cell st-past" aria-hidden="true">${d}</div>`
          : `<button class="cal-cell st-${s} ${watched ? 'watched' : ''}" data-action="watch-date" data-date="${iso}" aria-pressed="${watched}" title="${fd(iso)}: ${label}" aria-label="${fdw(iso)}, ${label}${watched ? ', watching' : ''}">${d}</button>`;
      }
      return `<div class="month"><h4>${m.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</h4><div class="calendar">${cells}</div></div>`;
    }).join('')}</div>`;
  }

  function viewTickets() {
    const tickets = shown().filter((t) => t.kind === 'tickets');
    const sag = tickets.find((t) => t.id === 'sagrada');
    const others = tickets.filter((t) => t.id !== 'sagrada');
    return `<div class="stack-v">${noticeBar()}${sag ? sagradaPanel(sag) : `<div class="card empty">The Sagrada Família tracker was deleted. <button class="btn btn-sm" data-action="restore-sagrada">Restore it</button></div>`}
      ${others.length ? `<section class="card"><div class="card-h"><h2>Other ticket trackers</h2></div><div class="list">${others.map((t) => {
        const a = availability(t);
        return `<div class="list-item" data-href="#tracker-${esc(t.id)}">${thumb(t)}<div class="body"><div class="row"><b>${esc(t.name)}</b>${srcPill(t)}</div><p>${esc(t.place)}</p><small>${esc(whenText(t))}</small></div>${tonePill(a.text, a.tone)}</div>`;
      }).join('')}</div></section>` : ''}</div>`;
  }

  /* ---------- tracker detail ---------- */
  function viewTracker(id) {
    const t = T(id);
    if (!t) return `<a class="back" href="#trackers">${icon('back')}My trackers</a><div class="card empty">This tracker no longer exists.</div>`;
    const m = metrics(t), a = availability(t);
    const trip = tripOf(t);
    const prov = t.src && Providers.byId(t.src.provider);
    const checkable = !t.demo && prov && prov.search && prov.id !== 'demo' && prov.id !== 'wikipedia';
    const canLog = !t.demo && t.kind !== 'tickets';
    const header = `<a class="back" href="#trackers">${icon('back')}My trackers</a>
      <div class="detail-h"><div><div class="row">${srcPill(t)}<span class="muted">${esc(t.category)}${trip ? ' · ' + esc(trip.name) : ''}</span></div>
        <h2 style="margin-top:6px">${esc(t.name)}</h2><p class="sub">${esc(t.place || t.destination)}</p></div>
        <div class="actions">${t.demo && priced(t) ? `<button class="btn" data-action="simulate" data-id="${esc(t.id)}" ${t.monitoring ? '' : 'disabled title="Monitoring is paused"'}>${icon('refresh')}Simulate price check</button>` : ''}
        ${checkable ? `<button class="btn" data-action="check-tracker" data-id="${esc(t.id)}" ${t.src.checking ? 'disabled' : ''}>${icon('refresh')}${t.src.checking ? 'Checking…' : 'Check now'}</button>` : ''}
        ${canLog ? `<button class="btn" data-action="log-price" data-id="${esc(t.id)}">${icon('log')}Log a price</button>` : ''}
        ${t.src && t.src.bookUrl ? `<a class="btn" href="${esc(t.src.bookUrl)}" target="_blank" rel="noopener">${esc(t.src.bookLabel || 'Book')} ${icon('external')}</a>` : t.link ? `<a class="btn" href="${esc(t.link)}" target="_blank" rel="noopener">Listing ${icon('external')}</a>` : ''}
        <button class="btn" data-action="edit" data-id="${esc(t.id)}">${icon('edit')}Edit</button>
        <button class="btn btn-danger" data-action="delete" data-id="${esc(t.id)}">${icon('trash')}Delete</button></div></div>
      <section class="card controls" aria-label="Tracker controls">
        <div class="control">${sw(t.id, 'monitoring', t.monitoring, 'Monitoring')}<div class="txt"><b>Monitoring ${t.monitoring ? 'on' : 'paused'}</b>
          <span>${t.monitoring ? monitorText(t) : 'No new checks. History is kept, and nothing new is recorded.'}</span></div></div>
        <div class="control">${sw(t.id, 'notify', t.notify, 'Notifications')}<div class="txt"><b>Notifications ${t.notify ? 'on' : 'off'}</b>
          <span>${t.notify ? 'Push alerts through ntfy and this browser.' : t.monitoring ? 'Still monitoring. Changes are logged in Notifications without a push.' : 'No push alerts.'}</span></div></div>
      </section>`;
    const gal = t.images && t.images.length > 1 ? `<div class="ph-strip" role="group" aria-label="Property photos">${t.images.map((u, i) => `<button data-action="hero-photo" data-id="${esc(t.id)}" data-i="${i}" aria-pressed="${(t.image || t.images[0]) === u}" aria-label="Photo ${i + 1}"><img src="${esc(u)}" alt="" loading="lazy" referrerpolicy="no-referrer"></button>`).join('')}</div>` : '';
    const photo = `<div class="photo-col"><div class="photo">${art(t)}${t.image ? (t.imageCredit && t.imageCredit.url ? `<a class="pill neutral" href="${esc(t.imageCredit.url)}" target="_blank" rel="noopener">${esc(t.imageCredit.label || 'Photo')}</a>` : '') : '<span class="pill neutral">Illustration</span>'}</div>${gal}</div>`;
    const sourceCard = sourceInfo(t, prov);

    if (t.id === 'sagrada') {
      const sg = sagradaInfo();
      return header + `<div class="hero">${photo}
        <div class="card facts">
          <div class="fact"><span>Destination</span><b>${esc(t.destination)}</b></div>
          <div class="fact"><span>Dates watched</span><b>${t.dates.length ? t.dates.map((d) => fd(d)).join(', ') : 'None'}</b></div>
          <div class="fact"><span>Availability</span><b class="${a.tone === 'good' ? 'good' : a.tone === 'bad' ? 'bad' : ''}">${esc(a.text)}</b></div>
          <div class="fact"><span>Last time tickets came back</span><b>${sg && sg.lastBack ? fdt(sg.lastBack) : '—'}</b></div>
          <div class="fact"><span>Reopenings this week</span><b>${sg ? sg.reopenedThisWeek + ' of ' + sg.rows.length + ' dates' : '—'}</b></div>
          <div class="fact"><span>Deal status</span><b>${sg && sg.onSale.length ? '<span class="good">Book now</span>' : 'Waiting for a reopening'}</b></div>
          <div class="fact"><span>Data source</span><b>${L.source === 'snapshot' ? 'Saved snapshot' : 'Live feed'}</b></div>
          <div class="fact"><span>Booking</span><b><a class="link" href="${Sagrada.BOOKING_URL}" target="_blank" rel="noopener">Official site</a></b></div>
        </div></div>${sagradaPanel(t)}`;
    }

    if (t.kind === 'tickets') {
      const facts = [['Destination', esc(t.destination)], ['Visit dates', t.dates && t.dates.length ? t.dates.map((d) => fdw(d)).join('<br>') : 'None'],
        ['Admission times watched', t.times && t.times.length ? esc(t.times.join(', ')) : 'Any time'], ['Status', `<span class="${a.tone === 'good' ? 'good' : a.tone === 'bad' ? 'bad' : a.tone === 'warn' ? 'warn' : ''}">${esc(a.text)}</span>`],
        ['Ticket price', t.price ? `${money(t.price)} <span class="muted">from, per person</span>` : '<span class="muted">On the official site</span>'], ['Days until visit', t.dates && t.dates[0] ? String(daysUntil(t.dates[0])) : '—'],
        ['Official website', t.officialUrl ? `<a class="link" href="${esc(t.officialUrl)}" target="_blank" rel="noopener">${esc(t.officialUrl.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''))}</a>` : '—'], ['About', t.desc ? esc(t.desc) : esc(t.place || '—')]];
      return header + `<div class="hero">${photo}<div class="card facts">${facts.map(([k, v]) => `<div class="fact"><span>${k}</span><b>${v}</b></div>`).join('')}</div></div>${sourceCard}`;
    }

    if (!m) {
      const facts = isTransport(t) ? [['Route', esc(t.place)], ['Departure', `${fdw(t.date)}${t.depTime ? ' · ' + t.depTime + '–' + t.arrTime : ''}`], [t.kind === 'flight' ? 'Airline' : 'Operator', esc(t.operator || '—')],
          ['Journey time', `${durText(t.durMin) || '—'}${t.transfers != null ? ' · ' + (t.transfers ? plural(t.transfers, 'transfer') : 'direct') : ''}`], ['Timetable', `<span class="${a.tone === 'bad' ? 'bad' : 'good'}">${esc(a.text)}</span>`], ['Fare', '<span class="muted">Not logged yet</span>']]
        : [['Destination', esc(t.destination)], ['Dates', esc(whenText(t))], ['Availability', esc(a.text)], ['Price', '<span class="muted">Not logged yet</span>']];
      return header + `<div class="hero">${photo}<div class="card facts">${facts.map(([k, v]) => `<div class="fact"><span>${k}</span><b>${v}</b></div>`).join('')}</div></div>
        <section class="card card-b empty-cta"><b>No fare recorded yet</b><p class="muted">${prov && prov.id === 'transitous' ? 'Transitous publishes timetables, not fares. Open the operator’s site, then log the price you see. Each entry becomes a point on this tracker’s price history.' : 'Log the price you see to start a price history.'}</p>
          <div class="row">${t.src && t.src.bookUrl ? `<a class="btn" href="${esc(t.src.bookUrl)}" target="_blank" rel="noopener">${esc(t.src.bookLabel || 'Operator site')} ${icon('external')}</a>` : ''}<button class="btn btn-primary" data-action="log-price" data-id="${esc(t.id)}">${icon('log')}Log a price</button></div></section>${legsCard(t)}${sourceCard}`;
    }

    const p = predict(t);
    const lowLabel = t.demo ? 'Lowest (90 days)' : 'Lowest recorded';
    const facts = t.kind === 'stay' ? [
      ['Destination', esc(t.destination)], ['Check-in → check-out', `${fd(t.checkIn)} → ${fd(t.checkOut)} <span class="muted">(${plural(nightsOf(t), 'night')})</span>`],
      ['Room type', esc(t.room || 'See listing')], ['Current nightly price', `<b class="xl ${m.cur <= t.target ? 'good' : ''}">${money(m.cur)}</b>`],
      ['Total accommodation cost', money(m.total)], ['Target price', `<span class="good">${money(t.target)}</span> / night`],
      [lowLabel, `${money(m.low)} <span class="muted">${fd(m.lowAt)}</span>`], ['Highest recorded', money(m.high)],
      ['Deal status', tonePill(m.deal.label, m.deal.tone)], ['Maximum you would pay', t.maxPrice ? money(t.maxPrice) + ' / night' : '—'],
      ['Availability', `<span class="${a.tone === 'warn' ? 'warn' : a.tone === 'bad' ? 'bad' : 'good'}">${esc(a.text)}</span>`], ['Guest rating', t.rating ? `★ ${t.rating} <span class="muted">(${Number(t.reviews || 0).toLocaleString()})</span>` : '—'],
    ] : [
      ['Route', esc(t.place)], [t.multiCity ? 'Dates' : 'Departure', t.multiCity ? `${fd(t.date)} – ${fd(t.endDate)}<br><span class="muted">${plural(t.multiCity.length, 'flight')}, multi-city</span>` : `${fdw(t.date)}${t.depTime ? ' · ' + t.depTime + (t.arrTime ? '–' + t.arrTime : '') : ''}${t.roundTrip ? `<br><span class="muted">Return ${fd(t.roundTrip)}</span>` : ''}`],
      [t.kind === 'flight' ? 'Airline · cabin' : 'Operator', `${esc(t.operator || t.carrier || '—')}${t.kind === 'flight' ? ' · ' + esc(t.cabin || 'Economy') : ''}`], ['Current fare', `<b class="xl ${m.cur <= t.target ? 'good' : ''}">${money(m.cur)}</b> <span class="muted">per traveller${t.roundTrip ? ', round trip' : t.multiCity ? ', whole trip' : ''}</span>`],
      [`Total for ${plural(t.passengers || 1, 'traveller')}`, money(m.total)], ['Target price', `<span class="good">${money(t.target)}</span>`],
      [lowLabel, `${money(m.low)} <span class="muted">${fd(m.lowAt)}</span>`], ['Highest recorded', money(m.high)],
      ['Deal status', tonePill(m.deal.label, m.deal.tone)], ['Maximum you would pay', t.maxPrice ? money(t.maxPrice) : '—'],
      ['Journey', t.multiCity ? `${plural(t.multiCity.length, 'flight')} · ${t.legs.filter((l) => !l.pending).length} chosen${t.baggage ? `<br><span class="muted">First flight: ${esc(t.baggage)}</span>` : ''}` : `${t.durMin ? durText(t.durMin) : '—'}${t.transfers != null ? ' · ' + (t.transfers ? plural(t.transfers, t.kind === 'flight' ? 'stop' : 'transfer') : t.kind === 'flight' ? 'nonstop' : 'direct') : ''}${t.baggage ? `<br><span class="muted">${esc(t.baggage)}</span>` : ''}`], ['Days to departure', String(daysUntil(t.date))],
    ];
    const histNote = t.demo ? 'Demo history' : `${plural(m.n, 'price')} recorded by Tyler’s Travel${m.n === 1 ? '. A point is added each time it checks or you log a price' : ''}`;
    const ref = t.refHistory && t.refHistory.length > 2 ? `<section class="card"><div class="card-h"><h2>Route price history</h2><span class="sub">Lowest fare Google Flights saw for this route and date, by day (historical observations)</span>${t.insights ? tonePill(`Prices are ${t.insights.level}`, t.insights.level === 'low' ? 'good' : t.insights.level === 'high' ? 'bad' : 'neutral') : ''}</div>
        <div class="fig" data-refchart="${esc(t.id)}"></div>${t.insights && t.insights.range ? `<p class="chart-foot">Usually ${money(t.insights.range[0])}–${money(t.insights.range[1])} when you tracked it.</p>` : ''}</section>` : '';
    return header + `
      <div class="hero">${photo}
        <div class="card facts">${facts.map(([k, v]) => `<div class="fact"><span>${k}</span><b>${v}</b></div>`).join('')}</div></div>
      <section class="card"><div class="card-h"><h2>Price history</h2><span class="sub">${t.kind === 'stay' ? 'Nightly price' : 'Fare per traveller'} · ${m.cur <= t.target ? `<span class="good">${money(t.target - m.cur)} under your target</span>` : `${money(m.cur - t.target)} over your target`}${m.pctile != null ? ` · cheaper than ${m.pctile}% of recorded prices` : ''}</span><span class="muted spacer" style="font-size:12.5px">${histNote}</span></div>
        ${chartTools()}<div class="fig" data-chart="${esc(t.id)}"></div></section>
      ${ref}
      <div class="two-col">
        ${t.demo && (t.kind === 'flight' || t.kind === 'stay') ? `<section class="card"><div class="card-h"><h2>Flexible dates</h2><span class="sub">Estimated ${t.kind === 'stay' ? 'nightly price by check-in date' : 'fare by departure date'}</span><span class="pill demo">Demo</span></div>
          <div class="card-b">${flexCalendar(t, m)}<p class="muted" style="font-size:12.5px;margin-top:10px">Pick a date to start a tracker for it.</p></div></section>` : sourceCard ? sourceCard.replace('<section class="card src-card">', '<section class="card src-card in-col">') : ''}
        <section class="card"><div class="card-h"><h2>Buy or wait</h2><span class="sub">Estimate, not a guarantee</span></div>
          <div class="card-b predict"><div class="row"><span class="rec">${p.rec}</span>${tonePill(m.deal.label, m.deal.tone)}</div><p class="why">${esc(p.why)}</p>
            <div class="row"><span class="muted" style="font-size:12.5px">Confidence</span><div class="meter ${p.tone === 'neutral' ? '' : p.tone}" style="flex:1;max-width:220px"><i style="width:${p.conf * 100}%"></i></div></div>
            <p class="fine">Based on this tracker's ${t.demo ? '90-day' : 'recorded'} history and days left before travel.</p></div>
          <div class="card-h" style="border-top:1px solid var(--line)"><h3>Recent price changes</h3></div>${changeLog(t)}</section>
      </div>${legsCard(t)}${t.demo ? sourceCard : ''}`;
  }

  function monitorText(t) {
    const prov = t.src && Providers.byId(t.src.provider);
    if (t.demo) return 'Demo tracker: use Simulate price check to try alerts.';
    if (!prov) return 'Prices you log are recorded and checked against your target.';
    if (prov.id === 'transitous') return 'Checks once a day that this connection still runs. Fares come from what you log.';
    if (prov.id === 'wikipedia') return 'Keeps your dates and reminds you. There is no live ticket feed for this attraction.';
    return `Re-checks ${esc(prov.name)} every ${plural(S.prefs.providerEvery, 'hour')} while Tyler’s Travel is open.`;
  }

  function sourceInfo(t, prov) {
    if (t.id === 'sagrada') return '';
    const rows = [];
    if (t.demo) rows.push(['Source', '<span class="pill demo">Demo</span> Generated sample data, not a real listing']);
    else if (prov) rows.push(['Source', `${esc(prov.name)} · ${prov.mode === 'cached' ? 'cached' : 'live'}`]);
    else rows.push(['Source', 'Manual tracker: prices you log']);
    if (t.priceSource === 'manual' && prov) rows.push(['Prices', 'Logged by you']);
    if (t.src && t.src.lastChecked) rows.push(['Last checked', `${rel(t.src.lastChecked)}${t.src.error ? ` <span class="bad">· ${esc(t.src.error)}</span>` : ''}`]);
    if (t.src && t.src.bookUrl) rows.push(['Booking', `<a class="link" href="${esc(t.src.bookUrl)}" target="_blank" rel="noopener">${esc(t.src.bookLabel || 'Provider site')}</a>`]);
    rows.push(['Tracking since', fd(t.created)]);
    return `<section class="card src-card"><div class="card-h"><h2>Data source</h2></div><dl class="kv">${rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl></section>`;
  }

  function legsCard(t) {
    if (!t.legs || t.legs.length < 1) return '';
    const sub = t.multiCity ? 'Your flights. Flights not chosen yet can be picked when you book.' : 'Scheduled times from the timetable';
    return `<section class="card" style="margin-top:20px"><div class="card-h"><h2>${t.multiCity ? 'Flights' : 'Journey'}</h2><span class="sub">${sub}</span></div>
      <ol class="legs legs-lg">${t.legs.map((l) => l.pending
        ? `<li><b>${esc(fdw(l.date))}</b> ${esc(l.from)} <span class="muted">→</span> ${esc(l.to)}<br><small class="muted">Not chosen yet</small></li>`
        : `<li>${t.multiCity && l.dep ? `<small class="muted">${esc(fdw(l.dep.slice(0, 10)))}</small><br>` : ''}<b>${timeOf(l.dep)}</b> ${esc(l.from)} <span class="muted">→</span> <b>${timeOf(l.arr)}</b> ${esc(l.to)}<br><small class="muted">${esc(l.operator)}${l.line ? ' · ' + esc(l.line) : ''}</small></li>`).join('')}</ol></section>`;
  }

  function flexCalendar(t, m) {
    const base = t.date || t.checkIn;
    const r = ((s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; })(base.split('-').join('') % 2147483647 || 7);
    const start = noon(base); start.setDate(start.getDate() - ((start.getDay() + 6) % 7) - 7);
    const days = [];
    for (let i = 0; i < 21; i++) { const d = new Date(start); d.setDate(d.getDate() + i); const iso = isoDay(d); days.push({ iso, p: iso === base ? m.cur : Math.round(m.cur * (0.86 + r() * 0.3)) }); }
    const sorted = days.map((d) => d.p).sort((a, b) => a - b);
    const lo = sorted[6], hi = sorted[14];
    const tIso = isoDay(today());
    return `<div class="calendar">${['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d) => `<div class="cal-head">${d}</div>`).join('')}${days.map((d) =>
      d.iso < tIso ? `<div class="cal-cell blank"><small class="muted">${noon(d.iso).getDate()}</small></div>` :
      `<button class="cal-cell ${d.p <= lo ? 'lo' : d.p >= hi ? 'hi' : 'mid'} ${d.iso === base ? 'sel' : ''}" data-action="flex-pick" data-id="${esc(t.id)}" data-date="${d.iso}" data-p="${d.p}" aria-label="${fdw(d.iso)}, ${money(d.p)}">
        <small>${noon(d.iso).getDate()} ${noon(d.iso).getDate() === 1 || d === days[0] ? fd(d.iso, { month: 'short' }) : ''}</small><b>${money(d.p)}</b></button>`).join('')}</div>`;
  }

  function changeLog(t) {
    const h = t.history;
    const out = [];
    for (let i = h.length - 1; i > 0 && out.length < 6; i--) if (h[i].p !== h[i - 1].p) out.push({ d: h[i].d, p: h[i].p, delta: h[i].p - h[i - 1].p });
    if (!out.length) return '<div class="empty">No price changes recorded.</div>';
    return `<ul class="log">${out.map((c) => `<li><span class="when">${fd(c.d)}</span><span>${money(c.p)}</span><span class="${c.delta < 0 ? 'good' : 'bad'} spacer">${c.delta < 0 ? '−' : '+'}${money(Math.abs(c.delta))}</span>${c.p <= t.target ? '<span class="pill good">Under target</span>' : ''}</li>`).join('')}</ul>`;
  }

  /* ---------- trips & budget ---------- */
  function tripCost(trip) {
    const items = shown().filter((t) => t.trip === trip.id);
    const now = (t) => (priced(t) ? metrics(t).total : t.kind === 'tickets' && t.price ? t.price * (trip.travellers || 1) * Math.max(1, (t.dates || []).length && 1) : 0);
    const atTgt = (t) => (priced(t) ? (t.target ? Math.min(t.target * metrics(t).qty, metrics(t).total) : metrics(t).total) : now(t));
    const group = (pred) => { const g = items.filter(pred); return { items: g, now: g.reduce((a, t) => a + now(t), 0), target: g.reduce((a, t) => a + atTgt(t), 0), demo: g.some((t) => t.demo), unpriced: g.filter((t) => !now(t) && t.id !== 'sagrada').length }; };
    const transport = group(isTransport), stays = group((t) => t.kind === 'stay'), attractions = group((t) => t.kind === 'tickets');
    const extras = (trip.extras || []).reduce((a, e) => a + (+e.amount || 0), 0);
    const total = transport.now + stays.now + attractions.now + extras;
    const atTarget = transport.target + stays.target + attractions.target + extras;
    return { items, transport, stays, attractions, flights: transport.now, extras, total, atTarget, savings: Math.max(0, total - atTarget) };
  }

  function viewTrips() {
    return `<div class="stack-v">${S.trips.map((trip) => {
      const c = tripCost(trip);
      const span = Math.max(1, Math.round((noon(trip.to) - noon(trip.from)) / 864e5));
      const pos = (iso) => Math.min(100, Math.max(0, (Math.round((noon(iso) - noon(trip.from)) / 864e5) / span) * 100));
      const bars = c.items.map((t) => {
        const m = metrics(t);
        const tone = m && m.cur <= t.target ? 'good' : t.id === 'sagrada' && sagradaInfo() && sagradaInfo().onSale.length ? 'good' : '';
        let segs;
        if (t.kind === 'stay') segs = `<a class="gantt-bar ${tone}" href="#tracker-${esc(t.id)}" style="left:${pos(t.checkIn)}%;width:${pos(t.checkOut) - pos(t.checkIn)}%">${m ? money(m.total) : ''}</a>`;
        else if (isTransport(t)) segs = `<a class="gantt-bar ${tone}" href="#tracker-${esc(t.id)}" title="${esc(t.category)}" style="left:calc(${pos(t.date)}% - ${pos(t.date) > 90 ? 64 : 0}px);width:64px">${m ? money(m.cur) : icon(KIND_ICON[t.kind])}</a>`;
        else segs = (t.dates || []).map((d) => { const s = t.id === 'sagrada' && L.snap && L.snap[d] ? L.snap[d].status : ''; return `<a class="gantt-bar ${s === 'on_sale' ? 'good' : s === 'sold_out' ? 'bad' : ''}" href="#tracker-${esc(t.id)}" title="${fd(d)}: ${(STATUS[s] || ['Watching'])[0]}" style="left:${pos(d)}%;width:${100 / span}%"></a>`; }).join('');
        return `<div class="gantt-row"><span class="nowrap" style="overflow:hidden;text-overflow:ellipsis">${icon(KIND_ICON[t.kind] || 'radar', 'i gi')}${esc(t.short || t.name)}</span><div class="gantt-track">${segs}</div></div>`;
      }).join('');
      const dleft = daysUntil(trip.from);
      return `<section class="card"><div class="card-h"><div><h2>${esc(trip.name)}</h2><span class="sub">${esc(trip.place)} · ${fd(trip.from)} – ${fd(trip.to, { month: 'short', day: 'numeric', year: 'numeric' })} · ${plural(trip.travellers, 'traveller')}</span></div>
        <span class="pill neutral spacer">${dleft > 0 ? `In ${plural(dleft, 'day')}` : dleft === 0 ? 'Today' : 'Past'}</span></div>
        <div class="trip-days"><div class="gantt"><div class="gantt-scale"><span></span><div><span>${fd(trip.from)}</span><span>${fd(trip.to)}</span></div></div>${bars || '<div class="muted">No trackers on this trip yet. Use Search, then pick this trip when you track something.</div>'}</div></div>
        <div class="feed-bar"><span>Estimated cost <b>${money(c.total)}</b> of ${money(trip.budget)} budget</span><span class="muted">${plural(c.items.length, 'tracker')}</span>${c.savings ? `<span class="good">${money(c.savings)} possible savings</span>` : ''}<a class="link spacer" href="#budget">Budget details</a></div></section>`;
    }).join('')}<div class="row"><button class="btn btn-sm" data-action="trip-add">${icon('plus')}New trip</button><a class="btn btn-sm" href="#search">${icon('search')}Find things to add</a></div>
      <p class="muted" style="font-size:12.5px">Green bars are under target or on sale; red ticket dates are sold out. Items marked Demo use sample prices.</p></div>`;
  }

  function viewBudget() {
    return `<div class="stack-v">${S.trips.map((trip) => {
      const c = tripCost(trip);
      const max = Math.max(trip.budget, c.total) || 1;
      const left = trip.budget - c.total;
      const seg = (v, cls) => (v > 0 ? `<i class="${cls}" style="width:${(v / max) * 100}%"></i>` : '');
      return `<section class="card"><div class="card-h"><div class="trip-edit"><input type="text" class="trip-name" value="${esc(trip.name)}" data-tripf="${esc(trip.id)}" data-k="name" aria-label="Trip name">
            <div class="row"><input type="date" value="${trip.from}" data-tripf="${esc(trip.id)}" data-k="from" aria-label="Trip start"><span class="muted">to</span><input type="date" value="${trip.to}" min="${trip.from}" data-tripf="${esc(trip.id)}" data-k="to" aria-label="Trip end">
            <input type="number" min="1" max="20" value="${trip.travellers || 1}" data-tripf="${esc(trip.id)}" data-k="travellers" aria-label="Travellers" style="width:70px"><span class="muted">travellers</span></div></div>
          <label class="field spacer" style="grid-template-columns:auto 120px;align-items:center;gap:8px"><span>Budget</span><input type="number" min="0" step="50" value="${trip.budget}" data-budget="${esc(trip.id)}" aria-label="Budget for ${esc(trip.name)}"></label></div>
        <div class="card-b stack-v" style="gap:14px">
          <div class="row"><span style="font-size:24px;font-weight:650;letter-spacing:-.02em">${money(c.total)}</span><span class="muted">estimated</span>
            <span class="spacer ${left >= 0 ? 'good' : 'bad'}" style="font-weight:600">${left >= 0 ? money(left) + ' left' : money(-left) + ' over budget'}</span></div>
          <div class="budget-bar" role="img" aria-label="Spending breakdown">${seg(c.transport.now, 'b-flight')}${seg(c.stays.now, 'b-stay')}${seg(c.attractions.now, 'b-tickets')}${seg(c.extras, 'b-extra')}</div>
          <div class="budget-lines">
            ${[['b-flight', 'Transportation', c.transport, 'flights, trains and buses'], ['b-stay', 'Accommodation', c.stays, 'stays'], ['b-tickets', 'Attractions', c.attractions, 'tickets']].map(([cls, label, g, what]) =>
              `<div class="bl"><i class="sw ${cls}"></i><span>${label} ${g.demo ? '<span class="pill demo">Demo</span>' : ''}</span><span class="muted">${g.items.length ? `${plural(g.items.length, 'tracker')}${g.unpriced ? `, ${g.unpriced} without a price` : ''}` : `no ${what} tracked`}</span><b class="num">${money(g.now)}</b></div>`).join('')}
            <div class="bl"><i class="sw b-extra"></i><span>Other costs</span><span class="muted">your estimates</span><b class="num">${money(c.extras)}</b></div>
          </div>
          <div class="budget-sum"><div><span class="muted">Budget remaining</span><b class="${left >= 0 ? 'good' : 'bad'}">${left >= 0 ? money(left) : '−' + money(-left)}</b></div>
            <div><span class="muted">If every tracker hits its target</span><b class="good">${money(c.atTarget)}</b></div>
            <div><span class="muted">Potential savings</span><b>${money(c.savings)}</b></div></div>
          <div><h3 style="margin-bottom:8px">Other costs</h3>${(trip.extras || []).map((e, i) => `<div class="extra-row">
              <input type="text" value="${esc(e.label)}" data-extra="${esc(trip.id)}" data-i="${i}" data-k="label" aria-label="Cost name">
              <input type="number" min="0" value="${+e.amount || 0}" data-extra="${esc(trip.id)}" data-i="${i}" data-k="amount" aria-label="Amount">
              <button class="icon-btn" data-action="extra-del" data-trip="${esc(trip.id)}" data-i="${i}" aria-label="Remove ${esc(e.label)}">${icon('x')}</button></div>`).join('')}
            <button class="btn btn-sm" data-action="extra-add" data-trip="${esc(trip.id)}">${icon('plus')}Add cost</button></div>
        </div></section>`;
    }).join('')}</div>`;
  }

  /* ---------- notifications ---------- */
  function pushStatusCard() {
    const topic = S.prefs.ntfyTopic.trim();
    const perm = 'Notification' in window ? Notification.permission : 'unsupported';
    return `<section class="card"><div class="card-h"><div class="ic-wrap ${topic ? 'good' : 'warn'}">${icon('phone')}</div><div><h2>Phone push notifications</h2>
        <span class="sub">${topic ? `Sending through ntfy to topic <span class="code">${esc(topic.slice(0, 4))}…</span>` : 'Not set up. Alerts only appear in this list.'}</span></div>
        <div class="row spacer"><button class="btn btn-sm" data-action="test-push" ${topic ? '' : 'disabled'}>${icon('send')}Send test</button><a class="btn btn-sm ${topic ? '' : 'btn-primary'}" href="#preferences">${topic ? 'Settings' : 'Set up ntfy'}</a></div></div>
      <div class="feed-bar"><span>Browser alerts: <b>${perm === 'granted' && S.prefs.browserPush ? 'on' : perm === 'denied' ? 'blocked in browser' : perm === 'unsupported' ? 'not supported' : 'off'}</b></span>
        <span class="muted">Quiet hours: ${S.prefs.quiet.on ? `${S.prefs.quiet.from}–${S.prefs.quiet.to}${S.prefs.urgentBypass ? ', ticket openings still alert' : ''}` : 'off'}</span></div></section>`;
  }

  function viewAlerts() {
    const f = S.ui.alertFilter;
    const list = S.notifications.filter((n) => f === 'all' || (f === 'unread' ? !n.read : f === 'price' ? ['drop', 'target', 'deal', 'prediction'].includes(n.type) : n.type === 'availability'));
    const ic = { drop: ['down', 'good'], target: ['check', 'good'], deal: ['tag', 'good'], availability: ['ticket', 'warn'], prediction: ['up', ''], system: ['info', ''] };
    return `<div class="stack-v">${pushStatusCard()}
      <section class="card"><div class="card-h"><div class="seg" role="group" aria-label="Filter notifications">${[['all', 'All'], ['unread', 'Unread'], ['price', 'Price'], ['availability', 'Availability']].map(([k, l]) =>
        `<button data-action="alert-filter" data-f="${k}" aria-pressed="${f === k}">${l}</button>`).join('')}</div>
        <button class="btn btn-sm spacer" data-action="read-all" ${unread() ? '' : 'disabled'}>${icon('check')}Mark all read</button></div>
        <div class="list">${list.length ? list.map((n) => {
          const t = T(n.tracker);
          const [ii, tone] = ic[n.type] || ic.system;
          return `<div class="list-item ${n.read ? '' : 'unread'}" data-action="open-alert" data-id="${esc(n.id)}"><div class="ic-wrap ${tone}">${icon(ii)}</div>
            <div class="body"><b>${esc(n.title)}</b><p>${esc(n.body)}</p>
            <div class="row"><small>${rel(n.at)}${t ? ' · ' + esc(t.short || t.name) : ''}</small>${n.demo ? '<span class="pill demo">Demo</span>' : ''}${n.silent ? `<span class="pill neutral">${icon('bellOff')}Silent: notifications off</span>` : ''}${n.held ? '<span class="pill neutral">Held for quiet hours</span>' : ''}${n.pushed ? '<span class="pill good">Sent to phone</span>' : ''}</div></div>
            <button class="icon-btn" data-action="alert-del" data-id="${esc(n.id)}" aria-label="Delete notification">${icon('x')}</button></div>`;
        }).join('') : '<div class="empty">No notifications here.</div>'}</div></section></div>`;
  }

  /* ---------- preferences ---------- */
  function viewPrefs() {
    const P = S.prefs;
    const perm = 'Notification' in window ? Notification.permission : 'unsupported';
    const row = (title, sub, control) => `<div class="pref-row"><div class="txt"><b>${title}</b>${sub ? `<span>${sub}</span>` : ''}</div>${control}</div>`;
    const tog = (path, on, label) => `<label class="switch"><input type="checkbox" data-pref="${path}" ${on ? 'checked' : ''} aria-label="${esc(label)}"><span class="track"></span></label>`;
    return `
      <section class="pref-section"><div><h2>Phone push (ntfy)</h2><p>ntfy delivers alerts to your phone. Install the ntfy app on iOS or Android, subscribe to a long random topic name, and enter the same name here.</p></div>
        <div class="card"><div class="card-b stack-v" style="gap:14px">
          <label class="field"><span>Topic name</span><div class="row" style="flex-wrap:nowrap"><input type="text" id="ntfy-topic" value="${esc(P.ntfyTopic)}" placeholder="e.g. tw-alerts-8f3k2q9z7m" autocomplete="off" spellcheck="false"><button class="btn" data-action="gen-topic">Generate</button></div>
            <small>Anyone who knows the topic can read its alerts, so keep it long and private. It is stored only in this browser.</small></label>
          <label class="field"><span>Server</span><input type="url" id="ntfy-server" value="${esc(P.ntfyServer)}" spellcheck="false"></label>
          <div class="row"><button class="btn btn-primary" data-action="save-ntfy">Save</button><button class="btn" data-action="test-push" ${P.ntfyTopic ? '' : 'disabled'}>${icon('send')}Send test push</button></div>
          <div><span class="muted" style="font-size:12.5px">Preview on your phone</span>
            <div class="phone-preview" style="margin-top:6px"><span class="app-ic">${icon('bell')}</span><div><b>Sagrada Família tickets open!</b>Tue, Dec 29: tickets came back just now (11:30, 12:15). Tap to book on the official site.</div></div></div>
        </div></div></section>
      <section class="pref-section"><div><h2>Browser alerts</h2><p>Desktop notifications while Tyler’s Travel is open in this browser.</p></div>
        <div class="card pref-rows">${row('Show browser notifications', perm === 'denied' ? 'Blocked. Allow notifications for this site in your browser settings.' : perm === 'unsupported' ? 'This browser does not support notifications.' : 'Uses your browser’s permission prompt.',
          perm === 'granted' ? tog('browserPush', P.browserPush, 'Browser notifications') : `<button class="btn btn-sm" data-action="enable-browser" ${perm === 'denied' || perm === 'unsupported' ? 'disabled' : ''}>Enable</button>`)}</div></section>
      <section class="pref-section"><div><h2>What to send</h2><p>Turning a type off keeps it in your notification list but sends no push.</p></div>
        <div class="card pref-rows">
          ${row('Price drops', 'Any drop on a monitored tracker', tog('types.drop', P.types.drop, 'Price drops'))}
          ${row('Target reached', 'A price falls to or below your target', tog('types.target', P.types.target, 'Target reached'))}
          ${row('Significant deals', 'At least 15% below a tracker’s recorded average (needs a week of history)', tog('types.deal', P.types.deal, 'Significant deals'))}
          ${row('Availability and ticket openings', 'Sagrada Família reopenings, limited availability, listings that disappear', tog('types.availability', P.types.availability, 'Availability'))}
          ${row('Price predictions', 'Buy or wait changes', tog('types.prediction', P.types.prediction, 'Predictions'))}
          ${row('System warnings', 'For example, the ticket feed stopped updating', tog('types.system', P.types.system, 'System warnings'))}
        </div></section>
      <section class="pref-section"><div><h2>Quiet hours</h2><p>Hold pushes overnight. They still appear in your notification list.</p></div>
        <div class="card pref-rows">
          ${row('Quiet hours', '', tog('quiet.on', P.quiet.on, 'Quiet hours'))}
          ${row('From', '', `<input type="time" data-pref="quiet.from" value="${P.quiet.from}" style="width:130px" aria-label="Quiet hours start">`)}
          ${row('To', '', `<input type="time" data-pref="quiet.to" value="${P.quiet.to}" style="width:130px" aria-label="Quiet hours end">`)}
          ${row('Ticket openings ignore quiet hours', 'Sagrada tickets usually sell out again within minutes', tog('urgentBypass', P.urgentBypass, 'Urgent bypass'))}
        </div></section>
      <section class="pref-section"><div><h2>Checking</h2><p>Tyler’s Travel checks the ticket feed while it is open. For alerts when it is closed, deploy the Cloudflare worker from your Sagrada-Famalia-Tracker repo with the same ntfy topic.</p></div>
        <div class="card pref-rows">${row('Check ticket availability every', '', `<select data-pref="checkEvery" style="width:140px" aria-label="Check frequency">${[1, 5, 15, 30].map((n) => `<option value="${n}" ${P.checkEvery === n ? 'selected' : ''}>${plural(n, 'minute')}</option>`).join('')}</select>`)}
          ${row('Re-check tracked prices every', 'Flights, stays and tickets from keyed providers. Each check uses one search from your provider allowance.', `<select data-pref="providerEvery" style="width:140px" aria-label="Price check frequency">${[3, 6, 12, 24].map((n) => `<option value="${n}" ${P.providerEvery === n ? 'selected' : ''}>${plural(n, 'hour')}</option>`).join('')}</select>`)}</div></section>
      ${providersSection()}
      ${reportSection()}
      <section class="pref-section"><div><h2>Per tracker</h2><p>Monitoring and notifications are separate. Turning notifications off keeps monitoring running.</p></div>
        <div class="card pref-rows">${S.trackers.map((t) => row(esc(t.name), t.monitoring ? 'Monitoring on' : 'Monitoring paused', sw(t.id, 'notify', t.notify, 'Notifications for ' + t.name))).join('')}</div></section>
      <section class="pref-section"><div><h2>Data</h2><p>Demo items use sample prices so you can try every feature.</p></div>
        <div class="card pref-rows">${row('Show demo trackers', 'Hide them to see only live data', tog('showDemo', P.showDemo, 'Show demo trackers'))}
          ${row('Reset demo data', 'Restores the sample trackers, trips and notifications', '<button class="btn btn-sm btn-danger" data-action="reset">Reset</button>')}</div></section>`;
  }

  let provStatus = { proxy: false };
  function providersSection() {
    const st = provStatus;
    const rowsHtml = Providers.ALL.map((p) => {
      let state;
      if (p.id === 'demo') state = `<span class="pill demo">${S.prefs.showDemo ? 'On' : 'Hidden'}</span>`;
      else if (!p.needsKey) state = '<span class="pill live"><i></i>Connected</span>';
      else if (!st.proxy) state = '<span class="pill neutral">Needs Netlify or node serve.js</span>';
      else state = st[p.statusKey] ? '<span class="pill live"><i></i>Connected</span>' : `<span class="pill neutral">Add ${p.keyName}</span>`;
      return `<div class="prov"><div class="prov-h"><b>${esc(p.name)}</b>${state}<span class="pill ${p.mode === 'demo' ? 'demo' : 'neutral'}">${p.mode === 'live' ? 'Live' : p.mode === 'cached' ? 'Cached' : 'Demo'}</span></div>
        <p>${esc(p.covers)}</p><p class="muted">${esc(p.cost)}${p.url ? ` <a class="link" href="${p.url}" target="_blank" rel="noopener">Docs</a>` : ''}</p></div>`;
    }).join('');
    return `<section class="pref-section" id="providers"><div><h2>Data providers</h2><p>Search results come from these sources. Keys are stored as Netlify environment variables and used only by the server function, never in this page. Live inventory from Omio, Trainline, Booking.com, Airbnb, Hostelworld and FlixBus is only available to approved commercial partners, so it is not included.</p>
        <p style="margin-top:8px"><a class="link" href="https://github.com/tylerduzcode/Travel-Watch/blob/main/PROVIDERS.md" target="_blank" rel="noopener">Provider research and setup</a></p></div>
      <div class="card prov-list">${rowsHtml}</div></section>`;
  }

  /* ---------- routing ---------- */
  const TITLES = { dashboard: 'Dashboard', search: 'Search', trackers: 'My Trackers', deals: 'Deals', tickets: 'Ticket Availability', trips: 'My Trips', budget: 'Budget', alerts: 'Notifications', preferences: 'Settings' };
  const route = () => (location.hash.slice(1) || 'dashboard');

  /* ---------- monthly trip report (server side: netlify/report) ---------- */
  // Reading the status is free. Changing settings or running a report needs the admin token
  // (REPORT_ADMIN_TOKEN in Netlify), which this browser keeps in localStorage.
  const REP_FN = '/.netlify/functions/report';
  const REP_TOKEN = 'tw-report-token';
  let rep = { loaded: false, ok: false, running: false };
  async function loadReport() {
    try {
      const r = await fetch(REP_FN + '?action=status', { cache: 'no-store' });
      if (!r.ok) throw new Error(r.status);
      rep = Object.assign(rep, { loaded: true, ok: true }, await r.json());
    } catch (e) { rep = Object.assign(rep, { loaded: true, ok: false }); }
    if (route() === 'preferences') render(true);
  }
  async function repPost(body) {
    const r = await fetch(REP_FN, { method: 'POST', headers: { 'content-type': 'application/json', 'x-admin-token': localStorage.getItem(REP_TOKEN) || '' }, body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.error || 'Request failed (' + r.status + ')');
    return j;
  }
  // Works the job forward from the app (each call runs about 9 seconds on the server) until it is done.
  async function repPump() {
    if (rep.running) return;
    rep.running = true; render(true);
    try {
      for (let i = 0; i < 80; i++) {
        const j = await repPost({ action: 'step' });
        rep.progress = j;
        if (route() === 'preferences') render(true);
        if (!j.phase || j.phase === 'done') break;
        if (j.busy) await new Promise((res) => setTimeout(res, 5000));
      }
    } catch (e) { toast(e.message); }
    rep.running = false; rep.progress = null;
    await loadReport();
  }
  const monthLabel = (m) => new Date(m + '-15T12:00:00').toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  function reportSection() {
    const head = `<div><h2>Monthly trip report</h2><p>On report day Tyler’s Travel researches trips, ranks them and emails a summary: weekend trips from Seoul (trains, express buses, flights, hostels), then from the month you choose, week-long and two-week vacations from Minneapolis (flights and hostels, cheapest first, leaving out places you have been). Food and sights come from guide figures. It runs on Netlify on its own; the app does not need to be open.</p></div>`;
    if (!rep.loaded) return `<section class="pref-section" id="report">${head}<div class="card empty">Loading…</div></section>`;
    if (!rep.ok) return `<section class="pref-section" id="report">${head}<div class="card empty">The report runs on the server, so it needs the Netlify deploy or <code>node serve.js</code>.</div></section>`;
    const c = rep.config, k = rep.keys || {}, job = rep.job;
    const hasToken = !!localStorage.getItem(REP_TOKEN);
    const pill = (on, yes, no) => `<span class="pill ${on ? 'live' : 'neutral'}">${on ? '<i></i>' + yes : no}</span>`;
    const row = (title, sub, control) => `<div class="pref-row"><div class="txt"><b>${title}</b>${sub ? `<span>${sub}</span>` : ''}</div>${control}</div>`;
    const num = (key, lo, hi, label) => `<input type="number" id="rep-${key}" min="${lo}" max="${hi}" value="${esc(c[key])}" style="width:90px" aria-label="${esc(label)}">`;
    const running = job && job.phase !== 'done';
    const prog = rep.progress || (job && { phase: job.phase, done: job.tasks.done, total: job.tasks.total, serpUsed: job.serpUsed });
    const reports = (rep.reports || []).slice(0, 12);
    return `<section class="pref-section" id="report">${head}
      <div class="stack-v" style="gap:14px">
        <div class="card pref-rows">
          ${row('Status', c.enabled ? (rep.nextRun ? 'Next report ' + fd(rep.nextRun, { month: 'short', day: 'numeric', year: 'numeric' }) + (rep.next ? ` (${rep.next.tz}), from ${rep.next.from}` : '') : 'On') : 'Paused: no reports are sent', pill(c.enabled, 'On', 'Paused'))}
          ${running ? row(`${job.preview ? 'Preview' : 'Report'} for ${monthLabel(job.month)} is running`, `${prog.phase} · ${prog.done}/${prog.total} steps · ${prog.serpUsed} searches used${job.waiting ? ' · ' + job.waiting : ''}`, hasToken ? `<div class="row"><button class="btn btn-sm" data-action="rep-continue" ${rep.running ? 'disabled' : ''}>${rep.running ? 'Working…' : 'Continue now'}</button><button class="btn btn-sm btn-danger" data-action="rep-cancel">Cancel</button></div>` : '') : ''}
          ${row('Email to', k.email ? esc(k.email) : 'Set REPORT_EMAIL in Netlify', pill(k.resend && k.email, 'Ready', 'Not set up'))}
          ${row('Sources', `SerpApi ${k.serpapi ? 'on' : 'off'} · Korail and express bus (ODsay) ${k.odsay ? 'on' : 'off'} · Aviasales cached fares ${k.travelpayouts ? 'on' : 'off'}`, '')}
        </div>
        <div class="card"><div class="card-b stack-v" style="gap:12px">
          <label class="field"><span>Admin token</span><div class="row" style="flex-wrap:nowrap"><input type="password" id="rep-token" value="" placeholder="${hasToken ? 'Saved in this browser' : 'REPORT_ADMIN_TOKEN from Netlify'}" autocomplete="off"><button class="btn" data-action="rep-token">${hasToken ? 'Replace' : 'Save'}</button>${hasToken ? '<button class="btn" data-action="rep-token-clear">Forget</button>' : ''}</div>
            <small>Needed to change settings or run a report. ${k.admin ? '' : 'REPORT_ADMIN_TOKEN is not set on the server yet.'}</small></label>
        </div></div>
        <div class="card pref-rows">
          ${row('Send monthly reports', 'Pause to stop the schedule without losing settings or history', `<label class="switch"><input type="checkbox" id="rep-enabled" ${c.enabled ? 'checked' : ''} aria-label="Send monthly reports"><span class="track"></span></label>`)}
          ${row('Report day', 'Day of the month (Korea time for Seoul reports, Minneapolis time after)', num('day', 1, 28, 'Report day'))}
          ${row('First report', '', `<input type="month" id="rep-startMonth" value="${esc(c.startMonth)}" style="width:170px" aria-label="First report month">`)}
          ${row('South Korea only through', 'Nearby countries join the month after', `<input type="month" id="rep-koreaOnlyThrough" value="${esc(c.koreaOnlyThrough)}" style="width:170px" aria-label="Korea only through">`)}
          ${row('Nearby countries per month', 'Japan, Taiwan and Hong Kong destinations rotate', num('intlPerMonth', 0, 6, 'International destinations per month'))}
          ${row('Nights per Seoul trip', 'Used for hostel totals and food. Minneapolis trips are priced for 7 and 14 nights.', num('nights', 1, 5, 'Nights'))}
          ${row('Trips from Minneapolis from', 'From this month: US, Canada, Mexico, Central and South America, cheapest first', `<input type="month" id="rep-minneapolisFrom" value="${esc(c.minneapolisFrom || '')}" style="width:170px" aria-label="Minneapolis from">`)}
          ${row('SerpApi searches per report', 'Upper limit. A typical month uses 7–15 (Korea) or 20–28 (with nearby countries).', num('serpBudget', 0, 120, 'Search limit'))}
          ${row('Re-check a hostel price after', 'Days. Older cached prices are searched again.', num('hotelMaxAgeDays', 7, 180, 'Cache age'))}
          ${row('Promising destinations to refresh', 'The cheapest few get a fresh hostel price when theirs is over 20 days old', num('promising', 0, 20, 'Promising'))}
          <div class="pref-row"><div class="row"><button class="btn btn-primary" data-action="rep-save" ${hasToken ? '' : 'disabled'}>Save settings</button>
            <button class="btn" data-action="rep-run" data-preview="1" ${hasToken && !running ? '' : 'disabled'}>Preview (no searches)</button>
            <button class="btn" data-action="rep-run" ${hasToken && !running ? '' : 'disabled'}>Run and email now</button></div></div>
        </div>
        <div class="card pref-rows">${reports.length ? reports.map((r) => row(esc(monthLabel(r.month)) + (r.preview ? ' (preview)' : ''), `${r.destinations || ''}${r.destinations ? ' destinations · ' : ''}${r.generatedAt ? 'made ' + fdt(r.generatedAt) : ''}${r.serpUsed != null ? ' · ' + r.serpUsed + (r.serpUsed === 1 ? ' search' : ' searches') : ''}`,
          `<a class="btn btn-sm" href="${REP_FN}?action=view&key=${esc(r.key || 'report-' + r.month)}" target="_blank" rel="noopener">Open ${icon('external')}</a>`)).join('') : '<div class="empty">No reports yet.</div>'}</div>
      </div></section>`;
  }

  function render(keepScroll) {
    const r = route();
    const y = window.scrollY;
    let html;
    if (r.startsWith('tracker-')) html = viewTracker(r.slice(8));
    else html = ({ dashboard: viewDashboard, search: SearchUI.view, trackers: viewTrackers, deals: viewDeals, tickets: viewTickets, trips: viewTrips, budget: viewBudget, alerts: viewAlerts, preferences: viewPrefs }[r] || viewDashboard)();
    const t = r.startsWith('tracker-') ? T(r.slice(8)) : null;
    $('#page-title').textContent = t ? t.short || t.name : TITLES[r] || 'Dashboard';
    document.title = (t ? t.short || t.name : TITLES[r] || 'Dashboard') + ' · Tyler’s Travel';
    $('#view').innerHTML = html;
    renderNav(r);
    mountCharts();
    if (r === 'search') SearchUI.mount();
    if (r === 'preferences' && S.ui.prefsAnchor) { const el = document.getElementById(S.ui.prefsAnchor); S.ui.prefsAnchor = null; if (el) el.scrollIntoView(); return; }
    if (keepScroll) window.scrollTo(0, y);
  }

  function mountCharts() {
    $$('.fig[data-chart]').forEach((el) => {
      const t = T(el.dataset.chart);
      if (!t) return;
      if (t.history.length) PriceChart.mount(el, { history: t.history.slice(-S.ui.range), target: t.target, show: S.ui.show });
    });
    $$('.fig[data-refchart]').forEach((el) => {
      const t = T(el.dataset.refchart);
      if (t && t.refHistory) PriceChart.mount(el, { history: t.refHistory, target: t.target, show: { target: true, avg: true, low: true } });
    });
  }

  window.addEventListener('hashchange', () => { render(); window.scrollTo(0, 0); $('#view').focus({ preventScroll: true }); });

  /* ---------- sheet & toast ---------- */
  function openSheet(title, body, foot, onMount) {
    closeSheet();
    const root = $('#sheet-root');
    root.innerHTML = `<div class="scrim"><div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(title)}">
      <div class="sheet-h"><h2>${esc(title)}</h2><button class="icon-btn spacer" data-close aria-label="Close">${icon('x')}</button></div>
      <div class="sheet-b">${body}</div>${foot ? `<div class="sheet-f">${foot}</div>` : ''}</div></div>`;
    const scrim = root.firstElementChild;
    scrim.addEventListener('click', (e) => { if (e.target === scrim || e.target.closest('[data-close]')) closeSheet(); });
    const first = scrim.querySelector('input, select, button:not([data-close])');
    if (first) first.focus();
    if (onMount) onMount(scrim);
    return scrim;
  }
  const closeSheet = () => { $('#sheet-root').innerHTML = ''; };
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeSheet(); });

  function toast(msg, action, onAction) {
    const el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = `<span>${esc(msg)}</span>${action ? `<button>${esc(action)}</button>` : ''}`;
    if (action) el.querySelector('button').onclick = () => { onAction(); el.remove(); };
    $('#toasts').append(el);
    setTimeout(() => el.remove(), action ? 7000 : 3800);
  }

  /* ---------- alerts pipeline (ntfy + browser) ---------- */
  function inQuiet() {
    const q = S.prefs.quiet;
    if (!q.on) return false;
    const now = new Date();
    const mins = now.getHours() * 60 + now.getMinutes();
    const [fh, fm] = q.from.split(':').map(Number), [th, tm] = q.to.split(':').map(Number);
    const a = fh * 60 + fm, b = th * 60 + tm;
    return a <= b ? mins >= a && mins < b : mins >= a || mins < b;
  }

  async function ntfy(title, message, { priority = 3, tags = [], click } = {}) {
    const topic = S.prefs.ntfyTopic.trim();
    if (!topic) return false;
    const server = (S.prefs.ntfyServer || 'https://ntfy.sh').trim().replace(/\/$/, '');
    const body = { topic, title, message, priority, tags };
    if (click) body.click = click;
    try {
      const res = await fetch(server + '/', { method: 'POST', body: JSON.stringify(body) });
      return res.ok;
    } catch (e) { return false; }
  }

  // key: alerts with the same key within 48 hours are dropped, so one event never alerts twice.
  async function notifyUser(t, type, title, body, { urgent = false, click, key } = {}) {
    if (key && S.notifications.some((x) => x.key === key && Date.now() - Date.parse(x.at) < 48 * 3600e3)) return null;
    const n = { id: 'n' + Date.now() + Math.random().toString(36).slice(2, 6), tracker: t ? t.id : null, type, demo: !!(t && t.demo), at: new Date().toISOString(), read: false, title, body };
    if (key) n.key = key;
    const muted = (t && !t.notify) || !S.prefs.types[type === 'drop' || type === 'target' ? type : type];
    if (t && !t.notify) n.silent = true;
    else if (!muted && inQuiet() && !(urgent && S.prefs.urgentBypass)) n.held = true;
    S.notifications.unshift(n);
    save();
    if (!muted && !n.held) {
      if (S.prefs.browserPush && 'Notification' in window && Notification.permission === 'granted') {
        try { const bn = new Notification(title, { body, tag: n.id }); bn.onclick = () => { window.focus(); if (click) window.open(click, '_blank'); }; } catch (e) { /* ignore */ }
      }
      const tags = type === 'availability' ? ['rotating_light'] : type === 'drop' || type === 'target' || type === 'deal' ? ['chart_with_downwards_trend'] : ['bell'];
      const ok = await ntfy(title, body, { priority: urgent ? 5 : type === 'target' ? 4 : 3, tags, click: click || location.href.split('#')[0] + (t ? '#tracker-' + t.id : '#alerts') });
      if (ok) { n.pushed = true; save(); }
    }
    renderNav(route());
    return n;
  }

  /* ---------- Sagrada live monitoring ---------- */
  async function checkSagrada(manual) {
    const t = T('sagrada');
    if (!t || L.checking) return;
    if (!t.monitoring && !manual && L.feed) return;
    L.checking = true;
    if (manual) rerenderIfLive();
    let feed, source = 'live';
    try { feed = await Sagrada.fetchFeed(); L.error = null; }
    catch (e) {
      L.error = e.message;
      if (L.feed && L.source === 'live') { L.checking = false; if (manual) toast('Could not reach the ticket feed. Showing the last check.'); rerenderIfLive(); return; }
      feed = window.SAGRADA_SNAPSHOT; source = 'snapshot';
    }
    const prev = S.sagradaPrev;
    const now = Sagrada.snapshot(feed, t.dates, prev);
    if (source === 'live' && t.monitoring) {
      const hits = Sagrada.findOpenings(now, prev, { onlyNew: true });
      for (const h of hits) {
        const times = Sagrada.recentTimes(feed, h.date, prev && prev[h.date] && prev[h.date].lastCameBackAt);
        const line = `${fdw(h.date)}: ${h.kind === 'on_sale' ? 'on sale' : 'tickets came back just now'}${times.length ? ' (' + times.join(', ') + ')' : ''}`;
        notifyUser(t, 'availability', 'Sagrada Família tickets open!', line + '. Tap to book on the official site.', { urgent: true, click: Sagrada.BOOKING_URL, key: `sagrada:${h.date}:${h.kind}:${(now[h.date] && now[h.date].lastCameBackAt) || ''}` });
      }
      S.sagradaPrev = now;
      if (Sagrada.isStale(feed)) {
        if (!S.staleWarned) { S.staleWarned = true; notifyUser(t, 'system', 'Sagrada watcher warning', 'The availability feed stopped updating. Check the official site yourself for now.'); }
      } else S.staleWarned = false;
      save();
    }
    Object.assign(L, { feed, snap: now, source, state: 'ready', checkedAt: new Date(), checking: false });
    if (manual) toast(source === 'live' ? 'Ticket availability is up to date.' : 'Live feed unreachable. Showing the saved snapshot.');
    rerenderIfLive();
  }

  function rerenderIfLive() {
    const r = route();
    if (['dashboard', 'tickets', 'tracker-sagrada', 'trackers', 'trips', 'deals'].includes(r)) {
      if (document.activeElement && document.activeElement.matches('input, select, textarea')) return;
      render(true);
    } else renderNav(r);
  }

  function schedule() {
    clearInterval(L.timer);
    L.timer = setInterval(() => checkSagrada(false), S.prefs.checkEvery * 60 * 1000);
  }
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && L.checkedAt && Date.now() - L.checkedAt > S.prefs.checkEvery * 60 * 1000) checkSagrada(false);
  });

  /* ---------- price observations and alerts ---------- */
  // Record one price for today (replacing an earlier one from today) and raise any alerts it triggers.
  function recordPrice(t, price, source) {
    const before = priced(t) ? metrics(t) : null;
    const day = isoDay(today());
    t.history = t.history || [];
    const last = t.history[t.history.length - 1];
    if (last && last.d === day && !t.demo) last.p = price; else t.history.push({ d: day, p: price });
    if (t.history.length > 400) t.history.shift();
    if (source === 'manual' && t.priceSource !== 'provider') t.priceSource = 'manual';
    if (!t.target) t.target = Math.round(price * 0.9);
    save();
    if (!before) return { first: true };
    const prev = before.cur, d = price - prev, name = t.short || t.name;
    const crossed = t.target && prev > t.target && price <= t.target;
    if (crossed) notifyUser(t, 'target', `${name} hit your target`, `Now ${money(price)}, at or below your ${money(t.target)} target. Down ${money(-d)}.`, { key: `${t.id}:target:${day}` });
    else if (d < 0) notifyUser(t, 'drop', `${name} dropped ${money(-d)}`, `Now ${money(price)}${price <= t.target ? `, under your ${money(t.target)} target` : `. Target is ${money(t.target)}`}.`, { key: `${t.id}:drop:${price}:${day}` });
    const m = metrics(t);
    if (!crossed && m.n >= 7 && price <= m.avg * 0.85) notifyUser(t, 'deal', `${name} is a strong deal`, `${money(price)} is ${Math.round((1 - price / m.avg) * 100)}% below its recorded average of ${money(m.avg)}.`, { key: `${t.id}:deal:${day}` });
    return { d, crossed };
  }

  function setAvailability(t, text) {
    const prev = t.availability;
    if (prev === text) return;
    t.availability = text;
    save();
    if (prev && /limited|left|no longer|not in|sold out/i.test(text))
      notifyUser(t, 'availability', `${t.short || t.name}: ${text}`, `Was “${prev}”.${t.src && t.src.bookUrl ? ' Check the provider soon.' : ''}`, { key: `${t.id}:avail:${text}`, click: t.src && t.src.bookUrl });
  }

  // Re-check one tracker against its provider.
  async function checkTracker(t, manual) {
    const prov = t.src && Providers.byId(t.src.provider);
    if (!prov || !prov.search || prov.id === 'demo' || prov.id === 'wikipedia' || t.src.checking) return;
    t.src.checking = true;
    if (manual) render(true);
    try {
      const hit = await Providers.recheck(t.src);
      t.src.lastChecked = new Date().toISOString(); t.src.error = null;
      if (!hit) setAvailability(t, prov.id === 'transitous' ? 'Not in timetable' : 'No longer listed');
      else if (prov.id === 'transitous') setAvailability(t, 'Scheduled');
      else {
        if (hit.availability) setAvailability(t, hit.availability); else setAvailability(t, 'Available');
        if (hit.price != null) { recordPrice(t, hit.price, 'provider'); if (hit.bookUrl) t.src.bookUrl = hit.bookUrl; }
      }
      if (manual) toast(hit ? (hit.price != null ? `Checked: ${money(hit.price)}.` : 'Checked: still in the timetable.') : 'Checked: not found any more.');
    } catch (e) {
      t.src.error = e.message;
      if (manual) toast('Check failed: ' + e.message);
    }
    t.src.checking = false;
    save();
    const r = route();
    if (manual || r === 'tracker-' + t.id || r === 'dashboard' || r === 'trackers') { if (!(document.activeElement && document.activeElement.matches('input, select, textarea'))) render(true); }
  }

  // Background sweep: keyed providers every few hours, timetables once a day. Never runs for demo trackers.
  async function providerSweep() {
    provStatus = await Providers.status();
    const due = S.trackers.filter((t) => {
      if (t.demo || !t.monitoring || !t.src) return false;
      const p = Providers.byId(t.src.provider);
      if (!p || !p.search || p.id === 'demo' || p.id === 'wikipedia') return false;
      if (p.needsKey && !(provStatus.proxy && provStatus[p.statusKey])) return false;
      const every = (p.id === 'transitous' ? 24 : S.prefs.providerEvery) * 3600e3;
      return !t.src.lastChecked || Date.now() - Date.parse(t.src.lastChecked) > every;
    });
    for (const t of due) await checkTracker(t, false);
  }

  /* ---------- demo price simulation ---------- */
  function simulate(t) {
    const m = metrics(t);
    const vol = Math.max(2, m.avg * 0.04);
    const next = Math.max(1, Math.round(m.cur + (Math.random() - 0.58) * vol * 2));
    t.history = rebase(t.history.slice(1).concat({ d: '', p: next }));
    save();
    const d = next - m.cur;
    if (d === 0) toast('Checked: no change.');
    else if (d > 0) toast(`Checked: price rose ${money(d)} to ${money(next)}.`);
    else {
      const crossed = m.cur > t.target && next <= t.target;
      if (crossed) notifyUser(t, 'target', `${t.short || t.name} hit your target`, `Now ${money(next)}, at or below your ${money(t.target)} target. Down ${money(-d)}.`);
      else notifyUser(t, 'drop', `${t.short || t.name} dropped ${money(-d)}`, `Now ${money(next)}${next <= t.target ? `, under your ${money(t.target)} target` : `. Target is ${money(t.target)}`}.`);
      toast(`Checked: price fell ${money(-d)} to ${money(next)}.${t.notify ? '' : ' Notifications are off, so no push was sent.'}`);
    }
    render(true);
  }

  function logPrice(t) {
    const m = priced(t) ? metrics(t) : null;
    const unit = t.kind === 'stay' ? 'per night' : t.kind === 'tickets' ? 'per person' : 'per traveller';
    openSheet('Log a price', `<p class="muted">Enter the price you see right now${t.src && t.src.bookUrl ? ` on <a class="link" href="${esc(t.src.bookUrl)}" target="_blank" rel="noopener">${esc(t.src.bookLabel || 'the provider')}</a>` : ''}. It is saved as today’s observation and checked against your target.</p>
      <form id="logform" class="stack-v" style="gap:12px" novalidate><label class="field"><span>Price ($ ${unit})</span><input type="number" name="p" min="1" step="1" required value="${m ? m.cur : ''}"></label>
      ${!t.target ? '<label class="field"><span>Target price ($)</span><input type="number" name="target" min="1" placeholder="Optional, defaults to 10% under"></label>' : ''}
      <p id="logerr" class="bad" style="font-size:13px" hidden></p></form>`,
      '<button class="btn" data-close>Cancel</button><button class="btn btn-primary" form="logform" type="submit">Save price</button>', (scrim) => {
        $('#logform', scrim).addEventListener('submit', (e) => {
          e.preventDefault();
          const f = Object.fromEntries(new FormData(e.target));
          const v = Math.round(+f.p);
          if (!(v > 0)) { const el = $('#logerr', scrim); el.textContent = 'Enter a price above zero.'; el.hidden = false; return; }
          if (+f.target > 0) t.target = Math.round(+f.target);
          const out = recordPrice(t, v, 'manual');
          closeSheet(); render(true);
          toast(out.first ? `First price saved: ${money(v)}.` : out.d === 0 ? 'Saved. No change from last time.' : `Saved: ${out.d < 0 ? 'down' : 'up'} ${money(Math.abs(out.d))}.`);
        });
      });
  }

  /* ---------- from search results ---------- */
  const cityOf = (x) => String(x || '').replace(/\s*\(.*\)\s*$/, '').trim();
  // Flights: use the matched airport's city, so a typo like "ho chi mihn" becomes "Ho Chi Minh City".
  const placeName = (x, kind) => {
    const a = kind === 'flight' && window.Places ? Places.airport(x) : null;
    const c = a && a.country ? a.city : cityOf(x);
    return c.charAt(0).toUpperCase() + c.slice(1);
  };
  const codeOf = (x) => { const m = String(x || '').match(/\(([A-Z]{3})\)\s*$/); return m ? m[1] : cityOf(x).split(/[ ,]/)[0].slice(0, 14); };
  function createFromResult(r, q, o, meta) {
    const id = 'tw-' + Date.now().toString(36);
    const day = isoDay(today());
    const kind = r.cat === 'attraction' ? 'tickets' : r.cat;
    const t = {
      id, kind, demo: r.mode === 'demo', monitoring: o.monitoring, notify: o.notify, saved: true, created: day, trip: o.trip || null,
      target: o.target || null, maxPrice: o.maxPrice || null, image: r.image || null, imageCredit: r.imageCredit || null,
      src: { provider: r.provider, mode: r.mode, cat: r.cat, params: r.params, matchKey: r.matchKey, bookUrl: r.bookUrl, bookLabel: r.bookLabel, lastChecked: new Date().toISOString() },
    };
    if (TRANSPORT.includes(kind)) {
      Object.assign(t, { category: { flight: 'Flight', train: 'Train', bus: 'Bus' }[kind], name: `${placeName(q.from, kind)} to ${placeName(q.to, kind)}`, short: `${codeOf(r.from)} → ${codeOf(r.to)}`,
        destination: cityOf(q.to), place: `${r.from} → ${r.to}`, date: q.date, depTime: timeOf(r.depLocal), arrTime: timeOf(r.arrLocal), durMin: r.durMin, transfers: r.transfers,
        operator: r.operator, line: r.flightNumbers || r.title, passengers: q.adults || 1, cabin: kind === 'flight' ? (r.cabin || 'Economy') : null, baggage: r.baggage || null,
        legs: r.legs || null, roundTrip: kind === 'flight' && q.trip === 'round' ? q.ret : null, availability: r.provider === 'transitous' ? 'Scheduled' : 'Seats available' });
      if (meta && meta.insights && r.provider === 'serpapi-flights') { t.refHistory = meta.insights.history; t.insights = { level: meta.insights.level, range: meta.insights.range, lowest: meta.insights.lowest }; }
      if (r.multi && r.multi.plan) {
        const plan = r.multi.plan, chosen = r.multi.chosen || [];
        const stops = [plan[0].from, ...plan.map((l) => l.to)];
        Object.assign(t, {
          multiCity: plan.map((l) => ({ from: l.from, to: l.to, date: l.date })),
          name: stops.map((x) => placeName(x, 'flight')).join(' → '), short: stops.map((x) => (Places.airport(x) || {}).code || cityOf(x).slice(0, 3)).join(' → '),
          destination: cityOf(plan[plan.length - 1].to), place: stops.map(cityOf).join(' → '), endDate: plan[plan.length - 1].date,
          operator: [...new Set(chosen.map((c) => c.operator))].join(' + '),
          legs: plan.map((l, i) => chosen[i]
            ? { dep: chosen[i].dep, arr: chosen[i].arr, from: chosen[i].from, to: chosen[i].to, operator: chosen[i].operator, line: chosen[i].line }
            : { date: l.date, from: l.from, to: l.to, pending: true }),
        });
      }
    } else if (kind === 'stay') {
      Object.assign(t, { images: r.images && r.images.length ? r.images : null, category: r.type, name: r.title, short: r.title.length > 22 ? r.title.slice(0, 20) + '…' : r.title, destination: r.location, place: r.location,
        checkIn: q.checkIn, checkOut: q.checkOut, room: r.room, rating: r.rating, reviews: r.reviews, availability: r.availability, scene: r.scene, passengers: q.guests || 1 });
    } else {
      Object.assign(t, { category: 'Tickets', name: r.title, short: r.title.length > 22 ? r.title.slice(0, 20) + '…' : r.title, destination: r.location, place: r.desc || r.location,
        desc: r.desc, dates: o.dates, times: o.times, officialUrl: r.officialUrl, price: r.price, availability: r.provider === 'wikipedia' ? 'Watching · check official site' : 'Watching' });
    }
    if (kind !== 'tickets') {
      const price = r.price != null ? r.price : o.current;
      if (r.mode === 'demo' && price) t.history = DEMO.history(Date.now() % 100000, 60, Math.round(price * 1.08), price, Math.max(1, price * 0.03));
      else t.history = price ? [{ d: day, p: price }] : [];
      t.priceSource = r.mode === 'demo' ? 'demo' : r.price != null ? 'provider' : price ? 'manual' : 'none';
      if (!t.target && price) t.target = Math.round(price * 0.9);
    }
    S.trackers.unshift(t);
    save();
    renderNav(route());
    return t;
  }

  function newTripFor(r, q) {
    const from = q.date || q.checkIn || isoDay(today());
    const trip = { id: 'trip-' + Date.now().toString(36), name: `${cityOf(q.to)} trip`, place: cityOf(q.to), from, to: q.ret || q.checkOut || addDays(from, 4), budget: 1500, travellers: q.adults || q.guests || 1, extras: [] };
    S.trips.push(trip);
    save();
    return trip.id;
  }

  function watchSagradaDate(iso) {
    const s = T('sagrada');
    if (!s) return;
    if (s.dates.includes(iso)) { s.dates = s.dates.filter((x) => x !== iso); toast(`Stopped watching ${fd(iso)}.`); }
    else {
      s.dates = [...s.dates, iso].sort();
      if (L.feed) { S.sagradaPrev = Object.assign({}, S.sagradaPrev, Sagrada.snapshot(L.feed, [iso], null)); }
      const st = L.feed ? Sagrada.dateStatus(L.feed, iso).status : '';
      toast(st === 'on_sale' ? `Watching ${fd(iso)}. It is on sale now: book on the official site.` : `Watching ${fd(iso)}. You will be alerted when it reopens.`);
    }
    if (L.feed) L.snap = Sagrada.snapshot(L.feed, s.dates, S.sagradaPrev);
    save();
  }

  /* ---------- tracker form ---------- */
  function trackerForm(t, preset) {
    const isNew = !t;
    const kind = t ? t.kind : (preset && preset.kind) || 'flight';
    const KINDS = [['flight', 'Flight'], ['train', 'Train'], ['bus', 'Bus'], ['stay', 'Stay'], ['tickets', 'Tickets']];
    const v = t || preset || {};
    const tripOpts = `<option value="">No trip</option>${S.trips.map((x) => `<option value="${esc(x.id)}" ${v.trip === x.id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}`;
    const kindSeg = isNew ? `<p class="muted" style="font-size:13px">For providers Tyler’s Travel can search, use <a class="link" href="#search" data-close>Search</a> and Track price instead. Manual trackers record the prices you log.</p>
      <div class="seg kind-seg" role="group" aria-label="Type">${KINDS.map(([k, l]) => `<button type="button" data-kind="${k}" aria-pressed="${kind === k}">${l}</button>`).join('')}</div>` : '';
    const fields = (k) => {
      const common = `<label class="field"><span>Name</span><input type="text" name="name" required value="${esc(v.name || '')}" placeholder="${k === 'flight' ? 'Minneapolis to Rome' : k === 'train' || k === 'bus' ? 'Prague to Vienna' : k === 'stay' ? 'Hostel or apartment name' : 'Attraction name'}"></label>`;
      const link = `<label class="field"><span>Listing link (optional)</span><input type="url" name="link" value="${esc(v.link || '')}" placeholder="https://"></label>`;
      if (TRANSPORT.includes(k)) return common + `<div class="grid-2"><label class="field"><span>Route</span><input type="text" name="place" required value="${esc(v.place || '')}" placeholder="${k === 'flight' ? 'MSP → FCO' : 'Praha hl.n. → Wien Hbf'}"></label>
        <label class="field"><span>Departure</span><input type="date" name="date" required value="${esc(v.date || '')}"></label>
        <label class="field"><span>Travellers</span><input type="number" name="passengers" min="1" max="9" value="${v.passengers || 1}"></label>
        ${k === 'flight' ? `<label class="field"><span>Cabin</span><select name="cabin">${['Economy', 'Premium economy', 'Business'].map((c) => `<option ${v.cabin === c ? 'selected' : ''}>${c}</option>`).join('')}</select></label>`
          : `<label class="field"><span>Operator</span><input type="text" name="operator" value="${esc(v.operator || '')}" placeholder="${k === 'bus' ? 'Bus company' : 'Rail company'}"></label>`}
        ${isNew ? '<label class="field"><span>Current fare ($)</span><input type="number" name="current" min="1" required placeholder="45"></label>' : ''}
        <label class="field"><span>Target fare ($)</span><input type="number" name="target" min="1" required value="${v.target || ''}"></label>
        <label class="field"><span>Maximum you would pay ($)</span><input type="number" name="maxPrice" min="1" value="${v.maxPrice || ''}" placeholder="Optional"></label></div>${link}`;
      if (k === 'stay') return common + `<div class="grid-2"><label class="field"><span>Area</span><input type="text" name="destination" required value="${esc(v.destination || '')}" placeholder="Trastevere, Rome"></label>
        <label class="field"><span>Room type</span><input type="text" name="room" value="${esc(v.room || '')}" placeholder="Private double room"></label>
        <label class="field"><span>Check-in</span><input type="date" name="checkIn" required value="${esc(v.checkIn || '')}"></label>
        <label class="field"><span>Check-out</span><input type="date" name="checkOut" required value="${esc(v.checkOut || '')}"></label>
        ${isNew ? '<label class="field"><span>Current nightly price ($)</span><input type="number" name="current" min="1" required placeholder="85"></label>' : ''}
        <label class="field"><span>Target nightly price ($)</span><input type="number" name="target" min="1" required value="${v.target || ''}"></label>
        <label class="field"><span>Maximum per night ($)</span><input type="number" name="maxPrice" min="1" value="${v.maxPrice || ''}" placeholder="Optional"></label></div>${link}`;
      return common + `<div class="grid-2"><label class="field"><span>Place</span><input type="text" name="destination" required value="${esc(v.destination || '')}"></label>
        <label class="field"><span>Visit date</span><input type="date" name="date" required value="${esc((v.dates && v.dates[0]) || '')}"></label>
        <label class="field"><span>Availability</span><select name="availability">${['Available', 'Limited', 'Sold out'].map((c) => `<option ${(v.availability || '').startsWith(c) ? 'selected' : ''}>${c}</option>`).join('')}</select></label></div>`;
    };
    const body = `${kindSeg}<form id="tform" class="stack-v" style="gap:12px" novalidate><div id="tfields">${fields(kind)}</div>
      <label class="field"><span>Trip</span><select name="trip">${tripOpts}</select></label>
      <p id="ferr" class="bad" style="font-size:13px" hidden></p>
      ${isNew ? '<p class="muted" style="font-size:12.5px">Your price is saved as the first observation. Use “Log a price” on the tracker whenever you check again; Tyler’s Travel alerts you when one reaches your target.</p>' : ''}</form>`;
    const foot = `<button class="btn" data-close>Cancel</button><button class="btn btn-primary" form="tform" type="submit">${isNew ? 'Create tracker' : 'Save changes'}</button>`;
    let curKind = kind;
    openSheet(isNew ? 'New tracker' : 'Edit tracker', body, foot, (scrim) => {
      $$('[data-kind]', scrim).forEach((b) => b.addEventListener('click', () => {
        curKind = b.dataset.kind;
        $$('[data-kind]', scrim).forEach((x) => x.setAttribute('aria-pressed', x === b));
        $('#tfields', scrim).innerHTML = fields(curKind);
      }));
      $('#tform', scrim).addEventListener('submit', (e) => {
        e.preventDefault();
        const f = Object.fromEntries(new FormData(e.target));
        const err = (m) => { const p = $('#ferr', scrim); p.textContent = m; p.hidden = false; };
        const missing = $$('[required]', e.target).find((i) => !i.value.trim());
        if (missing) { missing.focus(); return err('Please fill in ' + missing.closest('.field').querySelector('span').textContent.toLowerCase() + '.'); }
        if (curKind === 'stay' && f.checkOut <= f.checkIn) return err('Check-out must be after check-in.');
        const target = +f.target;
        if (f.maxPrice && +f.maxPrice < target) return err('The maximum should be at or above the target.');
        const data = { name: f.name.trim(), short: f.name.trim().length > 22 ? f.name.trim().slice(0, 20) + '…' : f.name.trim(), trip: f.trip || null };
        if (f.link !== undefined) data.link = /^https?:\/\//.test(f.link.trim()) ? f.link.trim() : null;
        if (f.maxPrice !== undefined) data.maxPrice = +f.maxPrice || null;
        if (TRANSPORT.includes(curKind)) Object.assign(data, { place: f.place.trim(), date: f.date, passengers: +f.passengers || 1, target, destination: f.place.split(/→|->|-/).pop().trim() || f.place }, curKind === 'flight' ? { cabin: f.cabin } : { operator: (f.operator || '').trim() || null });
        if (curKind === 'stay') Object.assign(data, { destination: f.destination.trim(), place: f.destination.trim(), room: f.room.trim() || 'Room', checkIn: f.checkIn, checkOut: f.checkOut, target });
        if (curKind === 'tickets') Object.assign(data, { destination: f.destination.trim(), place: f.destination.trim(), dates: [f.date], availability: f.availability });
        if (isNew) {
          const id = 'tw-' + Date.now().toString(36);
          const cur = +f.current || 0;
          const nt = Object.assign({ id, kind: curKind, category: { flight: 'Flight', train: 'Train', bus: 'Bus', stay: 'Stay', tickets: 'Tickets' }[curKind], demo: false, monitoring: true, notify: true, saved: false, created: isoDay(today()), availability: curKind === 'tickets' ? f.availability : 'Available' }, data);
          if (curKind !== 'tickets') { nt.history = [{ d: isoDay(today()), p: cur }]; nt.priceSource = 'manual'; }
          S.trackers.unshift(nt);
          save(); closeSheet(); location.hash = 'tracker-' + id; toast('Tracker created.');
        } else {
          Object.assign(t, data);
          if (t.id === 'sagrada') t.dates = T('sagrada').dates;
          save(); closeSheet(); render(true); toast('Changes saved.');
        }
      });
    });
  }

  function editWatch(t) {
    openSheet('Edit watched dates', `<form id="wform" class="stack-v" style="gap:12px" novalidate>
        <label class="field"><span>Visit dates</span><input type="text" name="dates" value="${esc((t.dates || []).join(', '))}"><small>YYYY-MM-DD, separated by commas.</small></label>
        <label class="field"><span>Admission times</span><input type="text" name="times" value="${esc((t.times || []).join(', '))}" placeholder="Any time"></label>
        <label class="field"><span>Trip</span><select name="trip"><option value="">No trip</option>${S.trips.map((x) => `<option value="${esc(x.id)}" ${t.trip === x.id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></label>
        <p id="werr" class="bad" style="font-size:13px" hidden></p></form>`,
      '<button class="btn" data-close>Cancel</button><button class="btn btn-primary" form="wform" type="submit">Save changes</button>', (scrim) => {
        $('#wform', scrim).addEventListener('submit', (e) => {
          e.preventDefault();
          const f = Object.fromEntries(new FormData(e.target));
          const dates = f.dates.split(/[,\s]+/).filter((x) => /^\d{4}-\d\d-\d\d$/.test(x));
          if (!dates.length) { const el = $('#werr', scrim); el.textContent = 'Enter at least one date.'; el.hidden = false; return; }
          Object.assign(t, { dates: dates.sort(), times: f.times.split(/[,\s]+/).filter((x) => /^\d{1,2}:\d\d$/.test(x)), trip: f.trip || null });
          save(); closeSheet(); render(true); toast('Changes saved.');
        });
      });
  }

  function confirmDelete(t) {
    openSheet('Delete tracker', `<p>Delete <b>${esc(t.name)}</b>? Its price history and alerts will be removed. You can undo right after.</p>`,
      `<button class="btn" data-close>Cancel</button><button class="btn btn-danger solid" data-action="confirm-delete" data-id="${esc(t.id)}">Delete tracker</button>`);
  }

  /* ---------- events ---------- */
  document.addEventListener('click', async (e) => {
    const a = e.target.closest('[data-action]');
    const nav = e.target.closest('[data-href]');
    if (!a && nav && !e.target.closest('.switch, a, button, input, select')) { location.hash = nav.dataset.href.slice(1); return; }
    if (!a) return;
    const d = a.dataset;
    if (d.action.startsWith('s-') && SearchUI.onClick(e, a)) { e.preventDefault(); return; }
    const t = d.id ? T(d.id) : null;
    switch (d.action) {
      case 'go-search': e.preventDefault(); S.ui.search = S.ui.search || {}; S.ui.search.cat = d.cat; save(); location.hash = 'search'; break;
      case 'check-tracker': checkTracker(t, true); break;
      case 'hero-photo': t.image = t.images[+d.i]; save(); render(true); break;
      case 'log-price': logPrice(t); break;
      case 'trip-add': {
        const from = addDays(isoDay(today()), 30);
        S.trips.push({ id: 'trip-' + Date.now().toString(36), name: 'New trip', place: '', from, to: addDays(from, 5), budget: 1500, travellers: 1, extras: [] });
        save(); location.hash = 'budget'; toast('Trip added. Rename it and set dates on the Budget page.');
        break;
      }
      case 'new-tracker': trackerForm(null); break;
      case 'edit':
        if (t.src && t.kind === 'tickets' && t.id !== 'sagrada') { editWatch(t); break; }
        if (t.id === 'sagrada') { const p = $('#sagrada-panel'); if (p) p.scrollIntoView({ behavior: 'smooth' }); toast('Pick dates in the availability calendar to watch or stop watching them.'); }
        else trackerForm(t);
        break;
      case 'delete': confirmDelete(t); break;
      case 'confirm-delete': {
        const i = S.trackers.indexOf(t);
        const removedN = S.notifications.filter((n) => n.tracker === t.id);
        S.trackers.splice(i, 1);
        S.notifications = S.notifications.filter((n) => n.tracker !== t.id);
        save(); closeSheet();
        location.hash = 'trackers';
        toast(`Deleted ${t.name}.`, 'Undo', () => { S.trackers.splice(i, 0, t); S.notifications.push(...removedN); S.notifications.sort((x, y) => y.at.localeCompare(x.at)); save(); location.hash = 'tracker-' + t.id; });
        break;
      }
      case 'save': t.saved = !t.saved; save(); render(true); toast(t.saved ? 'Saved.' : 'Removed from saved.'); break;
      case 'chart-pick': S.ui.chartId = d.id; save(); render(true); break;
      case 'range': S.ui.range = +d.range; save(); render(true); break;
      case 'table-filter': S.ui.tableFilter = d.f; save(); render(true); break;
      case 'cat': S.ui.cat = d.cat; save(); render(true); break;
      case 'reset-filters': S.ui.cat = 'all'; S.ui.savedOnly = false; query = ''; $('#search').value = ''; save(); render(true); break;
      case 'clear-search': query = ''; $('#search').value = ''; render(true); break;
      case 'alert-filter': S.ui.alertFilter = d.f; save(); render(true); break;
      case 'read-all': S.notifications.forEach((n) => (n.read = true)); save(); render(true); break;
      case 'alert-del': {
        e.stopPropagation();
        const i = S.notifications.findIndex((n) => n.id === d.id);
        const [n] = S.notifications.splice(i, 1);
        save(); render(true);
        toast('Notification deleted.', 'Undo', () => { S.notifications.splice(i, 0, n); save(); render(true); });
        break;
      }
      case 'open-alert': {
        const n = S.notifications.find((x) => x.id === d.id);
        n.read = true; save();
        if (n.tracker && T(n.tracker)) location.hash = 'tracker-' + n.tracker; else render(true);
        break;
      }
      case 'check-now': checkSagrada(true); break;
      case 'watch-date': watchSagradaDate(d.date); render(true); break;
      case 'restore-sagrada': S.trackers.push(clone(DEMO.trackers.find((x) => x.id === 'sagrada'))); save(); checkSagrada(true); break;
      case 'simulate': simulate(t); break;
      case 'flex-pick': {
        const src = t;
        const preset = { kind: src.kind, trip: src.trip, target: src.target };
        if (src.kind === 'flight') Object.assign(preset, { name: src.name + ' · ' + fd(d.date), place: src.place, date: d.date, passengers: src.passengers, cabin: src.cabin });
        else { const n = nightsOf(src); const out = noon(d.date); out.setDate(out.getDate() + n); Object.assign(preset, { name: src.name, destination: src.destination, room: src.room, checkIn: d.date, checkOut: isoDay(out) }); }
        trackerForm(null, preset);
        const cur = $('#tform [name=current]'); if (cur) cur.value = d.p;
        break;
      }
      case 'gen-topic': {
        const r = crypto.getRandomValues(new Uint8Array(12));
        $('#ntfy-topic').value = 'tw-' + [...r].map((b) => 'abcdefghijkmnpqrstuvwxyz23456789'[b % 32]).join('');
        break;
      }
      case 'rep-token': {
        const v = $('#rep-token').value.trim();
        if (!v) { toast('Paste the REPORT_ADMIN_TOKEN value first.'); break; }
        localStorage.setItem(REP_TOKEN, v); render(true); toast('Admin token saved in this browser.');
        break;
      }
      case 'rep-token-clear': localStorage.removeItem(REP_TOKEN); render(true); break;
      case 'rep-save': {
        const config = { enabled: $('#rep-enabled').checked };
        for (const k of ['day', 'intlPerMonth', 'nights', 'serpBudget', 'hotelMaxAgeDays', 'promising']) config[k] = +$('#rep-' + k).value;
        for (const k of ['startMonth', 'koreaOnlyThrough', 'minneapolisFrom']) config[k] = $('#rep-' + k).value;
        try { await repPost({ action: 'config', config }); toast('Report settings saved.'); await loadReport(); } catch (e) { toast(e.message); }
        break;
      }
      case 'rep-run': {
        const preview = !!d.preview;
        if (!preview) {
          openSheet('Run the report now', `<p>This researches every destination for ${esc(monthLabel(new Date().toISOString().slice(0, 7)))} and emails the result. It can use up to ${rep.config.serpBudget} SerpApi searches (usually fewer: cached hostel prices are reused).</p><p class="muted">The scheduled report still runs on its day unless this month already has one.</p>`,
            '<button class="btn" data-close>Cancel</button><button class="btn btn-primary" data-action="rep-run-go">Run and email</button>');
          break;
        }
        try { await repPost({ action: 'run', preview: true }); toast('Preview started. It uses saved prices and free sources only.'); await loadReport(); repPump(); } catch (e) { toast(e.message); }
        break;
      }
      case 'rep-run-go':
        closeSheet();
        try { await repPost({ action: 'run', send: true }); toast('Report started.'); await loadReport(); repPump(); } catch (e) { toast(e.message); }
        break;
      case 'photo': {
        const p = TRAVELS[+d.i];
        if (p) openSheet(p.place, `<img class="photo-full" src="img/travels/${p.file}.webp" alt="${esc(p.alt)}">`);
        break;
      }
      case 'rep-continue': repPump(); break;
      case 'rep-cancel':
        try { await repPost({ action: 'cancel' }); toast('Report cancelled.'); await loadReport(); } catch (e) { toast(e.message); }
        break;
      case 'save-ntfy': {
        const topic = $('#ntfy-topic').value.trim();
        if (topic && !/^[-_A-Za-z0-9]{1,64}$/.test(topic)) { toast('Topic names can use letters, numbers, - and _ (up to 64).'); break; }
        S.prefs.ntfyTopic = topic; S.prefs.ntfyServer = $('#ntfy-server').value.trim() || 'https://ntfy.sh';
        save(); render(true); toast(topic ? 'ntfy saved. Send a test to check your phone.' : 'ntfy turned off.');
        break;
      }
      case 'test-push': {
        a.disabled = true;
        const ok = await ntfy('Tyler’s Travel test', 'Push notifications are working. You will get price drops and ticket openings here.', { priority: 3, tags: ['white_check_mark'] });
        a.disabled = false;
        toast(ok ? 'Test sent. Check the ntfy app on your phone.' : 'Could not reach ntfy. Check the topic and server.');
        break;
      }
      case 'enable-browser': {
        const p = await Notification.requestPermission();
        S.prefs.browserPush = p === 'granted'; save(); render(true);
        toast(p === 'granted' ? 'Browser notifications on.' : 'Browser notifications were not allowed.');
        break;
      }
      case 'extra-add': { const tr = S.trips.find((x) => x.id === d.trip); tr.extras.push({ label: 'New cost', amount: 0 }); save(); render(true); break; }
      case 'extra-del': { const tr = S.trips.find((x) => x.id === d.trip); tr.extras.splice(+d.i, 1); save(); render(true); break; }
      case 'reset':
        openSheet('Reset demo data', '<p>This restores the sample trackers, trips and notifications and removes trackers you created. Your ntfy settings stay.</p>',
          '<button class="btn" data-close>Cancel</button><button class="btn btn-danger solid" data-action="confirm-reset">Reset</button>');
        break;
      case 'confirm-reset': { const keep = S.prefs; S = defaults(); S.prefs = keep; save(); closeSheet(); L.snap = null; checkSagrada(true); render(); toast('Demo data restored.'); break; }
      case 'more':
        openSheet('More', `<nav class="list card">${NAV.filter(([id]) => !TABS.some(([x]) => x === id)).map(([id, label, ic]) =>
          `<a class="list-item" href="#${id}" data-close><div class="ic-wrap">${icon(ic)}</div><div class="body"><b>${label}</b></div></a>`).join('')}</nav>`);
        break;
    }
  });

  document.addEventListener('submit', (e) => { SearchUI.onSubmit(e); });
  document.addEventListener('input', (e) => { SearchUI.onInput(e.target); });

  document.addEventListener('change', (e) => {
    const el = e.target;
    if (route() === 'search' && SearchUI.onChange(el)) return;
    if (el.dataset.toggle) {
      const t = T(el.dataset.id);
      t[el.dataset.toggle] = el.checked;
      save();
      const f = el.dataset.toggle;
      toast(f === 'monitoring' ? (el.checked ? `Monitoring ${t.short || t.name}.` : `Monitoring paused for ${t.short || t.name}. Notifications setting unchanged.`)
        : (el.checked ? `Notifications on for ${t.short || t.name}.` : `Notifications off for ${t.short || t.name}. Monitoring continues.`));
      if (t.id === 'sagrada' && f === 'monitoring' && el.checked) checkSagrada(true);
      render(true);
    } else if (el.dataset.show) {
      S.ui.show[el.dataset.show] = el.checked; save(); render(true);
    } else if (el.dataset.ui) {
      S.ui[el.dataset.ui] = el.type === 'checkbox' ? el.checked : el.value; save(); render(true);
    } else if (el.dataset.pref) {
      const path = el.dataset.pref.split('.');
      let o = S.prefs;
      while (path.length > 1) o = o[path.shift()];
      o[path[0]] = el.type === 'checkbox' ? el.checked : ['checkEvery', 'providerEvery'].includes(el.dataset.pref) ? +el.value : el.value;
      save();
      if (el.dataset.pref === 'checkEvery') schedule();
      render(true);
    } else if (el.dataset.tripf) {
      const tr = S.trips.find((x) => x.id === el.dataset.tripf);
      const k = el.dataset.k;
      tr[k] = k === 'travellers' ? Math.max(1, +el.value || 1) : el.value;
      if (k === 'from' && tr.to < tr.from) tr.to = tr.from;
      save(); render(true);
    } else if (el.dataset.budget) {
      S.trips.find((x) => x.id === el.dataset.budget).budget = Math.max(0, +el.value || 0); save(); render(true);
    } else if (el.dataset.extra) {
      const tr = S.trips.find((x) => x.id === el.dataset.extra);
      tr.extras[+el.dataset.i][el.dataset.k] = el.dataset.k === 'amount' ? Math.max(0, +el.value || 0) : el.value;
      save(); render(true);
    }
  });

  $('#search').addEventListener('input', (e) => {
    query = e.target.value;
    if (route() !== 'trackers') location.hash = 'trackers';
    else { render(true); $('#search').focus(); }
  });

  /* ---------- helpers for search.js ---------- */
  window.TW = {
    get S() { return S; }, get L() { return L; }, save, render, route, esc, money, icon, fd, fdw, rel, isoDay, today, addDays, plural, toast, openSheet, closeSheet, T, STATUS,
    createFromResult, newTripFor, watchSagradaDate,
  };

  /* ---------- start ---------- */
  // One time: flights and stays tracked before monitoring became opt-in stop re-checking SerpApi until turned back on.
  if (!S.prefs.serpOptIn) {
    S.trackers.forEach((t) => { if (!t.demo && t.src && /^serpapi-/.test(t.src.provider)) t.monitoring = false; });
    S.prefs.serpOptIn = true;
    save();
  }
  render();
  checkSagrada(false);
  schedule();
  Providers.status().then((st) => { provStatus = st; if (route() === 'preferences') render(true); });
  loadReport();
  setTimeout(providerSweep, 4000);
  setInterval(providerSweep, 15 * 60 * 1000);
}
