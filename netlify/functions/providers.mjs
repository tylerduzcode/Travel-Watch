// Server-side proxy for travel providers that need a secret key.
// Keys live in Netlify environment variables (Site settings → Environment variables) and never reach the browser.
//   SERPAPI_KEY          Google Flights and Google Hotels through SerpApi
//   TRAVELPAYOUTS_TOKEN  Aviasales cached fares (cheapest-dates strip)
//   VIATOR_API_KEY       Viator attraction products
// GET /.netlify/functions/providers?p=status  →  which keys are configured (true/false only)

const env = (k) => (globalThis.Netlify && Netlify.env.get(k)) || process.env[k] || '';

const json = (body, status = 200) => new Response(JSON.stringify(body), {
  status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
});

// Only these parameters are passed through, so the proxy cannot be used for anything else.
const SERP_ALLOWED = {
  google_flights: ['departure_id', 'arrival_id', 'outbound_date', 'return_date', 'type', 'adults', 'currency', 'hl', 'gl', 'travel_class', 'stops', 'multi_city_json', 'departure_token'],
  google_hotels: ['q', 'check_in_date', 'check_out_date', 'adults', 'currency', 'hl', 'gl', 'sort_by', 'min_price', 'max_price'],
};

// Multi-city legs and next-leg tokens are longer than other values.
const LONG = ['multi_city_json', 'departure_token'];

function pick(params, keys) {
  const out = new URLSearchParams();
  for (const k of keys) { const v = params.get(k); if (v != null && v !== '') out.set(k, v.slice(0, LONG.includes(k) ? 2000 : 120)); }
  return out;
}

async function relay(url, init) {
  const res = await fetch(url, init);
  const text = await res.text();
  let body;
  try { body = JSON.parse(text); } catch (e) { body = { error: text.slice(0, 300) }; }
  if (!res.ok) return json({ error: body.error || body.message || `Provider returned ${res.status}` }, res.status === 401 || res.status === 403 ? 502 : res.status);
  return json(body);
}

export default async (req) => {
  const params = new URL(req.url).searchParams;
  const p = params.get('p');

  if (p === 'status') {
    return json({ serpapi: !!env('SERPAPI_KEY'), travelpayouts: !!env('TRAVELPAYOUTS_TOKEN'), viator: !!env('VIATOR_API_KEY') });
  }

  if (p === 'serpapi') {
    const key = env('SERPAPI_KEY');
    if (!key) return json({ error: 'SerpApi is not configured. Add SERPAPI_KEY in Netlify.' }, 501);
    const engine = params.get('engine');
    if (!SERP_ALLOWED[engine]) return json({ error: 'Unknown engine' }, 400);
    const q = pick(params, SERP_ALLOWED[engine]);
    q.set('engine', engine);
    q.set('api_key', key);
    return relay('https://serpapi.com/search.json?' + q);
  }

  if (p === 'travelpayouts') {
    const token = env('TRAVELPAYOUTS_TOKEN');
    if (!token) return json({ error: 'Travelpayouts is not configured. Add TRAVELPAYOUTS_TOKEN in Netlify.' }, 501);
    const q = pick(params, ['origin', 'destination', 'departure_at', 'group_by', 'currency']);
    return relay('https://api.travelpayouts.com/aviasales/v3/grouped_prices?' + q, { headers: { 'X-Access-Token': token } });
  }

  if (p === 'viator') {
    const key = env('VIATOR_API_KEY');
    if (!key) return json({ error: 'Viator is not configured. Add VIATOR_API_KEY in Netlify.' }, 501);
    const term = (params.get('term') || '').slice(0, 120);
    if (!term) return json({ error: 'Missing search term' }, 400);
    const body = { searchTerm: term, currency: 'USD', searchTypes: [{ searchType: 'PRODUCTS', pagination: { start: 1, count: 20 } }] };
    const from = params.get('from'), to = params.get('to');
    if (/^\d{4}-\d\d-\d\d$/.test(from || '')) body.productFiltering = { dateRange: { from, to: /^\d{4}-\d\d-\d\d$/.test(to || '') ? to : from } };
    return relay('https://api.viator.com/partner/search/freetext', {
      method: 'POST',
      headers: { 'exp-api-key': key, 'Accept': 'application/json;version=2.0', 'Accept-Language': 'en-US', 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  }

  return json({ error: 'Unknown provider' }, 400);
};
