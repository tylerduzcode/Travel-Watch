// Sagrada Família ticket watcher, ported from github.com/tylerduzcode/Sagrada-Famalia-Tracker (lib.js).
// Same rules as the Node and Cloudflare versions: a date alerts when it goes on sale,
// or when the feed shows tickets came back (a newer time or a higher count).
// Data: Sagrada Watcher (sagradawatcher.com), CC BY 4.0. Not affiliated with the Sagrada Família.
(function () {
  const FEED_URL = 'https://www.sagradawatcher.com/availability.json';
  const BOOKING_URL = 'https://tickets.sagradafamilia.org/en/1-individual/4375-sagrada-familia';
  const STALE_AFTER_MS = 20 * 60 * 1000;

  const inRanges = (date, ranges) => (ranges || []).some((r) => date >= r.from && date <= r.to);

  function dateStatus(feed, date) {
    const entry = (feed.dates || []).find((d) => d.date === date);
    const base = {
      lastCameBackAt: entry ? entry.last_came_back_at || null : null,
      ticketsCameBack: entry ? entry.tickets_came_back || 0 : 0,
      visitTimes: entry ? entry.visit_times || 0 : 0,
      hasData: !!entry,
    };
    if (entry && entry.status) return { status: entry.status, ...base };
    if (inRanges(date, feed.closed_ranges)) return { status: 'closed', ...base };
    if (inRanges(date, feed.sold_out_ranges)) return { status: 'sold_out', ...base };
    if (inRanges(date, feed.on_sale_ranges)) return { status: 'on_sale', ...base };
    if ((feed.general_sale_dates || []).includes(date)) return { status: 'on_sale', ...base };
    if (feed.calendar_through && date > feed.calendar_through) return { status: 'not_released', ...base };
    const today = (feed.generated_at || new Date().toISOString()).slice(0, 10);
    if (date < today) return { status: 'past', ...base };
    return { status: 'unknown', ...base };
  }

  function snapshot(feed, dates, prev) {
    return Object.fromEntries(dates.map((d) => {
      const cur = dateStatus(feed, d);
      const before = prev && prev[d];
      if (!cur.hasData && before && before.hasData !== false) {
        return [d, { ...cur, lastCameBackAt: before.lastCameBackAt, ticketsCameBack: before.ticketsCameBack, hasData: true }];
      }
      return [d, cur];
    }));
  }

  function findOpenings(now, prev, { onlyNew = false } = {}) {
    const hits = [];
    for (const [date, cur] of Object.entries(now)) {
      const before = prev && prev[date];
      if (cur.status === 'on_sale') {
        if (!onlyNew || !before || before.status !== 'on_sale') hits.push({ date, kind: 'on_sale' });
      } else if (cur.status === 'sold_out' && before && cur.hasData !== false && before.hasData !== false) {
        const newerReturn = cur.lastCameBackAt && cur.lastCameBackAt > (before.lastCameBackAt || '');
        const moreTickets = cur.ticketsCameBack > before.ticketsCameBack;
        if (newerReturn || moreTickets) hits.push({ date, kind: 'came_back' });
      }
    }
    return hits;
  }

  function recentTimes(feed, date, sinceIso) {
    return (feed.openings_this_week || [])
      .filter((o) => o.date === date && (!sinceIso || (o.last_came_back_at || '') > sinceIso))
      .map((o) => o.time)
      .filter(Boolean);
  }

  async function fetchFeed() {
    const res = await fetch(FEED_URL, { cache: 'no-store', signal: AbortSignal.timeout(15000) });
    if (!res.ok) throw new Error('feed answered ' + res.status);
    return res.json();
  }

  const isStale = (feed) => Date.now() - new Date(feed.generated_at).getTime() > STALE_AFTER_MS;

  // Status of every date in a month range, for the calendar view.
  function monthStatuses(feed, fromIso, toIso) {
    const out = {};
    const d = new Date(fromIso + 'T12:00:00');
    const end = new Date(toIso + 'T12:00:00');
    while (d <= end) {
      const iso = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
      out[iso] = dateStatus(feed, iso).status;
      d.setDate(d.getDate() + 1);
    }
    return out;
  }

  window.Sagrada = { FEED_URL, BOOKING_URL, dateStatus, snapshot, findOpenings, recentTimes, fetchFeed, isStale, monthStatuses };
})();
