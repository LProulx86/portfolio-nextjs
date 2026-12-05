# Performance

The site aims for a Lighthouse performance score of 95 or more on mobile, and 100 for accessibility, best practices and SEO, on the home page and each case study, in both languages.

## Measuring

Lighthouse is not a dependency of the project. Run it once with `pnpm dlx`, against a production build, with its default mobile settings (a slow phone on a slow 4G network, simulated):

```sh
pnpm build
SITE_URL=http://localhost:3419 pnpm start -p 3419
```

Then, in a second terminal:

```sh
pnpm dlx lighthouse@12 http://localhost:3419/en --only-categories=performance,accessibility,best-practices,seo --view
```

Scores move by a point or two from one run to the next: take the median of three runs. The SEO score stays at 66 to 69 while the site sends `noindex` (until the launch, #35).

## Where the time goes

- **Pages:** every public page is served from the cache (see [caching](caching.md)). The server answers in a few milliseconds and never reads the database for a visitor.
- **Content reads:** `pnpm content:measure` times every read of the content against the database of `DATABASE_PATH`. Each one takes less than half a millisecond. Only the warm-up and refreshes run them for pages. The image and CV routes run `getAssetFile` and `getCvFile` on each request.
- **Fonts:** `next/font` serves the three families from the site, with a fallback font adjusted to the same size, so they cause no layout shift. Instrument Serif and IBM Plex Sans are preloaded, since the title and the text of every page use them. IBM Plex Mono is not: it only sets the small labels, and preloading it competed with the font of the title, which delayed the largest paint. Without it, the first paint comes a little later (0.8 s to 1.1 s in the simulation), but the largest paint and the score improve.
- **Images:** the figures of the case studies go through `next/image`, which serves a WebP sized for the screen. SVG files are served as they are. The optimized images are not kept on disk (`isrFlushToDisk: false`), so each new visitor's browser asks the server to resize them once. The browser then keeps them for a year, since their address changes with their file.
- **JavaScript:** about 165 KB, nearly all of it React and Next.js. Most of the page is rendered on the server, and only these components run in the browser:

| Component | Why it runs in the browser |
| --- | --- |
| `LanguageSwitcher` | Reads the current path to link to the same page in the other language. |
| `NavigationLinks` | Reads the current path to mark the current page, and closes the menu when a link is chosen. |
| `CaseStudyContents` | Follows the scroll to mark the current section of a case study. |
| `ErrorMessage` | Its button tries the page again. |
| `src/app/[locale]/error.tsx` | Next.js requires error pages to run in the browser. |
| `src/app/global-error.tsx` | Same, for errors in the layout. |

- **Messages:** only the `error` messages are sent to the browser, for the error pages. The other client components get their texts as props from the server.
