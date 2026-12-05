// Price history chart, drawn as SVG at real pixel size.
// Lines: price history, target (dashed), 90-day average (dotted), lowest point, current price.
// The part of the line under the target is drawn in the "deal" colour over a tinted zone.
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  let uid = 0;

  const money = (v, cur = '$') => cur + Math.round(v).toLocaleString('en-US');
  const fmtDate = (s) => new Date(s + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

  function niceTicks(lo, hi, n) {
    const span = hi - lo || 1;
    const step0 = span / n;
    const mag = Math.pow(10, Math.floor(Math.log10(step0)));
    const step = Math.max(1, [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= step0) || step0);
    const out = [];
    for (let v = Math.ceil(lo / step) * step; v <= hi + 1e-9; v += step) out.push(v);
    return out;
  }

  function mount(el, opts) {
    el._opts = opts;
    if (!el._ro) {
      el.innerHTML = '';
      const svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('role', 'img');
      const tip = document.createElement('div');
      tip.className = 'chart-tip';
      tip.hidden = true;
      el.append(svg, tip);
      el.tabIndex = 0;
      el._ro = new ResizeObserver(() => draw(el));
      el._ro.observe(el);
      el.addEventListener('pointermove', (e) => hover(el, e));
      el.addEventListener('pointerleave', () => { el._cursor = null; paintCursor(el); });
      el.addEventListener('keydown', (e) => {
        const n = el._opts.history.length;
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
        e.preventDefault();
        const i = el._cursor == null ? n - 1 : el._cursor + (e.key === 'ArrowLeft' ? -1 : 1);
        el._cursor = Math.max(0, Math.min(n - 1, i));
        paintCursor(el);
      });
      el.addEventListener('blur', () => { el._cursor = null; paintCursor(el); });
    }
    draw(el);
  }

  function draw(el) {
    const o = el._opts;
    const svg = el.querySelector('svg');
    const W = el.clientWidth, H = el.clientHeight;
    if (!W || !H || !o || !o.history.length) return;
    const narrow = W < 520;
    const show = Object.assign({ target: true, avg: true, low: true }, o.show || {});
    const cur = o.currency || '$';
    const h = o.history;
    const prices = h.map((p) => p.p);
    const last = prices[prices.length - 1];
    const lowIdx = prices.indexOf(Math.min(...prices));
    const avg = prices.reduce((a, b) => a + b, 0) / prices.length;

    const M = { l: narrow ? 40 : 52, r: narrow ? 76 : 108, t: 14, b: 26 };
    let lo = Math.min(...prices), hi = Math.max(...prices);
    if (show.target && o.target) { lo = Math.min(lo, o.target); hi = Math.max(hi, o.target); }
    if (hi - lo < 4) { const c = (hi + lo) / 2; lo = c - 2; hi = c + 2; } // keep whole-dollar ticks distinct
    const pad = (hi - lo) * 0.12 || hi * 0.05 || 1;
    lo -= pad; hi += pad;
    // A single observation sits at the right edge (today) rather than the left.
    const x = (i) => (h.length === 1 ? W - M.r : M.l + (i / (h.length - 1)) * (W - M.l - M.r));
    const y = (v) => M.t + (1 - (v - lo) / (hi - lo)) * (H - M.t - M.b);
    el._geo = { x, y, M, W, H };

    const id = 'c' + (++uid);
    const line = prices.map((p, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(p).toFixed(1)).join('');
    const area = line + `L${x(h.length - 1)} ${H - M.b}L${x(0)} ${H - M.b}Z`;
    const below = o.target && last <= o.target;

    let s = '';
    // grid + y labels
    for (const t of niceTicks(lo, hi, narrow ? 3 : 4)) {
      s += `<line class="grid" x1="${M.l}" x2="${W - M.r}" y1="${y(t)}" y2="${y(t)}"/>`;
      s += `<text class="axis" x="${M.l - 8}" y="${y(t) + 4}" text-anchor="end">${money(t, cur)}</text>`;
    }
    // x labels
    const xt = Math.min(narrow ? 3 : 5, h.length);
    const idx = [...new Set(Array.from({ length: xt }, (_, k) => Math.round((k / Math.max(1, xt - 1)) * (h.length - 1))))];
    idx.forEach((i, k) => {
      const anchor = idx.length === 1 || k === idx.length - 1 ? 'end' : k === 0 ? 'start' : 'middle';
      s += `<text class="axis" x="${x(i)}" y="${H - 6}" text-anchor="${anchor}">${fmtDate(h[i].d)}</text>`;
    });
    if (h.length > 1) s += `<path class="area" d="${area}"/>`;
    if (show.target && o.target) {
      const ty = y(o.target);
      s += `<defs><clipPath id="${id}"><rect x="0" y="${ty}" width="${W}" height="${H}"/></clipPath></defs>`;
      s += `<rect class="deal-zone" x="${M.l}" y="${ty}" width="${W - M.l - M.r}" height="${Math.max(0, H - M.b - ty)}"/>`;
    }
    s += `<path class="line" d="${line}"/>`;
    if (show.target && o.target) s += `<path class="line deal" d="${line}" clip-path="url(#${id})"/>`;
    if (show.avg) s += `<line class="avg" x1="${M.l}" x2="${W - M.r}" y1="${y(avg)}" y2="${y(avg)}"/>`;
    if (show.target && o.target) s += `<line class="target" x1="${M.l}" x2="${W - M.r}" y1="${y(o.target)}" y2="${y(o.target)}"/>`;
    if (show.low && lowIdx < h.length - 1) {
      s += `<circle class="low" cx="${x(lowIdx)}" cy="${y(prices[lowIdx])}" r="4.5"/>`;
      const lx = Math.min(Math.max(x(lowIdx), M.l + 30), W - M.r - 30);
      s += `<text class="tag low-t" x="${lx}" y="${y(prices[lowIdx]) + 18}" text-anchor="middle">Low ${money(prices[lowIdx], cur)}</text>`;
    }
    s += `<circle class="now ${below ? 'is-deal' : ''}" cx="${x(h.length - 1)}" cy="${y(last)}" r="5"/>`;

    // right-hand labels, nudged apart so they never overlap
    const labels = [{ v: last, t: (show.low && lowIdx === h.length - 1 ? 'Now, lowest ' : 'Now ') + money(last, cur), c: below ? 'tag deal-t strong' : 'tag strong' }];
    if (show.target && o.target) labels.push({ v: o.target, t: 'Target ' + money(o.target, cur), c: 'tag deal-t' });
    if (show.avg) labels.push({ v: avg, t: 'Avg ' + money(avg, cur), c: 'tag muted-t' });
    labels.forEach((l) => (l.y = y(l.v) + 4));
    labels.sort((a, b) => a.y - b.y);
    for (let i = 1; i < labels.length; i++) if (labels[i].y - labels[i - 1].y < 15) labels[i].y = labels[i - 1].y + 15;
    for (const l of labels) s += `<text class="${l.c}" x="${W - M.r + 8}" y="${l.y}">${l.t}</text>`;

    s += `<g class="cursor" visibility="hidden"><line y1="${M.t}" y2="${H - M.b}"/><circle r="4.5"/></g>`;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.setAttribute('aria-label', `Price history, ${h.length} days. Now ${money(last, cur)}` +
      (o.target ? `, target ${money(o.target, cur)}` : '') + `, lowest ${money(prices[lowIdx], cur)}, average ${money(avg, cur)}.`);
    svg.innerHTML = s;
    paintCursor(el);
  }

  function hover(el, e) {
    const g = el._geo, o = el._opts;
    if (!g) return;
    const r = el.getBoundingClientRect();
    const px = e.clientX - r.left;
    const n = o.history.length;
    const i = Math.round(((px - g.M.l) / (g.W - g.M.l - g.M.r)) * (n - 1));
    el._cursor = Math.max(0, Math.min(n - 1, i));
    paintCursor(el);
  }

  function paintCursor(el) {
    const g = el._geo, o = el._opts;
    const c = el.querySelector('.cursor');
    const tip = el.querySelector('.chart-tip');
    if (!g || !c) return;
    if (el._cursor == null) { c.setAttribute('visibility', 'hidden'); tip.hidden = true; return; }
    const pt = o.history[el._cursor];
    const cx = g.x(el._cursor), cy = g.y(pt.p);
    c.setAttribute('visibility', 'visible');
    c.querySelector('line').setAttribute('x1', cx);
    c.querySelector('line').setAttribute('x2', cx);
    c.querySelector('circle').setAttribute('cx', cx);
    c.querySelector('circle').setAttribute('cy', cy);
    const cur = o.currency || '$';
    const prev = el._cursor ? o.history[el._cursor - 1].p : pt.p;
    const diff = pt.p - prev;
    let vs = '';
    if (o.target) {
      const d = pt.p - o.target;
      vs = d <= 0 ? `<span class="good">${money(-d, cur)} under target</span>` : `<span class="muted">${money(d, cur)} over target</span>`;
    }
    tip.innerHTML = `<div class="muted">${new Date(pt.d + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</div>
      <div class="tip-price">${money(pt.p, cur)} <span class="${diff < 0 ? 'good' : diff > 0 ? 'bad' : 'muted'}">${diff ? (diff < 0 ? '−' : '+') + money(Math.abs(diff), cur) : 'no change'}</span></div>${vs ? '<div>' + vs + '</div>' : ''}`;
    tip.hidden = false;
    const tw = tip.offsetWidth;
    tip.style.left = Math.min(Math.max(cx - tw / 2, 4), g.W - tw - 4) + 'px';
    tip.style.top = Math.max(cy - tip.offsetHeight - 14, 0) + 'px';
  }

  // Tiny inline trend line for tables and cards.
  function spark(history, target) {
    const p = history.slice(-30).map((d) => d.p);
    const lo = Math.min(...p, target || Infinity), hi = Math.max(...p);
    const W = 72, H = 22;
    const pts = p.map((v, i) => `${((i / (p.length - 1)) * W).toFixed(1)},${(H - 2 - ((v - lo) / (hi - lo || 1)) * (H - 4)).toFixed(1)}`).join(' ');
    const deal = target && p[p.length - 1] <= target;
    return `<svg class="spark ${deal ? 'is-deal' : ''}" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true"><polyline points="${pts}"/></svg>`;
  }

  window.PriceChart = { mount, draw, spark, money };
})();
