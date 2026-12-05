# SEO and metadata

Every public page describes itself to search engines and to the apps where a link is shared.

## The site address

`SITE_URL` is the public address of the site, an origin without a path, such as `https://example.com`. Canonical links, language links, the sitemap, Open Graph and the `Person` data are built from it.

- Locally, it is `http://localhost:3000`, the default when it is not set.
- On Fly, it is in `fly.toml`: the domain of the site.
- A production server refuses to start when it is missing, invalid or has a path (`src/instrumentation.ts`), so such a deploy never takes traffic.
- The Docker build has no `SITE_URL`, so the pages it builds point to `localhost`. The warm-up replaces them about a second after a start, the same window as the pages without content ([caching](caching.md)).

## What each page has

`pageMetadata` in `src/i18n/page-metadata.ts` builds, for each page:

- its translated title and description, from the messages or from the case study in the database;
- its canonical address, in its own language;
- its language links: `en`, `fr`, and `x-default`, the path without a language, which sends the visitor to the language of their browser;
- its Open Graph and Twitter tags, with a large card and the share image of its language.

**A new public page calls `pageMetadata`**, and is added to `PUBLIC_PAGES` in `src/i18n/locales.ts`, which the sitemap and the refresh both read.

## Generated images

Next.js draws them with `next/og`, in Instrument Serif and IBM Plex Mono. The TTF files are in `assets/fonts/`, with their OFL licence, because `next/og` does not read the woff2 files of `next/font`. `next/og` does not read `oklch` either, so the colours are repeated in hex in `src/server/og/brand.ts`.

| File | Address | What it draws |
| --- | --- | --- |
| `src/app/[locale]/share.png/route.tsx` | `/en/share.png`, `/fr/share.png` | The share image of every page: my name, what I do and where, 1200 × 630 |
| `src/app/icon.tsx` | `/icon` | The favicon: the LP monogram, 48 × 48 |
| `src/app/apple-icon.tsx` | `/apple-icon` | The iPhone home screen icon, 180 × 180 |

Each image is drawn once per server, kept in memory, and cached for a day by the browser (`src/server/og/png-response.ts`). The share image is a plain route rather than an `opengraph-image` file: that file only reaches the pages of its own folder, and its route cannot read the language through `next-intl`. An image per page comes later (issue #46).

## Sitemap, robots and Person data

- `/sitemap.xml` lists every public page in both languages, with its language links. It reads the published case studies on each request.
- `robots.txt` lets every crawler, AI crawlers included, read the pages, keeps them out of `/api/`, and gives the sitemap address. It reads `SITE_URL` on each request, like the sitemap.
- `/llms.txt` gives AI tools a short Markdown summary of the site, in both languages (`src/app/llms.txt/route.ts`): who I am, the pages, the published case studies and the CV.
- The home page has `Person` data in JSON-LD (`src/components/home/person-data.tsx`): my name, my title, Québec, my languages, GitHub and LinkedIn. No email and no phone number.
