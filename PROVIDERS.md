# Data providers

TravelWatch never invents a live price. Each result and tracker is labelled with where its number came from:

| Label | Meaning |
|---|---|
| **Live** | Fetched from a real provider during this search or check. |
| **Cached** | A provider's stored price (Travelpayouts), or a search reused from the last 30 minutes. |
| **Manual** | A price you logged yourself with **Log a price**. |
| **Info only** | Real place data (Wikipedia/Wikidata) with no price. |
| **Demo** | Sample data from the fictional "Demo Air / Demo Rail / Demo Hostel" operators. Demo results only appear when no real provider returned anything. |

Every adapter lives in `js/providers.js` and returns the same result shape. Keys stay on the server:
`netlify/functions/providers.mjs` makes the keyed calls, and the browser only ever learns whether a key is
set (`/.netlify/functions/providers?p=status`).

## What is wired in

| Provider | Used for | Key | Cost / approval |
|---|---|---|---|
| [Transitous](https://transitous.org/api/) | Trains and buses: live timetables across Europe and beyond | none | Free, community-run. Fair use only; no fares. TravelWatch caches results and re-checks a tracked route at most once a day. |
| Wikipedia + Wikidata | Attractions: photos, descriptions, official websites | none | Free. Photos credited to Wikimedia Commons. |
| Sagrada Watcher | Sagrada Família ticket availability | none | Free feed, CC BY 4.0. |
| [SerpApi](https://serpapi.com/pricing) Google Flights | Live flight prices, Google's price insights (typical range, price history) | `SERPAPI_KEY` | Free plan: 250 searches a month. Paid plans after that. |
| SerpApi Google Hotels | Live hostel/hotel prices **and the property photos Google shows** | `SERPAPI_KEY` | Same key and quota as flights. |
| [Travelpayouts Data API](https://support.travelpayouts.com/hc/en-us/articles/203956163-Aviasales-Data-API) | Cheapest-days calendar for flights (cached prices, up to a few days old) | `TRAVELPAYOUTS_TOKEN` | Free after joining the affiliate program. |
| [Viator Partner API](https://docs.viator.com/partner-api/) | Tours and attraction tickets with prices | `VIATOR_API_KEY` | Free affiliate key after Viator approves your application; you earn commission instead of paying. |

Transitous, Wikipedia, Sagrada Watcher and SerpApi (Google Flights and Google Hotels) have been tested against the
real services. The Travelpayouts and Viator adapters were tested against their documented response formats, not with real keys.

### Multi-city flights

Google Flights prices a multi-city trip as a whole but lists one flight at a time. A multi-city search uses **one**
SerpApi search and lists options for the first flight, each priced for the whole trip. **Choose flight 2** (and 3, …)
uses one more search per flight, only when you click it. Some first flights, often on low-cost airlines, can't be booked
together with later flights; Google then returns nothing for the next flight, and SerpApi doesn't count that search.
Monitoring a multi-city tracker re-checks the lowest whole-trip price that starts with your first flight.

### Monitoring and quota

SerpApi is only used when you click Search, Refresh or **Check now**, or for a flight or stay where you turned **Automatic monitoring** on. Monitoring is off by default for flights and stays. Other monitored trackers are re-checked every 15 minutes while TravelWatch is open. Keyed providers are only called again
after **Settings → Checking → Re-check tracked prices every** (default 6 hours), so ten tracked flights cost about 40 SerpApi
searches a day. Raise the interval if you are on the free plan.

### Monthly trip report

The monthly report (see [REPORT.md](REPORT.md)) also uses these sources:

- ODsay for Korean train and express bus timetables and fares (`ODSAY_API_KEY`, free, 30 calls a day);
- Frankfurter exchange rates (free, no key);
- Resend for the email (`RESEND_API_KEY`).

Its SerpApi use is limited by **SerpApi searches per report** and by the hostel price cache.

## Researched but not wired in

| Provider | Why not |
|---|---|
| Amadeus Self-Service | Being shut down ([PhocusWire](https://www.phocuswire.com/amadeus-self-service-apis-shut-down)). |
| [Booking.com Demand API](https://developers.booking.com/demand/docs/getting-started/prerequisites) | Partner-only: needs an approved affiliate account. |
| [Omio](https://www.omio.com/b2b) | B2B partner program only; no public API. |
| [Tiqets](https://www.tiqets.com/en/partner-program/api-program/) | Partner API; approval required. Could be added as an adapter like Viator. |
| [Duffel](https://duffel.com/docs/api/overview/test-mode) | Free test mode, but live mode is for selling tickets (per-order fees, payments). TravelWatch only tracks. |
| [db.transport.rest](https://v6.db.transport.rest/) | Deutsche Bahn data with some fares; usable later as an extra rail adapter. |
| Airbnb, Hostelworld | No public API. Hostels and their photos come through Google Hotels instead. |

## Adding keys

**On Netlify:** Site configuration → Environment variables → add `SERPAPI_KEY`, `TRAVELPAYOUTS_TOKEN` and/or
`VIATOR_API_KEY`, then trigger a redeploy. **Settings → Data providers** shows which providers are on.

**Locally:** copy `.env.example` to `.env`, fill in the keys, and run `node serve.js`. `.env` is git-ignored and
the local server refuses to serve it.

## Adding a provider

Add an object to `ALL` in `js/providers.js` with `id`, `name`, `cats`, `mode` and an async `search(cat, q)` that
returns normalized results (see the existing adapters). If it needs a secret, add a branch to
`netlify/functions/providers.mjs` with an allowlist of query parameters, and never send the key to the browser.
