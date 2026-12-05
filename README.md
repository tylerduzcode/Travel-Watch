# TravelWatch

A travel price and availability tracker: flights, stays and attraction tickets in one dashboard,
with price history charts, target prices, deal detection and phone push alerts through [ntfy](https://ntfy.sh).

It includes my [Sagrada-Famalia-Tracker](https://github.com/tylerduzcode/Sagrada-Famalia-Tracker):
the same alert rules (`js/sagrada.js` is a port of its `lib.js`) run in the browser against the live
Sagrada Watcher feed, and openings are pushed to the same ntfy topic.

## Live data vs demo data

Every price carries a label: **Live** (a real provider, just now), **Cached** (a provider's stored price or a
search from the last 30 minutes), **Manual** (you logged it), **Info only** (real place data, no price) or **Demo**
(sample data from fictional operators). Demo results appear only when no real provider returns anything.

Works with no keys at all:

- **Trains and buses:** live timetables from [Transitous](https://transitous.org). Fares are on the operator's site,
  so you can log the fare you see and TravelWatch tracks it from there.
- **Attractions:** real places, photos and official websites from Wikipedia and Wikidata.
- **Sagrada Família:** live ticket availability from the Sagrada Watcher feed.

Add a free [SerpApi](https://serpapi.com/pricing) key for live Google Flights prices and Google Hotels prices,
including **the photos Google shows for each hostel or hotel**. See [PROVIDERS.md](PROVIDERS.md) for every provider,
what it costs, and how to add keys.

## Features

- **Search:** flights (round trip, one way or multi-city with up to 5 flights; flexible dates with a cheapest-days strip; Google price insights),
  trains, buses, stays (hostel, hotel, dorm, private room, photo gallery) and attractions, with filters and sorting
  by cheapest, fastest, earliest, latest, rating and total. **Track price** on any result sets a target, a maximum,
  monitoring and notifications, and adds it to a trip.
- **Dashboard:** overview cards, an interactive price chart (history, target, average, lowest, a tinted
  under-target zone, hover and arrow-key readout), and a table of trackers with inline switches.
- **Tracker pages:** photo, dates, room or cabin, nightly price and total, target, lowest, deal status,
  availability, a flexible-dates calendar, a buy-or-wait estimate, and recent price changes.
- **Monitoring and notifications are separate switches.** If you turn notifications off, monitoring keeps
  running and alerts are logged silently.
- **Deals, ticket availability** (a 3-month calendar: click a date to watch it), **trips** (a timeline),
  **budget** (editable), **notifications**, and **settings** (ntfy, browser alerts, quiet hours, check frequency).
- **Monthly trip report:** on the 1st of each month (from February 2027) a scheduled function researches
  trips from Seoul by train, express bus and flight. It covers hostels, food and sights, ranks 14–20
  destinations and emails the best deals. From July 2027 it switches to one- and two-week vacations from
  Minneapolis across the Americas, cheapest first, leaving out places already visited. Configure it in **Settings → Monthly trip report**; see [REPORT.md](REPORT.md).
- Works on desktop and phones, with bottom tabs and a quick strip of active trackers on mobile. Supports light and dark themes.

## Push notifications (ntfy)

1. Install the ntfy app on your phone and subscribe to a long, random topic name.
2. In TravelWatch, go to **Settings → Phone push**, enter the topic (or click **Generate**), save, then click **Send test push**.

The topic is stored only in your browser. TravelWatch checks while it's open. If you want alerts while it's closed,
deploy the Cloudflare worker from Sagrada-Famalia-Tracker with the same topic.

## Run locally

```
node serve.js
```

Then open http://localhost:5173. There are no dependencies to install locally. (`package.json` lists
`@netlify/blobs`, which Netlify installs for the monthly report's storage.)

## Deploy

`netlify.toml` publishes the repository root with no build step and deploys the provider proxy in
`netlify/functions`, including the scheduled monthly report. Add API keys as environment variables in Netlify (see [PROVIDERS.md](PROVIDERS.md)).
Locally, `node serve.js` runs the same function and reads keys from `.env`.

## Credits

Availability data: Sagrada Watcher ([sagradawatcher.com](https://www.sagradawatcher.com/availability)), CC BY 4.0.
It's independent and not affiliated with the Sagrada Família. TravelWatch never books or pays. Buy tickets on the
[official site](https://sagradafamilia.org/en/tickets).

Timetables: [Transitous](https://transitous.org/sources/) and its open data sources. Attraction text and photos: Wikipedia, Wikidata and Wikimedia Commons, under their licences.
