// Runs every 10 minutes. Most runs exit at once. On report day (Korea time while the report is about Seoul,
// Minneapolis time from minneapolisFrom) it starts the month's report,
// and each later run continues it for up to ~24 seconds (Netlify's limit is 30) until it is compiled and emailed.
import { openStore, loadConfig, reportClock, startJob, step } from '../report/core.mjs';

export default async () => {
  const st = await openStore();
  const cfg = await loadConfig(st);
  const job = await st.get('job');
  let did = 'nothing due';
  if (job && job.phase !== 'done') {
    await step(st, { deadlineMs: 24000 });
    did = 'continued ' + job.month;
  } else if (cfg.enabled) {
    const { month, day } = reportClock(cfg);
    const reports = (await st.get('reports')) || [];
    const done = reports.some((r) => r.month === month && !r.preview);
    if (month >= cfg.startMonth && day >= cfg.day && !done) {
      await startJob(st, cfg, month);
      await step(st, { deadlineMs: 24000 });
      did = 'started ' + month;
    }
  }
  return new Response(JSON.stringify({ ok: true, did }), { headers: { 'content-type': 'application/json' } });
};

export const config = { schedule: '*/10 * * * *' };
