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
        types: { drop: true, target: true, availability: true, prediction: true, system: true },
        quiet: { on: false, from: '22:00', to: '07:00' }, urgentBypass: true,
        checkEvery: 5, showDemo: true,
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
        merged.trackers.forEach((t) => { if (t.history) t.history = rebase(t.history); });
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
  const priced = (t) => t.kind !== 'tickets' && t.history && t.history.length > 1;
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
    let deal;
    if (t.target && cur <= t.target) deal = { label: 'Below target', tone: 'good' };
    else if (cur <= low * 1.03) deal = { label: 'Near 90-day low', tone: 'good' };
    else if (cur < avg) deal = { label: 'Below average', tone: 'neutral' };
    else if (cur > avg * 1.08) deal = { label: 'Expensive', tone: 'bad' };
    else deal = { label: 'Above average', tone: 'warn' };
    return { cur, low, lowAt, high, avg, lastChange, qty, total: cur * qty, trend14, deal,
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
    return { text: a, tone: /sold out/i.test(a) ? 'bad' : /limited|few|left/i.test(a) ? 'warn' : 'good' };
  }

  function predict(t) {
    const m = metrics(t);
    if (!m) return null;
    const days = daysUntil(t.date || t.checkIn);
    if (t.target && m.cur <= t.target)
      return { rec: 'Book now', tone: 'good', conf: 0.8, why: `${money(m.cur)} is ${money(t.target - m.cur)} under your target${m.cur <= m.low * 1.02 ? ' and the lowest price in 90 days' : ''}. Prices this low rarely last.` };
    if (days <= 21)
      return { rec: 'Book soon', tone: 'warn', conf: 0.7, why: `${plural(days, 'day')} to go. Prices like this usually rise in the last three weeks, and it is ${money(m.cur - m.low)} above its 90-day low.` };
    if (m.trend14 < 0)
      return { rec: 'Wait', tone: 'neutral', conf: 0.55, why: `Down ${money(-m.trend14)} over the last 14 days with ${days} days to go. Waiting a week or two may pay off.` };
    return { rec: 'Keep watching', tone: 'neutral', conf: 0.5, why: `Up ${money(Math.max(0, m.trend14))} in 14 days with ${days} days to go. No strong signal yet.` };
  }

  /* ---------- small renderers ---------- */
  const srcPill = (t) => (t.demo ? '<span class="pill demo" title="Sample data, not a real monitored price">Demo</span>'
    : `<span class="pill live ${L.source === 'live' ? 'pulse' : ''}"><i></i>${L.source === 'snapshot' ? 'Snapshot' : 'Live'}</span>`);
  const tonePill = (label, tone) => `<span class="pill ${tone === 'neutral' ? 'neutral' : tone}">${esc(label)}</span>`;
  const thumb = (t) => `<span class="thumb">${Scenes.forTracker(t)}</span>`;
  const sw = (id, field, on, label) => `<label class="switch" title="${field === 'monitoring' ? 'Monitoring' : 'Notifications'}"><input type="checkbox" data-toggle="${field}" data-id="${esc(id)}" ${on ? 'checked' : ''} aria-label="${esc(label)}"><span class="track"></span></label>`;
  const changeText = (m) => {
    if (!m || !m.lastChange) return '<span class="muted">No change</span>';
    const d = m.lastChange.delta;
    const when = m.lastChange.days === 0 ? 'today' : m.lastChange.days === 1 ? 'yesterday' : m.lastChange.days + 'd ago';
    return `<span class="${d < 0 ? 'good' : 'bad'} nowrap">${d < 0 ? '−' : '+'}${money(Math.abs(d))}</span> <span class="muted nowrap">${when}</span>`;
  };
  const priceUnit = (t) => (t.kind === 'stay' ? ' <span class="muted">/ night</span>' : '');
  const whenText = (t) => {
    if (t.kind === 'stay') return `${fd(t.checkIn)} – ${fd(t.checkOut)} · ${plural(nightsOf(t), 'night')}`;
    if (t.kind === 'flight') return `${fdw(t.date)} · ${plural(t.passengers || 1, 'traveller')}`;
    return (t.dates || []).map((d) => fd(d)).join(', ');
  };

  /* ---------- nav ---------- */
  const NAV = [
    ['dashboard', 'Dashboard', 'home'], ['trackers', 'My Trackers', 'radar'], ['deals', 'Deals', 'tag'],
    ['tickets', 'Ticket Availability', 'ticket'], ['trips', 'My Trips', 'map'], ['budget', 'Budget', 'wallet'],
    ['alerts', 'Notifications', 'bell'], ['preferences', 'Settings', 'gear'],
  ];
  const TABS = [['dashboard', 'Home', 'home'], ['trackers', 'Trackers', 'radar'], ['tickets', 'Tickets', 'ticket'], ['alerts', 'Alerts', 'bell']];
  const unread = () => S.notifications.filter((n) => !n.read).length;
  const dealCount = () => shown().filter((t) => { const m = metrics(t); return m && t.target && m.cur <= t.target; }).length;

  function renderNav(route) {
    const section = route.startsWith('tracker-') ? 'trackers' : route;
    const counts = { trackers: shown().length, deals: dealCount(), alerts: unread() };
    $('#side-nav').innerHTML = NAV.map(([id, label, ic], i) =>
      (i === 6 ? '<div class="side-sep"></div>' : '') +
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
    return `${noticeBar()}${quick}${stats}${analytics}${trackersTable(list)}`;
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
            <div class="row" style="margin-top:6px"><b>${p.rec}</b><span class="muted" style="font-size:12.5px">estimate</span></div>
          </div>
          <dl class="kv">
            <dt>Target</dt><dd class="good">${money(t.target)}</dd>
            <dt>Lowest (90 days)</dt><dd>${money(m.low)} <span class="muted">${fd(m.lowAt)}</span></dd>
            <dt>Average</dt><dd>${money(m.avg)}</dd>
            <dt>Highest</dt><dd>${money(m.high)}</dd>
            <dt>Last 14 days</dt><dd class="${m.trend14 < 0 ? 'good' : m.trend14 > 0 ? 'bad' : ''}">${m.trend14 < 0 ? '−' : m.trend14 > 0 ? '+' : ''}${money(Math.abs(m.trend14))}</dd>
            <dt>Total (${t.kind === 'stay' ? plural(m.qty, 'night') : plural(m.qty, 'traveller')})</dt><dd>${money(m.total)}</dd>
          </dl>
        </div>
      </section>`;
  }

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
      (u.cat === 'all' || (u.cat === 'flight' ? t.kind === 'flight' : u.cat === 'stay' ? t.kind === 'stay' : t.kind === 'tickets')) &&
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
        <div class="chips" role="group" aria-label="Category">${[['all', 'All'], ['flight', 'Flights'], ['stay', 'Stays'], ['tickets', 'Tickets']].map(([k, l]) =>
          `<button class="chip" data-action="cat" data-cat="${k}" aria-pressed="${u.cat === k}">${l}</button>`).join('')}</div>
        <label class="switch">${'<input type="checkbox" data-ui="savedOnly" ' + (u.savedOnly ? 'checked' : '') + '>'}<span class="track"></span><span class="lbl">Saved only</span></label>
        <select data-ui="sort" style="width:auto" aria-label="Sort">${[['recent', 'Recently added'], ['drop', 'Biggest drop vs. average'], ['price', 'Total price, low to high'], ['target', 'Closest to target']].map(([k, l]) =>
          `<option value="${k}" ${u.sort === k ? 'selected' : ''}>${l}</option>`).join('')}</select>
        ${q ? `<span class="muted">Matching “${esc(query)}”</span><button class="btn btn-sm" data-action="clear-search">Clear</button>` : ''}
      </div>
      ${list.length ? `<div class="cards">${list.map(trackerCard).join('')}</div><p class="cover-note">Cover images are illustrations.</p>`
        : `<div class="card empty">No trackers match. <button class="btn btn-sm" data-action="reset-filters">Clear filters</button></div>`}`;
  }

  function trackerCard(t) {
    const m = metrics(t), a = availability(t);
    const rating = t.rating ? `<span class="muted nowrap" style="margin-left:auto">★ ${t.rating} (${t.reviews.toLocaleString()})</span>` : '';
    let price;
    if (m && t.kind === 'stay') price = `<b>${money(m.cur)}</b><span class="muted">night</span><span class="muted">·</span><span>${money(m.total)} total</span>`;
    else if (m) price = `<b>${money(m.cur)}</b><span class="muted">${t.passengers > 1 ? `per traveller · ${money(m.total)} total` : 'per traveller'}</span>`;
    else price = `<b class="${a.tone === 'good' ? 'good' : ''}">${esc(a.text)}</b>`;
    return `<article class="tcard" data-href="#tracker-${esc(t.id)}">
      <div class="cover">${Scenes.forTracker(t)}
        <div class="tl">${srcPill(t)}${m && m.cur <= t.target ? '<span class="pill good">Below target</span>' : ''}</div>
        <button class="save-btn" data-action="save" data-id="${esc(t.id)}" aria-pressed="${!!t.saved}" aria-label="${t.saved ? 'Remove from saved' : 'Save'}">${icon('heart')}</button>
        ${!t.monitoring ? `<span class="pill neutral paused-tag">${icon('pause')}Monitoring paused</span>` : !t.notify ? `<span class="pill neutral paused-tag">${icon('bellOff')}Alerts off</span>` : ''}
      </div>
      <div class="t-title"><b>${esc(t.name)}</b>${rating}</div>
      <div class="t-meta">${esc(t.destination)}<br>${esc(whenText(t))}${t.room ? ' · ' + esc(t.room) : ''}</div>
      <div class="t-price">${price}</div>
      <div class="row">${m ? tonePill(m.deal.label, m.deal.tone) + `<span class="muted" style="font-size:12.5px">Target ${money(t.target)}</span>` : tonePill(a.tone === 'good' ? 'Available' : a.tone === 'bad' ? 'Watching' : 'Limited', a.tone)}</div>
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
      <span class="muted">${t.monitoring ? `Checks every ${plural(S.prefs.checkEvery, 'minute')} while TravelWatch is open` : 'Monitoring paused: no new checks'}</span>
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
      <p class="attrib">Availability data: Sagrada Watcher (<a class="link" href="https://www.sagradawatcher.com/availability" target="_blank" rel="noopener">sagradawatcher.com</a>), CC BY 4.0, an independent tool not affiliated with the Sagrada Família. The feed can lag the official shop by a few minutes. TravelWatch never books or pays; you buy tickets yourself on the official site. For alerts while this page is closed, run the Cloudflare worker from your <a class="link" href="https://github.com/tylerduzcode/Sagrada-Famalia-Tracker" target="_blank" rel="noopener">Sagrada-Famalia-Tracker</a> with the same ntfy topic.</p>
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
    const header = `<a class="back" href="#trackers">${icon('back')}My trackers</a>
      <div class="detail-h"><div><div class="row">${srcPill(t)}<span class="muted">${esc(t.category)}${trip ? ' · ' + esc(trip.name) : ''}</span></div>
        <h2 style="margin-top:6px">${esc(t.name)}</h2><p class="sub">${esc(t.place || t.destination)}</p></div>
        <div class="actions">${t.demo && priced(t) ? `<button class="btn" data-action="simulate" data-id="${esc(t.id)}" ${t.monitoring ? '' : 'disabled title="Monitoring is paused"'}>${icon('refresh')}Simulate price check</button>` : ''}
        <button class="btn" data-action="edit" data-id="${esc(t.id)}">${icon('edit')}Edit</button>
        <button class="btn btn-danger" data-action="delete" data-id="${esc(t.id)}">${icon('trash')}Delete</button></div></div>
      <section class="card controls" aria-label="Tracker controls">
        <div class="control">${sw(t.id, 'monitoring', t.monitoring, 'Monitoring')}<div class="txt"><b>Monitoring ${t.monitoring ? 'on' : 'paused'}</b>
          <span>${t.monitoring ? 'Prices and availability are checked and recorded.' : 'No new checks. History is kept, and nothing new is recorded.'}</span></div></div>
        <div class="control">${sw(t.id, 'notify', t.notify, 'Notifications')}<div class="txt"><b>Notifications ${t.notify ? 'on' : 'off'}</b>
          <span>${t.notify ? 'Push alerts through ntfy and this browser.' : t.monitoring ? 'Still monitoring. Changes are logged in Notifications without a push.' : 'No push alerts.'}</span></div></div>
      </section>`;

    if (t.id === 'sagrada') {
      const sg = sagradaInfo();
      return header + `<div class="hero"><div class="photo">${Scenes.forTracker(t)}<span class="pill neutral">Illustration</span></div>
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

    if (!m) {
      return header + `<div class="hero"><div class="photo">${Scenes.forTracker(t)}<span class="pill neutral">Illustration</span></div>
        <div class="card facts"><div class="fact"><span>Destination</span><b>${esc(t.destination)}</b></div><div class="fact"><span>Dates</span><b>${esc(whenText(t))}</b></div>
        <div class="fact"><span>Availability</span><b>${esc(a.text)}</b></div><div class="fact"><span>Entry</span><b>${esc(t.place)}</b></div></div></div>`;
    }

    const p = predict(t);
    const facts = t.kind === 'stay' ? [
      ['Destination', esc(t.destination)], ['Check-in → check-out', `${fd(t.checkIn)} → ${fd(t.checkOut)} <span class="muted">(${plural(nightsOf(t), 'night')})</span>`],
      ['Room type', esc(t.room)], ['Current nightly price', `<b class="xl ${m.cur <= t.target ? 'good' : ''}">${money(m.cur)}</b>`],
      ['Total accommodation cost', money(m.total)], ['Target price', `<span class="good">${money(t.target)}</span> / night`],
      ['Lowest recorded', `${money(m.low)} <span class="muted">${fd(m.lowAt)}</span>`], ['Deal status', tonePill(m.deal.label, m.deal.tone)],
      ['Availability', `<span class="${a.tone === 'warn' ? 'warn' : a.tone === 'bad' ? 'bad' : 'good'}">${esc(a.text)}</span>`], ['Guest rating', t.rating ? `★ ${t.rating} <span class="muted">(${t.reviews.toLocaleString()})</span>` : '—'],
    ] : [
      ['Route', esc(t.place)], ['Departure', fdw(t.date)],
      ['Cabin', `${esc(t.cabin || 'Economy')} · ${plural(t.passengers || 1, 'traveller')}`], ['Current fare', `<b class="xl ${m.cur <= t.target ? 'good' : ''}">${money(m.cur)}</b>`],
      ['Total for all travellers', money(m.total)], ['Target price', `<span class="good">${money(t.target)}</span>`],
      ['Lowest recorded', `${money(m.low)} <span class="muted">${fd(m.lowAt)}</span>`], ['Deal status', tonePill(m.deal.label, m.deal.tone)],
      ['Availability', esc(a.text)], ['Days to departure', String(daysUntil(t.date))],
    ];
    return header + `
      <div class="hero"><div class="photo">${Scenes.forTracker(t)}<span class="pill neutral">Illustration</span></div>
        <div class="card facts">${facts.map(([k, v]) => `<div class="fact"><span>${k}</span><b>${v}</b></div>`).join('')}</div></div>
      <section class="card"><div class="card-h"><h2>Price history</h2><span class="sub">${t.kind === 'stay' ? 'Nightly price' : 'Fare per traveller'} · ${m.cur <= t.target ? `<span class="good">${money(t.target - m.cur)} under your target</span>` : `${money(m.cur - t.target)} over your target`}</span></div>
        ${chartTools()}<div class="fig" data-chart="${esc(t.id)}"></div></section>
      <div class="two-col">
        <section class="card"><div class="card-h"><h2>Flexible dates</h2><span class="sub">Estimated ${t.kind === 'stay' ? 'nightly price by check-in date' : 'fare by departure date'}</span><span class="pill demo">Demo</span></div>
          <div class="card-b">${flexCalendar(t, m)}<p class="muted" style="font-size:12.5px;margin-top:10px">Pick a date to start a tracker for it.</p></div></section>
        <section class="card"><div class="card-h"><h2>Buy or wait</h2><span class="sub">Estimate, not a guarantee</span></div>
          <div class="card-b predict"><div class="row"><span class="rec">${p.rec}</span>${tonePill(m.deal.label, m.deal.tone)}</div><p class="why">${esc(p.why)}</p>
            <div class="row"><span class="muted" style="font-size:12.5px">Confidence</span><div class="meter ${p.tone === 'neutral' ? '' : p.tone}" style="flex:1;max-width:220px"><i style="width:${p.conf * 100}%"></i></div></div>
            <p class="fine">Based on this tracker's 90-day history and days left before travel.</p></div>
          <div class="card-h" style="border-top:1px solid var(--line)"><h3>Recent price changes</h3></div>${changeLog(t)}</section>
      </div>`;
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
    const sum = (kind, key) => items.filter((t) => t.kind === kind && priced(t)).reduce((a, t) => a + (key === 'target' ? t.target * metrics(t).qty : metrics(t).total), 0);
    const extras = (trip.extras || []).reduce((a, e) => a + (+e.amount || 0), 0);
    const flights = sum('flight'), stays = sum('stay');
    const atTarget = sum('flight', 'target') + sum('stay', 'target') + extras;
    return { items, flights, stays, extras, total: flights + stays + extras, atTarget };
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
        else if (t.kind === 'flight') segs = `<a class="gantt-bar ${tone}" href="#tracker-${esc(t.id)}" style="left:calc(${pos(t.date)}% - ${pos(t.date) > 90 ? 64 : 0}px);width:64px">${m ? money(m.cur) : ''}</a>`;
        else segs = (t.dates || []).map((d) => { const s = t.id === 'sagrada' && L.snap && L.snap[d] ? L.snap[d].status : ''; return `<a class="gantt-bar ${s === 'on_sale' ? 'good' : s === 'sold_out' ? 'bad' : ''}" href="#tracker-${esc(t.id)}" title="${fd(d)}: ${(STATUS[s] || ['Watching'])[0]}" style="left:${pos(d)}%;width:${100 / span}%"></a>`; }).join('');
        return `<div class="gantt-row"><span class="nowrap" style="overflow:hidden;text-overflow:ellipsis">${esc(t.short || t.name)}</span><div class="gantt-track">${segs}</div></div>`;
      }).join('');
      const dleft = daysUntil(trip.from);
      return `<section class="card"><div class="card-h"><div><h2>${esc(trip.name)}</h2><span class="sub">${esc(trip.place)} · ${fd(trip.from)} – ${fd(trip.to, { month: 'short', day: 'numeric', year: 'numeric' })} · ${plural(trip.travellers, 'traveller')}</span></div>
        <span class="pill neutral spacer">${dleft > 0 ? `In ${plural(dleft, 'day')}` : dleft === 0 ? 'Today' : 'Past'}</span></div>
        <div class="trip-days"><div class="gantt"><div class="gantt-scale"><span></span><div><span>${fd(trip.from)}</span><span>${fd(trip.to)}</span></div></div>${bars || '<div class="muted">No trackers on this trip yet.</div>'}</div></div>
        <div class="feed-bar"><span>Estimated cost <b>${money(c.total)}</b> of ${money(trip.budget)} budget</span><span class="muted">${c.items.length} trackers</span><a class="link spacer" href="#budget">Budget details</a></div></section>`;
    }).join('')}<p class="muted" style="font-size:12.5px">Green bars are under target or on sale; red ticket dates are sold out. Prices other than Sagrada Família availability are demo data.</p></div>`;
  }

  function viewBudget() {
    return `<div class="stack-v">${S.trips.map((trip) => {
      const c = tripCost(trip);
      const max = Math.max(trip.budget, c.total) || 1;
      const left = trip.budget - c.total;
      const seg = (v, cls) => (v > 0 ? `<i class="${cls}" style="width:${(v / max) * 100}%"></i>` : '');
      return `<section class="card"><div class="card-h"><div><h2>${esc(trip.name)}</h2><span class="sub">${fd(trip.from)} – ${fd(trip.to)}</span></div>
          <label class="field spacer" style="grid-template-columns:auto 120px;align-items:center;gap:8px"><span>Budget</span><input type="number" min="0" step="50" value="${trip.budget}" data-budget="${esc(trip.id)}" aria-label="Budget for ${esc(trip.name)}"></label></div>
        <div class="card-b stack-v" style="gap:14px">
          <div class="row"><span style="font-size:24px;font-weight:650;letter-spacing:-.02em">${money(c.total)}</span><span class="muted">estimated</span>
            <span class="spacer ${left >= 0 ? 'good' : 'bad'}" style="font-weight:600">${left >= 0 ? money(left) + ' left' : money(-left) + ' over budget'}</span></div>
          <div class="budget-bar" role="img" aria-label="Spending breakdown">${seg(c.flights, 'b-flight')}${seg(c.stays, 'b-stay')}${seg(c.extras, 'b-extra')}</div>
          <div class="budget-lines">
            <div class="bl"><i class="sw b-flight"></i><span>Flights <span class="pill demo">Demo</span></span><span class="muted">current prices</span><b class="num">${money(c.flights)}</b></div>
            <div class="bl"><i class="sw b-stay"></i><span>Stays <span class="pill demo">Demo</span></span><span class="muted">current prices</span><b class="num">${money(c.stays)}</b></div>
            <div class="bl"><i class="sw b-extra"></i><span>Other costs</span><span class="muted">your estimates</span><b class="num">${money(c.extras)}</b></div>
          </div>
          <p class="muted" style="font-size:13px">If every tracker reaches its target: <b class="good">${money(c.atTarget)}</b> (${money(c.total - c.atTarget)} less).</p>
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
    const list = S.notifications.filter((n) => f === 'all' || (f === 'unread' ? !n.read : f === 'price' ? ['drop', 'target', 'prediction'].includes(n.type) : n.type === 'availability'));
    const ic = { drop: ['down', 'good'], target: ['check', 'good'], availability: ['ticket', 'warn'], prediction: ['up', ''], system: ['info', ''] };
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
      <section class="pref-section"><div><h2>Browser alerts</h2><p>Desktop notifications while TravelWatch is open in this browser.</p></div>
        <div class="card pref-rows">${row('Show browser notifications', perm === 'denied' ? 'Blocked. Allow notifications for this site in your browser settings.' : perm === 'unsupported' ? 'This browser does not support notifications.' : 'Uses your browser’s permission prompt.',
          perm === 'granted' ? tog('browserPush', P.browserPush, 'Browser notifications') : `<button class="btn btn-sm" data-action="enable-browser" ${perm === 'denied' || perm === 'unsupported' ? 'disabled' : ''}>Enable</button>`)}</div></section>
      <section class="pref-section"><div><h2>What to send</h2><p>Turning a type off keeps it in your notification list but sends no push.</p></div>
        <div class="card pref-rows">
          ${row('Price drops', 'Any drop on a monitored tracker', tog('types.drop', P.types.drop, 'Price drops'))}
          ${row('Target reached', 'A price falls to or below your target', tog('types.target', P.types.target, 'Target reached'))}
          ${row('Availability and ticket openings', 'Sagrada Família reopenings, low availability', tog('types.availability', P.types.availability, 'Availability'))}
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
      <section class="pref-section"><div><h2>Checking</h2><p>TravelWatch checks the ticket feed while it is open. For alerts when it is closed, deploy the Cloudflare worker from your Sagrada-Famalia-Tracker repo with the same ntfy topic.</p></div>
        <div class="card pref-rows">${row('Check ticket availability every', '', `<select data-pref="checkEvery" style="width:140px" aria-label="Check frequency">${[1, 5, 15, 30].map((n) => `<option value="${n}" ${P.checkEvery === n ? 'selected' : ''}>${plural(n, 'minute')}</option>`).join('')}</select>`)}</div></section>
      <section class="pref-section"><div><h2>Per tracker</h2><p>Monitoring and notifications are separate. Turning notifications off keeps monitoring running.</p></div>
        <div class="card pref-rows">${S.trackers.map((t) => row(esc(t.name), t.monitoring ? 'Monitoring on' : 'Monitoring paused', sw(t.id, 'notify', t.notify, 'Notifications for ' + t.name))).join('')}</div></section>
      <section class="pref-section"><div><h2>Data</h2><p>Demo items use sample prices so you can try every feature.</p></div>
        <div class="card pref-rows">${row('Show demo trackers', 'Hide them to see only live data', tog('showDemo', P.showDemo, 'Show demo trackers'))}
          ${row('Reset demo data', 'Restores the sample trackers, trips and notifications', '<button class="btn btn-sm btn-danger" data-action="reset">Reset</button>')}</div></section>`;
  }

  /* ---------- routing ---------- */
  const TITLES = { dashboard: 'Dashboard', trackers: 'My Trackers', deals: 'Deals', tickets: 'Ticket Availability', trips: 'My Trips', budget: 'Budget', alerts: 'Notifications', preferences: 'Settings' };
  const route = () => (location.hash.slice(1) || 'dashboard');

  function render(keepScroll) {
    const r = route();
    const y = window.scrollY;
    let html;
    if (r.startsWith('tracker-')) html = viewTracker(r.slice(8));
    else html = ({ dashboard: viewDashboard, trackers: viewTrackers, deals: viewDeals, tickets: viewTickets, trips: viewTrips, budget: viewBudget, alerts: viewAlerts, preferences: viewPrefs }[r] || viewDashboard)();
    const t = r.startsWith('tracker-') ? T(r.slice(8)) : null;
    $('#page-title').textContent = t ? t.short || t.name : TITLES[r] || 'Dashboard';
    document.title = (t ? t.short || t.name : TITLES[r] || 'Dashboard') + ' · TravelWatch';
    $('#view').innerHTML = html;
    renderNav(r);
    mountCharts();
    if (keepScroll) window.scrollTo(0, y);
  }

  function mountCharts() {
    $$('.fig[data-chart]').forEach((el) => {
      const t = T(el.dataset.chart);
      if (!t) return;
      PriceChart.mount(el, { history: t.history.slice(-S.ui.range), target: t.target, show: S.ui.show });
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

  async function notifyUser(t, type, title, body, { urgent = false, click } = {}) {
    const n = { id: 'n' + Date.now() + Math.random().toString(36).slice(2, 6), tracker: t ? t.id : null, type, demo: !!(t && t.demo), at: new Date().toISOString(), read: false, title, body };
    const muted = (t && !t.notify) || !S.prefs.types[type === 'drop' || type === 'target' ? type : type];
    if (t && !t.notify) n.silent = true;
    else if (!muted && inQuiet() && !(urgent && S.prefs.urgentBypass)) n.held = true;
    S.notifications.unshift(n);
    save();
    if (!muted && !n.held) {
      if (S.prefs.browserPush && 'Notification' in window && Notification.permission === 'granted') {
        try { const bn = new Notification(title, { body, tag: n.id }); bn.onclick = () => { window.focus(); if (click) window.open(click, '_blank'); }; } catch (e) { /* ignore */ }
      }
      const tags = type === 'availability' ? ['rotating_light'] : type === 'drop' || type === 'target' ? ['chart_with_downwards_trend'] : ['bell'];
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
        notifyUser(t, 'availability', 'Sagrada Família tickets open!', line + '. Tap to book on the official site.', { urgent: true, click: Sagrada.BOOKING_URL });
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

  /* ---------- tracker form ---------- */
  function trackerForm(t, preset) {
    const isNew = !t;
    const kind = t ? t.kind : (preset && preset.kind) || 'flight';
    const v = t || preset || {};
    const tripOpts = `<option value="">No trip</option>${S.trips.map((x) => `<option value="${esc(x.id)}" ${v.trip === x.id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}`;
    const kindSeg = isNew ? `<div class="seg" role="group" aria-label="Type">${[['flight', 'Flight'], ['stay', 'Stay'], ['tickets', 'Tickets']].map(([k, l]) => `<button type="button" data-kind="${k}" aria-pressed="${kind === k}">${l}</button>`).join('')}</div>` : '';
    const fields = (k) => {
      const common = `<label class="field"><span>Name</span><input type="text" name="name" required value="${esc(v.name || '')}" placeholder="${k === 'flight' ? 'Minneapolis to Rome' : k === 'stay' ? 'Hostel or apartment name' : 'Attraction name'}"></label>`;
      if (k === 'flight') return common + `<div class="grid-2"><label class="field"><span>Route</span><input type="text" name="place" required value="${esc(v.place || '')}" placeholder="MSP → FCO"></label>
        <label class="field"><span>Departure</span><input type="date" name="date" required value="${esc(v.date || '')}"></label>
        <label class="field"><span>Travellers</span><input type="number" name="passengers" min="1" max="9" value="${v.passengers || 1}"></label>
        <label class="field"><span>Cabin</span><select name="cabin">${['Economy', 'Premium economy', 'Business'].map((c) => `<option ${v.cabin === c ? 'selected' : ''}>${c}</option>`).join('')}</select></label>
        ${isNew ? '<label class="field"><span>Current fare ($)</span><input type="number" name="current" min="1" required placeholder="720"></label>' : ''}
        <label class="field"><span>Target fare ($)</span><input type="number" name="target" min="1" required value="${v.target || ''}"></label></div>`;
      if (k === 'stay') return common + `<div class="grid-2"><label class="field"><span>Area</span><input type="text" name="destination" required value="${esc(v.destination || '')}" placeholder="Trastevere, Rome"></label>
        <label class="field"><span>Room type</span><input type="text" name="room" value="${esc(v.room || '')}" placeholder="Private double room"></label>
        <label class="field"><span>Check-in</span><input type="date" name="checkIn" required value="${esc(v.checkIn || '')}"></label>
        <label class="field"><span>Check-out</span><input type="date" name="checkOut" required value="${esc(v.checkOut || '')}"></label>
        ${isNew ? '<label class="field"><span>Current nightly price ($)</span><input type="number" name="current" min="1" required placeholder="85"></label>' : ''}
        <label class="field"><span>Target nightly price ($)</span><input type="number" name="target" min="1" required value="${v.target || ''}"></label></div>`;
      return common + `<div class="grid-2"><label class="field"><span>Place</span><input type="text" name="destination" required value="${esc(v.destination || '')}"></label>
        <label class="field"><span>Visit date</span><input type="date" name="date" required value="${esc((v.dates && v.dates[0]) || '')}"></label>
        <label class="field"><span>Availability</span><select name="availability">${['Available', 'Limited', 'Sold out'].map((c) => `<option ${(v.availability || '').startsWith(c) ? 'selected' : ''}>${c}</option>`).join('')}</select></label></div>`;
    };
    const body = `${kindSeg}<form id="tform" class="stack-v" style="gap:12px" novalidate><div id="tfields">${fields(kind)}</div>
      <label class="field"><span>Trip</span><select name="trip">${tripOpts}</select></label>
      <p id="ferr" class="bad" style="font-size:13px" hidden></p>
      ${isNew ? '<p class="muted" style="font-size:12.5px">TravelWatch cannot fetch prices from booking sites yet. New trackers start with sample history and are marked Demo.</p>' : ''}</form>`;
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
        const data = { name: f.name.trim(), short: f.name.trim().length > 22 ? f.name.trim().slice(0, 20) + '…' : f.name.trim(), trip: f.trip || null };
        if (curKind === 'flight') Object.assign(data, { place: f.place.trim(), date: f.date, passengers: +f.passengers || 1, cabin: f.cabin, target, destination: f.place.split(/→|->|-/).pop().trim() || f.place });
        if (curKind === 'stay') Object.assign(data, { destination: f.destination.trim(), place: f.destination.trim(), room: f.room.trim() || 'Room', checkIn: f.checkIn, checkOut: f.checkOut, target });
        if (curKind === 'tickets') Object.assign(data, { destination: f.destination.trim(), place: f.destination.trim(), dates: [f.date], availability: f.availability });
        if (isNew) {
          const id = 'tw-' + Date.now().toString(36);
          const cur = +f.current || 0;
          const nt = Object.assign({ id, kind: curKind, category: curKind === 'flight' ? 'Flight' : curKind === 'stay' ? 'Stay' : 'Tickets', demo: true, monitoring: true, notify: true, saved: false, created: isoDay(today()), availability: 'Available' }, data);
          if (curKind !== 'tickets') nt.history = DEMO.history(Date.now() % 100000, 90, Math.round(cur * 1.1), cur, Math.max(2, cur * 0.03));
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
    const t = d.id ? T(d.id) : null;
    switch (d.action) {
      case 'new-tracker': trackerForm(null); break;
      case 'edit':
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
      case 'watch-date': {
        const s = T('sagrada');
        const iso = d.date;
        if (s.dates.includes(iso)) { s.dates = s.dates.filter((x) => x !== iso); toast(`Stopped watching ${fd(iso)}.`); }
        else {
          s.dates = [...s.dates, iso].sort();
          if (L.feed) { S.sagradaPrev = Object.assign({}, S.sagradaPrev, Sagrada.snapshot(L.feed, [iso], null)); }
          const st = L.feed ? Sagrada.dateStatus(L.feed, iso).status : '';
          toast(st === 'on_sale' ? `Watching ${fd(iso)}. It is on sale now: book on the official site.` : `Watching ${fd(iso)}. You will be alerted when it reopens.`);
        }
        if (L.feed) L.snap = Sagrada.snapshot(L.feed, s.dates, S.sagradaPrev);
        save(); render(true);
        break;
      }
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
      case 'save-ntfy': {
        const topic = $('#ntfy-topic').value.trim();
        if (topic && !/^[-_A-Za-z0-9]{1,64}$/.test(topic)) { toast('Topic names can use letters, numbers, - and _ (up to 64).'); break; }
        S.prefs.ntfyTopic = topic; S.prefs.ntfyServer = $('#ntfy-server').value.trim() || 'https://ntfy.sh';
        save(); render(true); toast(topic ? 'ntfy saved. Send a test to check your phone.' : 'ntfy turned off.');
        break;
      }
      case 'test-push': {
        a.disabled = true;
        const ok = await ntfy('TravelWatch test', 'Push notifications are working. You will get price drops and ticket openings here.', { priority: 3, tags: ['white_check_mark'] });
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

  document.addEventListener('change', (e) => {
    const el = e.target;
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
      o[path[0]] = el.type === 'checkbox' ? el.checked : el.dataset.pref === 'checkEvery' ? +el.value : el.value;
      save();
      if (el.dataset.pref === 'checkEvery') schedule();
      render(true);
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

  /* ---------- start ---------- */
  render();
  checkSagrada(false);
  schedule();
}
