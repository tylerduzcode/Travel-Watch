// Monthly report API for the app.
//   GET  ?action=status            settings, which keys are set (yes/no only), the running job, past reports
//   GET  ?action=view&key=report-2027-02   a saved report as a web page
//   POST {action:'config'|'run'|'step'|'cancel', ...}   needs header x-admin-token = REPORT_ADMIN_TOKEN
import { timingSafeEqual } from 'node:crypto';
import { openStore, loadConfig, DEFAULT_CONFIG, env, reportClock, originFor, kstMonth, startJob, step } from '../report/core.mjs';

const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });

function authorized(req) {
  const want = env('REPORT_ADMIN_TOKEN');
  const got = req.headers.get('x-admin-token') || '';
  if (!want || !got) return false;
  const a = Buffer.from(want), b = Buffer.from(got);
  return a.length === b.length && timingSafeEqual(a, b);
}
const mask = (e) => (e ? e.split(',').map((x) => x.trim().replace(/^(.).*(@.*)$/, '$1•••$2')).join(', ') : null);

// The date of the next scheduled report (Korea time for Seoul reports, Minneapolis time after). A month whose
// report day has passed without a report runs on the scheduler's next 10-minute tick.
function nextRun(cfg, reports) {
  if (!cfg.enabled) return null;
  const now = reportClock(cfg).month;
  let m = now < cfg.startMonth ? cfg.startMonth : now;
  if (reports.some((r) => r.month === m && !r.preview)) {
    const d = new Date(m + '-01T12:00:00Z'); d.setUTCMonth(d.getUTCMonth() + 1); m = d.toISOString().slice(0, 7);
  }
  return { date: `${m}-${String(cfg.day).padStart(2, '0')}`, from: originFor(cfg, m).name, tz: originFor(cfg, m).tzLabel };
}

const INT = { day: [1, 28], serpBudget: [0, 120], hotelMaxAgeDays: [7, 180], promising: [0, 20], intlPerMonth: [0, 6], nights: [1, 5] };

export default async (req) => {
  const st = await openStore();
  const url = new URL(req.url);

  if (req.method === 'GET') {
    const action = url.searchParams.get('action') || 'status';
    if (action === 'status') {
      const cfg = await loadConfig(st);
      const reports = (await st.get('reports')) || [];
      const job = await st.get('job');
      return json({
        config: cfg, defaults: DEFAULT_CONFIG, nextRun: (nextRun(cfg, reports) || {}).date || null, next: nextRun(cfg, reports), reports,
        keys: { serpapi: !!env('SERPAPI_KEY'), odsay: !!env('ODSAY_API_KEY'), travelpayouts: !!env('TRAVELPAYOUTS_TOKEN'), resend: !!env('RESEND_API_KEY'), email: mask(env('REPORT_EMAIL')), admin: !!env('REPORT_ADMIN_TOKEN') },
        job: job ? { month: job.month, preview: job.preview, phase: job.phase, createdAt: job.createdAt, finishedAt: job.finishedAt || null, waiting: job.waiting || null, serpUsed: job.serpUsed, budget: job.budget,
          tasks: { total: job.tasks.length, done: job.tasks.filter((t) => t.state !== 'todo').length } } : null,
      });
    }
    if (action === 'view') {
      const key = url.searchParams.get('key') || '';
      if (!/^report-(\d{4}-\d{2}|preview)$/.test(key)) return json({ error: 'Unknown report' }, 404);
      const r = await st.get(key);
      if (!r) return new Response('No such report', { status: 404 });
      return new Response(r.html, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });
    }
    return json({ error: 'Unknown action' }, 400);
  }

  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);
  if (!authorized(req)) return json({ error: env('REPORT_ADMIN_TOKEN') ? 'Wrong admin token' : 'Set REPORT_ADMIN_TOKEN in Netlify to change report settings' }, 401);
  let body = {};
  try { body = await req.json(); } catch (e) { /* empty body */ }

  if (body.action === 'config') {
    const cur = await loadConfig(st);
    const c = body.config || {};
    const next = Object.assign({}, cur);
    if (typeof c.enabled === 'boolean') next.enabled = c.enabled;
    for (const [k, [lo, hi]] of Object.entries(INT)) if (c[k] != null && Number.isFinite(+c[k])) next[k] = Math.max(lo, Math.min(hi, Math.round(+c[k])));
    for (const k of ['startMonth', 'koreaOnlyThrough', 'minneapolisFrom']) if (typeof c[k] === 'string' && /^\d{4}-\d{2}$/.test(c[k])) next[k] = c[k];
    await st.set('config', next);
    return json({ ok: true, config: next });
  }
  if (body.action === 'run') {
    const job = await st.get('job');
    if (job && job.phase !== 'done') return json({ error: `A report for ${job.month} is already running` }, 409);
    // Around the switch to Minneapolis, Korea is already in the next month while Minneapolis isn't: don't re-run
    // a month that already has its report.
    let month = /^\d{4}-\d{2}$/.test(body.month || '') ? body.month : reportClock(await loadConfig(st)).month;
    const sent = ((await st.get('reports')) || []).some((r) => r.month === month && !r.preview);
    if (!body.month && sent && kstMonth() > month) month = kstMonth();
    const started = await startJob(st, await loadConfig(st), month, { preview: !!body.preview, send: !!body.send });
    return json({ ok: true, month: started.month, preview: started.preview });
  }
  if (body.action === 'step') {
    const job = await step(st, { deadlineMs: Math.min(9000, +body.ms || 9000) });
    return json({ ok: true, busy: !!(job && job.busy), phase: job && job.phase, serpUsed: job && job.serpUsed, done: job ? job.tasks.filter((t) => t.state !== 'todo').length : 0, total: job ? job.tasks.length : 0 });
  }
  if (body.action === 'cancel') { await st.del('job'); return json({ ok: true }); }
  return json({ error: 'Unknown action' }, 400);
};
