# 0009. An own visit counter, no outside analytics

- **Status:** Accepted
- **Date:** 2026-12-08
- **Issue:** #49

## Context

The site is public, and I now send its address with job applications. I want to know which pages are read, whether the CV is downloaded, and whether a link to the site is shared after I send it. The site loads no third party script, its Content Security Policy allows only its own origin, and Quebec's Law 25 asks for consent before tracking that identifies a person.

## Options

### A. No analytics

Nothing to build or explain. It answers none of the questions above.

### B. A hosted service without cookies (Umami, GoatCounter, Plausible)

A ready dashboard and no consent banner. It adds a third party script and its origin to the Content Security Policy, ad blockers hide part of the visits, it cannot see a PDF download, and Plausible has a monthly cost.

### C. Full analytics (Google Analytics or the like)

Detailed reports. It sets cookies, so it needs a consent banner, and it costs performance. Far more than a portfolio needs.

### D. An own counter on the server

A small script of the site sends each page and each click on the CV to `/api/visit`, with a random number kept in `sessionStorage` until the tab closes, so the pages of one visit can be read in order. The proxy counts the CV opened from outside the site and the link previews. Everything goes to a `visit` table of the SQLite database, and `pnpm stats` prints a report. No cookie, no outside service, and the PDF downloads are counted. It needs a robot filter, which stays approximate, and has no dashboard.

## Decision

Option D. It answers the three questions, and the path of each visit through the site, without changing the Content Security Policy or sending anything elsewhere.

## Consequences

- A visit keeps only its time, its path, the host name of the referrer, the random number of its tab and, for a link preview, the name of the service. No IP address, no user agent, nothing that lasts past the tab. Each visit is deleted after 90 days.
- The privacy page in both languages tells what is kept, and the footer links to it.
- The numbers are read in the terminal, with `pnpm stats` (docs/analytics.md). A page with charts could read the same table later.
- The pages are counted by the script, because Next.js hides from the proxy whether a request is a click on an internal link or a prefetch. A visitor without JavaScript is not counted, and anyone can send a fake visit to `/api/visit`. A limit of visits per minute keeps that noise, and the size of the table, small.
- Robots that pass as browsers are counted, so the numbers are a trend, not an exact count.
- I would revisit it if I need numbers I cannot read from one table, such as visits per person.
