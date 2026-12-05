# TravelWatch

A travel price and availability tracker: flights, stays and attraction tickets in one dashboard,
with price history charts, target prices, deal detection and phone push alerts through [ntfy](https://ntfy.sh).

It includes my [Sagrada-Famalia-Tracker](https://github.com/tylerduzcode/Sagrada-Famalia-Tracker):
the same alert rules (`js/sagrada.js` is a port of its `lib.js`) run in the browser against the live
Sagrada Watcher feed, and openings are pushed to the same ntfy topic.

## Live data vs demo data

- **Live:** Sagrada Família ticket availability, read from the public Sagrada Watcher feed.
- **Demo:** every flight, stay and other ticket price is sample data, marked with a dashed **Demo** label.
  New trackers you create also start with sample history, because TravelWatch can't read booking sites yet.
  Hide demo items in **Settings → Data**.

## Features

- **Dashboard:** overview cards, an interactive price chart (history, target, average, lowest, a tinted
  under-target zone, hover and arrow-key readout), and a table of trackers with inline switches.
- **Tracker pages:** photo, dates, room or cabin, nightly price and total, target, lowest, deal status,
  availability, a flexible-dates calendar, a buy-or-wait estimate, and recent price changes.
- **Monitoring and notifications are separate switches.** If you turn notifications off, monitoring keeps
  running and alerts are logged silently.
- **Deals, ticket availability** (a 3-month calendar: click a date to watch it), **trips** (a timeline),
  **budget** (editable), **notifications**, and **settings** (ntfy, browser alerts, quiet hours, check frequency).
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

Then open http://localhost:5173. There are no dependencies to install.

## Deploy

It's a static site. `netlify.toml` publishes the repository root with no build step.

## Credits

Availability data: Sagrada Watcher ([sagradawatcher.com](https://www.sagradawatcher.com/availability)), CC BY 4.0.
It's independent and not affiliated with the Sagrada Família. TravelWatch never books or pays. Buy tickets on the
[official site](https://sagradafamilia.org/en/tickets).
