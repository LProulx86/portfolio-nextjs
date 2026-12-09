# Laurent Proulx, portfolio

[![CI](https://github.com/LProulx86/portfolio-nextjs/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/LProulx86/portfolio-nextjs/actions/workflows/ci.yml)

The source of my personal portfolio. I'm a full-stack developer based in Québec with more than four years of experience, and my recent work has been on e-learning platforms. The portfolio is a single Next.js application: it renders the pages and reads the content from a SQLite database on the server. It is available in English and French, and it is built in the open: the issues, pull requests and decision records in this repository are part of the portfolio.

> **Status: v0.1.0, public.** The site is live at [lproulx.ca](https://lproulx.ca), in English and French, with three case studies and the CV. It is checked by CI on every pull request and deployed from `main`. The admin and the contact form come in v0.2.

| Home | Case study |
| --- | --- |
| ![The home page on a desktop screen](docs/screenshots/home-desktop.png) | ![A case study on a phone](docs/screenshots/case-study-phone.png) |

## Why this repository exists

**To show work I can't show elsewhere.** The site describes my client work through case studies (the problem, my role, the technical choices, the result). Projects that are public are named and described in detail. The most recent one is not public yet, so it is anonymized, with generic diagrams instead of screenshots.

**To show a complete system, not only a front end.** The content is not in the code. It lives in a database, in both languages, and the app reads it on the server, validates it, caches the pages and refreshes them when the content changes. The schema, the migrations, the data access, the import, the cache and its refreshes are all in this repository, and the admin with its authentication comes next.

**To show how I work with Next.js.** My professional front-end experience is in Vue.js and Angular, alongside TypeScript, Node.js, Java and SQL. I haven't shipped Next.js for a client, so instead of just saying I can, I'm building this with it and keeping the whole process visible. It uses Next.js as a full-stack framework: server components that read the database directly, server actions for writes, and pages cached and refreshed on demand.

## Architecture

```
               Next.js app (App Router, TypeScript)
browser  -->   src/app/              pages, layouts, components, interface strings
               src/server/content/   server-only reads: published content, language fallback
               src/server/actions/   writes: admin editing, contact form (v0.2)
                     |
                     v
               SQLite file (Drizzle ORM, versioned SQL migrations)
               content (revisions and messages in v0.2)
```

The code is the structure, and the database holds the case studies and the CV, the content that changes without a deploy. The code owns routing, layout, components, the theme, the interface strings and the texts written once (the personal details, the home and about texts, the skills), in both languages. Every text is plain text: HTML gives the structure and CSS the style. Pages are served from the cache and refreshed on demand, so visitors never wait on a query, and a failed refresh keeps the last good version.

There is no separate API: the app is the only consumer of its data, so a REST layer between the pages and the database would add a second deploy and a contract to keep in sync without serving anyone.

The case studies and the CV are not stored in this repository. They live in the database and are loaded from a private folder.

## What the site contains

- A home page: who I am, what I build, and where to find me.
- Three case studies, with a fourth later.
- An about page with a skills section.
- My CV as a PDF, in both languages.
- `/llms.txt`, a short summary of the site for AI tools.

Planned for v0.2: a contact form, and an admin area, for me only, to edit the content and read messages.

Everything public is available in English and French, with a language switcher on every page. English is the default.

Nothing confidential goes on the site. A client or project is named only when the project is public, and even then only public facts and my own work are described.

## Roadmap

| Milestone | Goal | State |
| --- | --- | --- |
| Foundations | Decisions, scaffold, CI, local environment, deployment | Done |
| v0.1 Public site | Database and data layer, a site that renders them in English and French, three case studies, CV. Accessible, fast, secure, public | Done, released as v0.1.0 |
| v0.2 Write side and polish | Admin login, content editing, contact form and inbox, backups, themes, motion, automated tests, share images | Not started |
| Later | Fourth case study, a "how this site is built" page, analytics decision | Not started |

The full breakdown is in [docs/issue-plan.md](docs/issue-plan.md). Live status is on the [milestones](https://github.com/LProulx86/portfolio-nextjs/milestones) and [issues](https://github.com/LProulx86/portfolio-nextjs/issues) pages.

## Stack

| Choice | Role | State |
| --- | --- | --- |
| Next.js (App Router, Cache Components), TypeScript, Tailwind CSS | The whole app: pages, server-side data access, and later server actions for the admin and the contact form | In place |
| SQLite with Drizzle ORM | Content and messages in a single database file, with versioned SQL migrations generated by Drizzle Kit | In place |
| zod | Validation of the import file, of every route handler input, and of the content the pages receive | In place |
| pnpm | Package manager and scripts | In place |
| English and French | Locale route segment, interface strings in typed message files with next-intl, content translations in the database | In place |
| GitHub Actions | Format, lint, typecheck, tests, migration check, build and dependency audit on every pull request | In place |
| Fly.io | The app and its database file on a persistent volume, in Toronto, with a Docker image, deployed from `main` by GitHub Actions. See decisions [0006](docs/decisions/0006-hosting-and-domain.md) and [0007](docs/decisions/0007-single-site-until-public.md) | In place |

## How the work is organized

- Every change starts as an issue, and every pull request closes one.
- Branches are named `POR-<issue number>_<short-name>`, for example `POR-21_case-study-page`. The workflow is described in [docs/workflow.md](docs/workflow.md).
- Commits follow [Conventional Commits](https://www.conventionalcommits.org/), and pull requests are squash merged.
- Choices with real alternatives are recorded as short decision records in `docs/decisions/`, so the reasoning stays next to the code.
- Issues, pull requests, commits and documentation are in English. Only the French site content is in French.

## Quality bar

- **Accessibility:** WCAG 2.2 AA, full keyboard use, correct language attributes, a screen reader check in both languages, and respect for reduced motion. `pnpm a11y:check` runs axe on every page, and finds no serious or critical issue. See [accessibility](docs/accessibility.md).
- **Responsive:** fully responsive and built mobile first. Every page, the admin included, works from 320px wide phones to large desktop screens, in portrait and landscape, with no horizontal scrolling, touch targets of at least 44 by 44 pixels, and the longer French text in mind. Checked on a real iPhone (Safari) and Android phone (Chrome) before going public.
- **Performance:** Lighthouse on mobile scores 95 or more for performance, and 100 for accessibility and best practices, on every page in both languages. Pages are served from the cache. See [performance](docs/performance.md).
- **Server quality:** integration tests against a real SQLite database, every server action and route handler validating its input and checking permissions, and a security baseline (rate limits, security headers, no database code in the browser bundle, no secrets in code).
- **Resilience:** a failed refresh keeps serving the last good version of a page. The content comes from a private folder, and can be imported again at any time. Backups with a tested restore come in v0.2, with the first data that exists only in the database.
- **Writing:** plain English and plain French, written or reviewed by me, concrete rather than inflated.

## Repository layout

```
src/app/             routes, layouts and pages, under a locale segment
src/components/      interface components, by domain: layout, case-study, home, about, ui
src/server/db/       Drizzle schema and database client
src/server/content/  server-only content reads, validated with zod
src/server/import/   the content import
src/server/refresh/  page refreshes and the warm-up, see docs/caching.md
src/server/og/       the generated share images and icons
src/server/stats/    the visit counter and its report
src/server/llms/     llms.txt
src/server/security/ security headers and request IDs
src/i18n/            languages, browser language, date and number formats
src/messages/        interface strings, English and French
drizzle/             generated SQL migrations
scripts/             content import and deploy, checks, fake sample content
docs/                issue plan, decision records, content, caching, SEO, security, accessibility, performance, motion, analytics, launch, release notes
.github/             issue and pull request templates, workflows
```

## Run it locally

You need Node.js 26 (the version is in `.nvmrc`) and Corepack. No database server is needed: the database is a SQLite file.

```sh
npm install -g corepack   # Node.js 25 and later no longer include Corepack
corepack enable           # pnpm then follows the version in package.json
git clone https://github.com/LProulx86/portfolio-nextjs.git
cd portfolio-nextjs
pnpm install
git config core.hooksPath .githooks   # refuses commits and pushes on main
cp .env.example .env
pnpm dev
```

The app opens on [http://localhost:3000](http://localhost:3000). On start, it creates the SQLite file named in `.env` (`data/local.db` by default) and applies the migrations. The file is ignored by git.

The database starts empty. Run `pnpm content:sample` to fill it with fake sample content.

| Command | What it does |
| --- | --- |
| `pnpm dev` | Starts the app in development mode |
| `pnpm test` | Runs the tests, each on its own temporary database |
| `pnpm lint`, `pnpm typecheck`, `pnpm format` | Checks and formats the code |
| `pnpm build`, `pnpm start` | Builds and runs the production version |
| `pnpm db:generate` | Writes a new migration in `drizzle/` after a schema change |
| `pnpm db:migrate` | Applies the migrations to the local database |
| `pnpm db:reset` | Deletes the local database and recreates it from the migrations |
| `pnpm content:sample` | Loads the fake sample content into the local database |
| `pnpm content:import` | Imports the content folder named by `CONTENT_DIR`, see [content import](docs/content-import.md). Add `--dry-run` to see what would change |
| `pnpm content:deploy` | Imports the content folder into production on Fly, after a dry run and a confirmation |
| `pnpm stats` | Prints the visits of the last 30 days in production, see [analytics](docs/analytics.md) |
| `pnpm content:measure` | Times every content read against the local database |
| `pnpm a11y:check` | Runs axe on every page of a running server, see [accessibility](docs/accessibility.md) |

## Licence

The code in this repository is under the [MIT licence](LICENSE). The site content (texts, case studies, CV) is not in this repository and stays all rights reserved. The reasoning is in [decision 0001](docs/decisions/0001-licence.md).

## Contact

- Email: [proulx.laurent@gmail.com](mailto:proulx.laurent@gmail.com)
- GitHub: [LProulx86](https://github.com/LProulx86)
