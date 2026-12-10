# Analytics

The site counts its own visits, with no cookie and no outside service (decision [0009](decisions/0009-own-visit-counter.md)). The privacy page, `/en/privacy` and `/fr/privacy`, tells visitors what is kept.

## What is counted

Each visit is one row of the `visit` table:

| Kind | Path | Counted by | When |
| --- | --- | --- | --- |
| `page` | A public page or a case study, such as `/en/work/brio` | The script of the site | Each page the visitor opens, on the first load and on each click inside the site |
| `cv` | `/en/cv.pdf`, `/fr/cv.pdf` | The script of the site | A click or a middle click on a link to the CV |
| `cv` | `/en/cv.pdf`, `/fr/cv.pdf` | The proxy | The CV opened from outside the site (`Sec-Fetch-Site` is not `same-origin`), such as a link in an email |
| `preview` | A share image, such as `/en/share.png` | The proxy | LinkedIn, Slack, Discord, Teams, WhatsApp, Telegram, Facebook or X reads it to show a link preview |

A row keeps the time, the path without its query string, the host name of the referrer, the name of the previewer for a preview, and the number of the tab and the time zone of the browser for what the script sends. Nothing else.

### The script

`src/components/layout/visit-beacon.tsx`, in the layout of every page, sends `{ path, tabId, referrer, timeZone }` to `/api/visit` with `navigator.sendBeacon`:

- `tabId` is 16 random hexadecimal digits kept in `sessionStorage`, so a new tab gets a new one. It only links the pages of one visit.
- `referrer` is `document.referrer`, sent only with the first page of a load that follows a link from another site (not a reload or a move in the history). That page also draws a new `tabId`, so a visitor who leaves and comes back in the same tab starts a new journey.
- `timeZone` is the IANA time zone of the browser, such as `America/Toronto`, from `Intl.DateTimeFormat().resolvedOptions().timeZone`. It tells roughly where the visitor is, without the IP address. The route drops a value that is not a time zone name, and keeps the visit. A wrong clock setting, a VPN, or a browser setting against fingerprinting, which reports a fake time zone, can make it wrong.

The route refuses with 413 a body with no `Content-Length` or over 1 KB, before reading it. It checks the message with zod, skips robots and paths that are not a page or the CV, saves at most 120 visits a minute (`MAX_BEACONS_PER_MINUTE` in `src/server/stats/beacon.ts`), and answers 204.

Next.js removes its router headers (`rsc`, `next-router-prefetch`) before the proxy runs, so the proxy cannot tell a click on an internal link from a prefetch. That is why the pages are counted by the script.

### Not counted

Visitors without JavaScript, the CV opened from the site without a click (the context menu, or a link dragged to the tab bar), prefetches, robots and scripts (from their user agent), partial downloads of the CV, and every other path. The rules are in `src/server/stats/visit.ts`. Lighthouse runs, such as PageSpeed Insights, can still be counted. Anyone can post a fake visit to `/api/visit`; the limit per minute keeps that noise small.

Each visit is deleted after 90 days (`KEPT_DAYS` in `src/server/stats/record.ts`), at most once a day, when a new visit is saved. In the proxy, a failure to save a visit is logged as `visit_not_counted` and never fails the request.

## Reading the numbers

```sh
pnpm stats                   # the last 30 days, from production on Fly
pnpm stats --days 7          # the last 7 days, from 1 to 90
pnpm stats --csv visits.csv  # every visit of the period, as CSV, times in UTC
pnpm stats --local           # the local database instead of production
```

Production needs `fly` signed in, as for `pnpm content:deploy`. The script runs `dist/stats.mjs` on the Fly machine, built into the image by `pnpm stats:build`, so the first report needs a deploy of this version. Before reading, the script applies the migrations the database does not have yet, as the server does when it starts.

The report lists the pages, the CV downloads, the link previews, the sites the journeys came from, the time zones of the journeys (`Where`), and the latest 20 journeys, with times in Toronto. A journey is the visits of one tab, in order, with its time zone:

```
2026-12-08 14:03  America/Toronto  www.linkedin.com → /en → /en/work/brio → /en/cv.pdf  (4 min)
```

A CV opened from outside the site is a journey of its own. Its time zone is `(unknown)`, since the proxy does not have it.
