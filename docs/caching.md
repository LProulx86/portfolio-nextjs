# Caching and refreshes

Public pages are served from a cache, so a visitor never waits on the database. Content changes rarely, so nothing expires quickly: a change asks for a refresh.

## How it works

- Every public page is static. `ensureStatic = "navigation"` in `src/app/[locale]/layout.tsx` fails the build when a page under `/en` or `/fr` needs the request, such as its cookies.
- Pages read the content through `@/server/content`. Each read is cached with `"use cache"`, the `max` profile and its tags.
- The build never reads the database. Its pages hold no content, and are replaced when the server starts.
- The cache lives in memory (`isrFlushToDisk: false` in `next.config.ts`). The app user cannot write to `.next` in the Docker image, and an address made up by a visitor leaves no file behind. A restart empties it, and the warm-up fills it again.
- The files (images and CV PDFs) are not in this cache. Their routes send their own cache headers. An image is served at `/media/<sha256>/<slug>.<extension>`, cached for a year: a changed file gets a new address. A CV is served at `/en/cv.pdf` and `/fr/cv.pdf`, an address that stays the same from one version to the next, so it is cached for an hour and checked again with its ETag. `/fr/cv.pdf` serves the English CV while the French one is missing.

## Tags

They are in `src/server/content/tags.ts`.

| Tag | Content |
| --- | --- |
| `content` | Everything |
| `cv` | The CV details |
| `case-studies` | The list of case studies |
| `case-study:<slug>` | One case study and its figures |

## Refresh

`POST /api/refresh` takes `{ "tags": ["case-studies"] }` and the header `Authorization: Bearer <REFRESH_SECRET>`. The site password does not cover it. Without `REFRESH_SECRET`, it refuses every request.

A refresh marks the tags as out of date. The next visit to a page still gets the previous version, and the new one is made in the background. Three things ask for one:

- **The server, when it starts in production** (`src/server/refresh/warm-up.ts`): it refreshes `content`, then requests every public page in both languages, including the page of each published case study. For about a second after a start, a visitor can see a page without its content. Without `REFRESH_SECRET`, it logs `warm_up_skipped` and the pages stay without content.
- **The import script**, with the tags of what it changed. It then requests every public page until its new version is ready, and prints `The site is refreshed.` or the pages that failed. It also requests the page of a case study it just unpublished, until that page answers 404, so no visitor sees it again.
- **`--refresh`**, an option of the import script, for everything.

**Add a new public page to `PAGES`** in `src/server/refresh/refresh-site.ts`. The pages of the case studies are added from the database.

## When a refresh fails

The previous version of the page keeps being served, and `request_failed` is logged. Next.js tries again on the first visit 30 seconds later or more.

The import script and the warm-up see the failure in the headers of the page: the version kept has an `s-maxage` of 30 seconds at most. Next.js does not document this, so the test below checks it. The script names the pages, and the reason is in the app logs. The warm-up tries again for about a minute, then logs `warm_up_failed`.

`revalidateTag` is always called with `"max"`. With `{ expire: 0 }`, a failed refresh answers 500 instead.

## Test

The CI job "Docker image starts" runs `scripts/check-refresh.mjs` inside the image. It imports a case study, changes its title, makes a refresh fail, restarts the server, and checks the home page, the work page and the page of the case study each time. It writes to the database, so it only runs on an empty one.
