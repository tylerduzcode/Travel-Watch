# Monthly trip report

Once a month TravelWatch researches trips from Seoul, ranks them and emails a summary. It runs on Netlify on a
schedule, so the app does not need to be open. Settings, a preview button and past reports are in
**Settings → Monthly trip report**.

## What it covers

- **When:** on the report day (default the 1st, Korea time), from February 2027. You can pause it, or change
  the day, the start month and the other settings in the app.
- **Where:** February and March 2027 cover South Korea only: Busan, Jeju, Gyeongju, Jeonju, Gangneung,
  Sokcho, Yeosu, Suncheon, Andong, Daegu, Tongyeong, Mokpo, Chuncheon and Gongju. From April, a rotating set of
  nearby destinations joins them: Fukuoka, Osaka and Kyoto, Tokyo, Taipei, Hong Kong, and Sapporo and Otaru.
  The list, with why each place fits (history, architecture, scenery and culture, no car needed), is in
  `netlify/report/destinations.mjs`.
- **Getting there:** Korail trains (KTX and regular) and express buses from [ODsay](https://lab.odsay.com),
  a Korean transit data service with timetables and fares. Then cached flight fares from Aviasales, and a live Google Flights search only where flying is the only option
  (Jeju and the destinations outside Korea).
- **Staying:** the cheapest hostel, guesthouse or hanok on Google Hotels, plus a well-rated alternative.
- **Food, local transport and sights:** budget meals and local buses or trains per day, the main sights with
  their entry fees, and local dishes to try. No free source prices these, so they come from TravelWatch's own
  guide (`GUIDE` in `destinations.mjs`, reviewed by hand). The report labels them **Guide estimate** and adds them
  to the trip total. Fees marked "check on site" are not included in the total.
- **Not covered:** ferries, because no ferry operator offers a price feed.

## The email

- **A. Best deals:** the five best destinations, with transport, the nightly price, food and sights, and the total.
- **B. Best overall recommendation:** the best mix of total cost (50%), travel time (20%) and fit with your
  interests (30%), with a bonus for deal signals.
- **C. Price alerts:**
  - travel plus stay at least 12% cheaper than last month;
  - a hostel or a fare at least 15% below its usual price (after two months of history);
  - a fare Google Flights rates as low.
- **D. Destination comparisons:**
  - every transport option, with its round-trip price, duration and booking link;
  - the hostel;
  - food and sights;
  - the total;
  - the suggested trip length;
  - the weekends in that month.

Every price says where it came from and when:

- **Live:** fetched during this report.
- **Cached:** a stored price. This is either a fare from Aviasales or a hostel price from an earlier month.
- **Timetable only:** the schedule is live, but the fare is on the booking site.
- **Estimate:** a calculated total.
- **Guide estimate:** a typical cost from the destination guide.

The email is only sent after the research has finished. Reports and price history are kept in Netlify Blobs.

## Searches

The report runs on free sources wherever it can. It uses SerpApi searches for two things only:

- **Hostel prices.** A destination's hostel is searched again only when its saved price is older than 45 days,
  or when the destination is one of the six cheapest and its price is over 20 days old. Otherwise the saved
  price is reused and marked **Cached**.
- **Flights where flying is the only option.** These run only when Aviasales has no cached fare.

Typical use:

| Month | Searches |
|---|---|
| First report (February 2027) | about 15 (14 hostels and the Jeju flight) |
| Later months, Korea only | about 7–15 |
| Months with nearby countries | about 20–28 |
| Average | about 15–20, so 6–11% of 250 a month |

A free Travelpayouts token (`TRAVELPAYOUTS_TOKEN`) removes most flight searches.

**SerpApi searches per report** caps the number of searches; the default is 30. **Preview** in the app builds a
report from saved prices and free sources only. It uses no searches and sends no email.

## Setup (Netlify → Site configuration → Environment variables)

| Variable | What it is |
|---|---|
| `SERPAPI_KEY` | Already used by the app. Hostel prices and the few live flight searches. |
| `ODSAY_API_KEY` | Free key from ODsay LAB (lab.odsay.com, sign-up by email; the Basic plan allows 30 calls a day). Register the application with platform **URI** and the site's domain without `https://`, for example `travel-watch.netlify.app`. |
| `ODSAY_REFERER` | Optional. The site address sent with ODsay requests; defaults to `https://travel-watch.netlify.app/`. Change it if the site moves. |
| `TRAVELPAYOUTS_TOKEN` | Optional, free. Cached flight fares, which save searches. |
| `RESEND_API_KEY` | Free Resend account (100 emails a day). The default sender, `onboarding@resend.dev`, only delivers to the email address the Resend account was created with, so create the account with the address in `REPORT_EMAIL`. |
| `REPORT_EMAIL` | The address the report goes to. Several addresses can be separated by commas. Set it here, not in the code. |
| `REPORT_FROM` | Optional. A sender on a domain you verified in Resend. |
| `REPORT_ADMIN_TOKEN` | Any long random string. Paste the same string into **Settings → Monthly trip report → Admin token** to change settings or run a report from the app. |

Scheduled functions run only on the published production deploy, not on previews or locally. To test locally, run
`node serve.js` and use **Preview** in the app. The local server keeps report data in `.data/`, which is
git-ignored and never served.

## Known limits

- ODsay's free plan allows 30 calls a day. The report uses at most 28 a day (Korea time), and lookups that
  don't fit continue the next day. The first report also looks up each station once, so it takes about two
  days; later months need about 23 calls and normally finish on report day.
- Train fares are the standard weekend fare from the current timetable, using the cheapest train. The fastest
  train and its fare are noted beside it. Korail discounts are not included. If a route has no fare, the
  report shows the timetable, marked **Timetable only**, with a link to Korail or Kobus.
- Korean data.go.kr keys need a Korean phone number for identity verification, which is why the report uses
  ODsay.
- The guide figures are typical budget amounts, not quotes. Review `GUIDE` in `destinations.mjs` now and then.
  `GUIDE_REVIEWED` records when it was last reviewed.
