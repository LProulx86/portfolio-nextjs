# Issue plan

This is the plan for the GitHub backlog. It is written before any code on purpose: the backlog is the first piece of work in this repository, and the path from this plan to a public site should be readable in the issues and pull requests that follow.

Once the issues exist on GitHub, they are the source of truth. This file then stays as a record of the original plan.

## Architecture in one picture

```
               Next.js app (App Router, TypeScript)
browser  -->   src/app/              pages, layouts, components, interface strings
               src/server/content/   server-only reads: published content, language fallback
               src/server/actions/   writes: admin editing, contact form
                     |
                     v
               SQLite file (Drizzle ORM, versioned SQL migrations)
               content, revisions, messages
```

The principle: **the code is the structure, and the database holds the content.**

- **In the code:** routing, layouts, components, theme, the UI strings (navigation, buttons, error messages), the texts written once (the personal details, the home and about texts, the skills), the schema and the queries.
- **In the database:** the content that changes without a deploy. The case studies with their images, the CV and, later, the contact messages. All of it exists in English and French, as plain text ([decision 0008](decisions/0008-plain-text-and-case-studies-only.md)).
- **One app, no separate API:** server components read the database through a server-only data layer, server actions handle writes, and route handlers exist only where a URL is needed.
- **Resilience:** pages are served from the cache and refreshed on demand. If a refresh fails, the last good version keeps being served.
- **Public repository:** the case studies and the CV never live in it. Drafts, unapproved details and the import file stay outside the repository.

## How the backlog works

- **One issue per change.** If an issue needs more than a few days of work, it gets split.
- **Branches** are named `POR-<issue number>_<short-name>`, for example `POR-21_case-study-page` or `POR-24_case-study-a`. `POR` stands for "portfolio".
- **Pull requests** close their issue (`Closes #12`), stay small enough to review in one sitting, and include a preview link plus screenshots for anything visible.
- **Commits** follow Conventional Commits: `feat`, `fix`, `docs`, `content`, `chore`, `ci`, `perf`, `test`, `refactor`. `content` is a project addition for copy and case studies. Pull requests are squash merged, so `main` reads like a changelog.
- **Decisions** that have real alternatives get a `decision` issue and a short record in `docs/decisions/` (context, options, decision, consequences). The pull request that adds the record closes the issue.
- **Responsive by default:** the site is mobile first and must be fully responsive. Every visible change is checked at 320px, 768px and 1280px wide, in both languages, and its pull request includes mobile and desktop screenshots. Page issues do not repeat this rule: it applies to all of them, the admin included.
- **Data changes** start in the Drizzle schema and the zod schemas. The migration, the data layer and the pages follow from there.
- **Language of the repository:** the site is available in English and French, but issues, pull requests, commits and documentation are written in English.
- **Creating the issues:** the issues were first created from an earlier version of this plan, with a separate API. `scripts/github/sync-issues.mjs` brings GitHub in line with this file: labels, milestones, and the title, body, labels and milestone of each issue, by number. Issues that no longer exist in the plan are closed as not planned. The issue numbers then match the numbers below, and the "Depends on" lines stay correct.

## Labels

| Label | Use |
| --- | --- |
| `web` | Pages, components and interface |
| `server` | Database, data layer, server actions and route handlers |
| `infra` | Hosting, CI, environments, backups |
| `feat` | New page, action, component or behavior |
| `content` | Texts, case studies, CV, translations |
| `design` | Visual design, tokens, motion |
| `a11y` | Accessibility work |
| `perf` | Performance work |
| `security` | Security work |
| `docs` | Documentation |
| `chore` | Tooling, setup, housekeeping |
| `test` | Automated tests |
| `decision` | A choice between alternatives, recorded as an ADR |
| `needs-input` | Cannot be finished from code alone: needs facts, approval or an account from me |
| `blocked` | Waiting on another issue or an outside answer |

## Milestones

| Milestone | Goal |
| --- | --- |
| Foundations | Decisions, scaffold, CI, local environment, deployment |
| v0.1 Public site | Database and data layer, a site that renders them in English and French, three case studies, CV. Accessible, fast, secure, public |
| v0.2 Write side and polish | Admin login, content editing, contact form and inbox, themes, motion, automated tests, share images |
| Later | Fourth case study, "how this site is built" page, analytics decision |

## Order of work

The per-issue "Depends on" lines are the authoritative version. This diagram is the overview.

```mermaid
flowchart LR
  A["3 Architecture, 4 Content model, 5 Languages"] --> S["9 Scaffold"]
  S --> CI["10 CI"]
  S --> DEV["11 Local environment"]
  H["7 Hosting"] --> DEP["12 Deploy and previews"]
  CI --> DEP
  DEV --> DB["13 Schema and migrations"]
  DB --> DATA["14 Data layer, 15 Import, 16 Security"]
  S --> WEB["17 i18n, 18 Layout"]
  DATA --> CACHE["19 Caching and revalidation"]
  WEB --> PAGES["20 to 22 Pages"]
  DATA --> PAGES
  R["8 Content rules"] --> CONT["23 to 28 Content in English and French"]
  DATA --> CONT
  PAGES --> Q["31 SEO, 32 Accessibility, 33 Performance"]
  CONT --> Q
  CACHE --> Q
  X["29 CV, 30 GitHub profile"] --> LA
  Q --> LA["35 Going public v0.1.0"]
  LA --> W["v0.2: 34, 36 to 46 Write side and polish"]
  LA --> LT["Later: 47 to 49"]
```

Issues 2 to 8 are decisions and rules that mostly need my input and block other work, so they start first, in parallel with issue 1.

## Overview

| # | Title | Milestone | Needs input |
| --- | --- | --- | --- |
| 1 | Set up the project workflow | Foundations | |
| 2 | Decision: licence for code and content | Foundations | yes |
| 3 | Decision: architecture and stack | Foundations | yes |
| 4 | Decision: content model and the code/content boundary | Foundations | yes |
| 5 | Decision: languages and i18n approach | Foundations | yes |
| 6 | Decision: visual direction | Foundations | yes |
| 7 | Decision: hosting and domain | Foundations | yes |
| 8 | Write the content rules and settle what can be named | Foundations | yes |
| 9 | Scaffold the Next.js app | Foundations | |
| 10 | Run CI on pull requests | Foundations | |
| 11 | Local development environment | Foundations | |
| 12 | Deploy the app with preview environments | Foundations | yes |
| 13 | Database schema and migrations | v0.1 | |
| 14 | Content data layer | v0.1 | |
| 68 | Clean code pass: JSDoc, comments, names and small functions | v0.1 | |
| 15 | Content import script | v0.1 | yes |
| 16 | Server security baseline | v0.1 | |
| 17 | Internationalization: routing, UI messages and language switcher | v0.1 | |
| 18 | Design tokens and base layout | v0.1 | |
| 19 | Caching, on-demand revalidation and failed refreshes | v0.1 | |
| 20 | Home page | v0.1 | |
| 21 | Case study pages and index | v0.1 | |
| 22 | About and skills pages | v0.1 | |
| 23 | Content: home and about, English | v0.1 | yes |
| 24 | Content: case study A, English | v0.1 | yes |
| 25 | Content: case study B, English | v0.1 | yes |
| 26 | Content: case study C, English | v0.1 | yes |
| 27 | Content: home and about, French | v0.1 | yes |
| 28 | Content: case studies, French | v0.1 | yes |
| 29 | CV as PDF, in both languages | v0.1 | yes |
| 30 | Prepare the GitHub profile | v0.1 | yes |
| 31 | SEO and metadata | v0.1 | |
| 32 | Accessibility pass | v0.1 | |
| 33 | Performance pass | v0.1 | |
| 34 | Database backups and a tested restore | v0.2 | yes |
| 35 | Going public checklist and v0.1.0 | v0.1 | yes |
| 36 | Decision: admin authentication | v0.2 | yes |
| 37 | Admin authentication | v0.2 | yes |
| 38 | Admin write side: server actions and revisions | v0.2 | |
| 39 | Admin interface | v0.2 | |
| 40 | Contact form | v0.2 | yes |
| 41 | Contact inbox in the admin | v0.2 | |
| 42 | Light and dark themes | v0.2 | |
| 43 | Motion | v0.2 | |
| 44 | Lighthouse CI | v0.2 | |
| 45 | Automated accessibility and end-to-end tests | v0.2 | |
| 46 | Share images | v0.2 | |
| 47 | Case study D | Later | yes |
| 48 | "How this site is built" page | Later | yes |
| 49 | Decision: analytics | Later | |

## Issues

### Foundations

#### 1. Set up the project workflow

- **Labels:** `chore`, `docs`
- **Milestone:** Foundations
- **Depends on:** none
- **Why:** every later issue and pull request should have the same shape.
- **Done when:**
  - [ ] The labels and milestones from this plan exist on GitHub.
  - [ ] `.github/ISSUE_TEMPLATE/` has templates for feature, content and decision issues.
  - [ ] `.github/pull_request_template.md` asks for the closed issue, the areas affected, a preview link, mobile and desktop screenshots, and a checklist (checked at 320px, 768px and 1280px, accessibility checked, no private data, plain writing in both languages).
  - [ ] `docs/workflow.md` describes branches, commits and the merge strategy.
  - [ ] `docs/decisions/` has an ADR template and a short note on how to write one.

#### 2. Decision: licence for code and content

- **Labels:** `decision`, `needs-input`
- **Milestone:** Foundations
- **Depends on:** none
- **Context:** a public repository without a licence is "all rights reserved", so nobody can legally reuse the code. The content does not live in the repository, so its terms are a notice on the site rather than a file here.
- **Options:** (A) MIT for the code, all rights reserved for the site content. (B) All rights reserved for everything. (C) MIT for the code and a permissive licence for the content.
- **Suggested default:** A.
- **Done when:**
  - [ ] An ADR records the choice.
  - [ ] `LICENSE` is added.
  - [ ] The wording of the content notice is written, ready for the footer (issue 18).
  - [ ] The licence section of the README matches.

#### 3. Decision: architecture and stack

- **Labels:** `decision`, `needs-input`
- **Milestone:** Foundations
- **Depends on:** none
- **Proposal:**
  - One Next.js app (App Router, TypeScript in strict mode, Tailwind CSS) that does both the pages and the server work. Server components read the database through a server-only data layer, server actions handle writes, and route handlers exist only where a URL is needed: the health check, the CV PDF, the refresh trigger and the sign-in callback.
  - SQLite with Drizzle ORM (`better-sqlite3` driver). The schema is written in TypeScript, and Drizzle Kit generates versioned SQL migrations that are committed and reviewed. The site has one writer (me) and modest read traffic served from the cache, so a database server would be weight without benefit. PostgreSQL stays the path if that changes, and Drizzle keeps the move small.
  - pnpm, and a pinned Node.js LTS version.
- **Questions to settle, with suggested defaults:**
  1. **Validation:** zod schemas are the single source of truth for every input (the import file, each server action, each route handler) and for the content shapes the pages receive. The TypeScript types come from them and from the Drizzle schema.
  2. **Code boundaries:** everything under `src/server/` is server-only (`import "server-only"`). Pages and components call the data layer and never import Drizzle directly. A server action is a public endpoint, so each one validates its input and checks permissions itself.
  3. **Tests:** Vitest, integration tests against a real SQLite database (a fresh migrated file per test run), Playwright later.
- **Deliberately left out:** a separate API service (the app is the only consumer of its data, so a REST layer between the pages and the database would add a network hop, a second deploy and a contract to keep in sync, without serving anyone), a monorepo (one app does not need one), a hosted CMS product (the database and the admin are the content system, and building them is part of the point), GraphQL, and content as files in the repository.
- **Done when:**
  - [ ] An ADR records the choice, the rejected alternatives and what would make me revisit it, for example a second client such as a mobile app, which would bring back a separate API.

#### 4. Decision: content model and the code/content boundary

- **Labels:** `decision`, `docs`, `needs-input`
- **Milestone:** Foundations
- **Depends on:** 3
- **Questions to settle, with suggested defaults:**
  1. **Boundary:** UI strings stay in the code, in message files. Every editorial text lives in the database, including the home intro and the about text.
  2. **Entities:** profile, case study, skill, document (the CV) and, in v0.2, message.
  3. **Format:** text is Markdown, rendered safely, with no raw HTML.
  4. **Languages:** one translation record per language. The slug is the same in both languages. A case study needs English to be published, and French is optional.
  5. **Workflow:** each item is `draft` or `published`. Case studies carry a `disclosure` field (`named` or `anonymized`), set per case study in issue 8.
  6. **Assets:** diagrams are stored as SVG text and the CV PDFs as small binary records in the database, both served with cache headers. No object storage in v0.1.
- **Done when:**
  - [ ] An ADR records the answers.
  - [ ] `docs/content-model.md` describes the entities, fields and rules.

#### 5. Decision: languages and i18n approach

- **Labels:** `decision`, `needs-input`
- **Milestone:** Foundations
- **Depends on:** 3, 4
- **Context:** the site is available in English and French. This shapes routing, the data layer, metadata and tests, so it has to be settled before any page is built.
- **Questions to settle, with suggested defaults:**
  1. **Default language:** English, since it is the main audience.
  2. **URL structure:** both languages prefixed (`/en/...` and `/fr/...`), with the same slugs in both. `/` redirects based on the browser language and falls back to English.
  3. **Language tag:** `fr` for the URL and `<html lang>`, with the text written in Québec French.
  4. **UI strings:** `next-intl` (typed messages, static rendering) or a hand-written `[locale]` segment with typed dictionaries. Suggested: `next-intl`, confirmed by a short spike in issue 17.
  5. **Content in French:** every data layer function takes a locale. If a translation is missing, it returns the English version with `fallback: true`. The page then shows a visible notice in French ("Cette page est disponible en anglais seulement"). The goal when the site goes public is no fallbacks.
  6. **Remembering the choice:** no cookie. The URL is the source of truth.
- **Done when:**
  - [ ] An ADR records the answers and the rejected alternatives.
  - [ ] Issues 8 and 13 are adjusted if the answers change anything.

#### 6. Decision: visual direction

- **Labels:** `decision`, `design`, `needs-input`
- **Milestone:** Foundations
- **Depends on:** none
- **Options:** (A) Sober and clear, with typography and spacing doing the work. (B) More visual, with animation as a main feature.
- **Mockup:** `docs/design portfolio.html` shows the home page and a case study page, on desktop and mobile. It sets the layout and where each element goes. Its text is placeholder and is not kept in sync with the content.
- **Suggested default:** A as the base, plus a few deliberate moments of motion. The case studies are the content, and motion must not cost readability, speed or accessibility. French text is usually longer than English, so layouts must be checked with both.
- **Done when:**
  - [ ] An ADR records the choice.
  - [ ] `docs/design-brief.md` covers typefaces (with full support for French accents), colour roles, spacing and a fluid type scale, the breakpoints and how each layout changes from phone to desktop (mobile first), motion principles (what moves, why, how long, what happens with reduced motion), and two or three reference sites with what is taken from each.

#### 7. Decision: hosting and domain

- **Labels:** `decision`, `infra`, `needs-input`
- **Milestone:** Foundations
- **Depends on:** 3
- **Context:** the app and its database file live together. With a local SQLite file, Next.js runs as a Node.js server and the file sits on a persistent disk (a volume) that survives deploys and restarts. Serverless hosts with an ephemeral filesystem cannot keep the file.
- **Options:**
  - (A) One host that runs a Node.js server with a persistent volume, for example Fly.io, Railway or Render. One deploy, one database file, no other service.
  - (B) Vercel or Cloudflare for the app, with the database moved to a hosted SQLite service such as Turso (libSQL), which Drizzle supports. This brings managed previews, but adds a second service and a network hop to every query. Vercel Hobby's terms also limit it to personal non-commercial use.
- **Suggested default:** A. Compare a few hosts on price, persistent volumes, sleeping or cold starts, backups, a region close to Canada, migrations on deploy, preview environments per pull request, and logs. Their current plans must be checked at decision time.
- **Domain:** the link that is shared must stay valid for a long time, so a domain of my own should be bought before going public. Default host subdomains are fine for previews only.
- **Done when:**
  - [ ] An ADR records the choices, the monthly cost and the domain plan.
  - [ ] The accounts exist.

#### 8. Write the content rules and settle what can be named

- **Labels:** `docs`, `decision`, `needs-input`
- **Milestone:** Foundations
- **Depends on:** 4, 5
- **Why:** client work is confidential. The rules must exist before the first case study is written.
- **Disclosure per case study (settled):** I am not asking my employer for approval. What can be named depends on whether the project is public:
  - Case study A (learning platform plugin) is my most recent project and is still in its final phase. It is `anonymized`: no client, no project name, no figures.
  - Case study B (Brio, Université Laval) and case study C (Praxar) are public projects. They are `named`, and can be described in more detail.
- **Done when:**
  - [ ] `docs/content-rules.md` states: no confidential data; anonymized diagrams instead of screenshots for anonymized projects; only claim real experience; concrete wording, no long dashes; no personal phone number.
  - [ ] It defines what a `named` case study may contain: what is publicly visible about the project, and my own role, choices and results. Code, internal documentation, unpublished figures and screenshots of non-public screens stay out.
  - [ ] It defines what an `anonymized` case study may contain: nothing that identifies the client or the project, and no more detail than my CV already gives.
  - [ ] The same file says where the source content lives: in a private place outside this repository, never committed. Only fake sample content is committed.
  - [ ] It covers French: the same style rules apply, the text follows Québec typography conventions (checked against the guidance of the Office québécois de la langue française), and every French text is written or reviewed by me, with no unreviewed machine translation.
  - [ ] The `disclosure` value of each case study matches the list above.
  - [ ] Before writing issues 24 to 26, I have reread the confidentiality clause of my employment contract.

#### 9. Scaffold the Next.js app

- **Labels:** `chore`, `web`, `server`
- **Milestone:** Foundations
- **Depends on:** 3
- **Note:** the repository already has a `README.md` and a `.gitignore`. Scaffold in a scratch folder and copy the result in, so the README is not overwritten. Enable pnpm with Corepack.
- **Done when:**
  - [ ] One Next.js app with the App Router, a `src/` directory, strict TypeScript and Tailwind CSS, with the default starter page and assets removed.
  - [ ] Drizzle ORM, Drizzle Kit and `better-sqlite3` are installed, with a `drizzle.config.ts` and an empty schema in `src/server/db/`.
  - [ ] A test opens a SQLite file through the database client and runs a query. The `/api/health` route handler comes with the deploy, in issue 12, where Fly uses it.
  - [ ] ESLint and Prettier are set up.
  - [ ] `.nvmrc` and `engines` pin the Node.js version.
  - [ ] Scripts exist for `dev`, `build`, `lint`, `typecheck`, `test`, `format`, `db:generate` and `db:migrate`.

#### 10. Run CI on pull requests

- **Labels:** `chore`, `infra`
- **Milestone:** Foundations
- **Depends on:** 9
- **Note:** making the check required on `main` needs branch protection, which GitHub Free does not offer on a private repository. It moves to issue 35, when the repository goes public.
- **Done when:**
  - [ ] A GitHub Actions workflow runs install (cached), format check, lint, typecheck, test and build on pull requests and on `main`.
  - [ ] Tests run against a SQLite file created and migrated by the test setup, with no database service.
  - [ ] CI fails if the Drizzle schema has changed without a generated migration (running `db:generate` must produce no new file).
  - [ ] A dependency audit step reports known vulnerabilities, and fails on high and critical ones in production dependencies.
  - [ ] The README shows the status badge.

#### 11. Local development environment

- **Labels:** `chore`, `infra`, `docs`
- **Milestone:** Foundations
- **Depends on:** 9
- **Note:** there are no tables before issue 13 and no content format before issue 15, so loading fake sample content moves to issue 15.
- **Done when:**
  - [ ] The app opens its local SQLite file from a path in `.env`, and the file is ignored by git.
  - [ ] `.env.example` documents every variable.
  - [ ] `pnpm dev` starts the app.
  - [ ] Scripts exist for running migrations and resetting the local database, and the app applies the migrations when it starts.
  - [ ] The README "Run it locally" section is real, and I have checked it from a fresh clone.

#### 12. Deploy the app

- **Labels:** `infra`, `needs-input`
- **Milestone:** Foundations
- **Depends on:** 7, 10, 11
- **Note:** the scaffold from issue 9 is enough to start. The site keeps its database file on a persistent volume. Previews per pull request are left out for now: one site, deployed from `main` and behind a password, is the test site until it goes public (decision 0007).
- **Done when:**
  - [ ] The repository is connected to the chosen host, and the app runs there over HTTPS.
  - [ ] A `/api/health` route handler runs a query on the database, and answers 503 if it fails. Fly checks it after each deploy and sends no traffic to a version that fails it.
  - [ ] The production database file is on a persistent volume and survives a redeploy.
  - [ ] Migrations run on deploy, before the new version takes traffic.
  - [ ] Every page except `/api/health` asks for a password, set as Fly secrets, until the site goes public (decision 0007).
  - [ ] `main` deploys to the production URL.
  - [ ] Secrets come from environment variables only.
  - [ ] Logs are readable.
  - [ ] The site is served with `noindex` and without links shared anywhere, until the going public issue removes it.
  - [ ] The README links to the live site.

### v0.1 Public site

#### 13. Database schema and migrations

- **Labels:** `server`, `feat`
- **Milestone:** v0.1 Public site
- **Depends on:** 4, 5, 11
- **Done when:**
  - [ ] The schema is defined with Drizzle in `src/server/db/`, and Drizzle Kit generates the SQL migrations, which are committed.
  - [ ] Foreign keys are enforced (`PRAGMA foreign_keys = ON`) and WAL mode is enabled on every connection.
  - [ ] Versioned migrations create the tables for profile, case studies, skills, assets and documents, each with per-language translations. Images and PDFs are stored in the database (decision 0003).
  - [ ] The schema enforces the rules from issue 4: draft or published, the `disclosure` field, and English required to publish. Rules on one row are CHECK constraints, and rules across two tables are triggers in a hand-written migration.
  - [ ] Tests try to write invalid data and check that the database refuses it.
  - [ ] Migrations run forward from an empty database in CI.

#### 14. Content data layer

- **Labels:** `server`, `feat`
- **Milestone:** v0.1 Public site
- **Depends on:** 13
- **Done when:**
  - [ ] One server-only module, `src/server/content/`, is the only code that reads content. Pages and components call its functions and never use Drizzle directly, which an ESLint rule enforces.
  - [ ] It provides the profile, the case study list, a case study by slug, the skills and the CV document, each taking a locale.
  - [ ] A case study comes with its figures (texts and dimensions, without the file), and the files of images and CVs are available to the route handlers that will serve them. An image is available only if its case study is published.
  - [ ] Skills are shown once the profile is published.
  - [ ] Only published content is returned.
  - [ ] French falls back to English one field at a time, and the result lists the fields that did in `fallbackFields` (see `docs/content-model.md`).
  - [ ] An unknown slug returns nothing, and the page answers with `notFound()`.
  - [ ] Results are checked with zod schemas, which are also the types the pages use.
  - [ ] Integration tests run against a real migrated SQLite database with fake content, covering drafts, fallbacks and unknown slugs.

#### 68. Clean code pass: JSDoc, comments, names and small functions

- **Labels:** `server`, `docs`
- **Milestone:** v0.1 Public site
- **Depends on:** 14
- **Note:** added after the plan, so its number comes from GitHub. It is done right after 14.
- **Why:** the code should explain itself. Names say what things are, small functions say what they do, and JSDoc states the contract: what a function expects, what it returns, and when it returns `null` or throws. Editors show it on hover and in autocompletion.
- **Done when:**
  - [ ] Every function has a JSDoc block: a one-sentence summary, `@param` for each parameter, `@returns` unless it returns nothing, and `@throws` where it can throw. Types stay in the TypeScript signature. In tests, named helpers are documented, and the callbacks of `describe` and `it` are not.
  - [ ] ESLint fails on a function without JSDoc or with an undocumented parameter (`eslint-plugin-jsdoc`).
  - [ ] Comments are kept only where they explain a reason the code cannot show.
  - [ ] Every name describes itself, with no single-letter identifiers.
  - [ ] Long functions are split into small functions that do one thing. `src/server/content/reader.ts` is split into one file per subject, and `src/server/content/index.ts` keeps the same exports.
  - [ ] Applied migrations in `drizzle/` are not changed.
  - [ ] `docs/workflow.md` states these conventions for new code.
  - [ ] No behaviour change: the tests keep their assertions and pass.

#### 15. Content import script

- **Labels:** `server`, `feat`, `needs-input`
- **Milestone:** v0.1 Public site
- **Depends on:** 8, 13
- **Why:** until the admin exists in v0.2, content gets into the database through this script.
- **Done when:**
  - [ ] The script reads a private content file from a path given by an environment variable.
  - [ ] It validates the file with the zod schemas and upserts in one transaction, without creating duplicates.
  - [ ] A dry-run mode prints what would change, without logging the content itself.
  - [ ] Fake sample content is committed, with a script that loads it into the local database. The real file never is.
  - [ ] `docs/content-import.md` explains the file format and the steps, including how to run it against production.

#### 16. Server security baseline

- **Labels:** `server`, `security`
- **Milestone:** v0.1 Public site
- **Depends on:** 14
- **Done when:**
  - [ ] Every server action and route handler validates its input with zod and checks permissions itself.
  - [ ] Database and secret-handling code is server-only, so importing it from a client component fails the build.
  - [ ] Security headers are set, including a Content Security Policy.
  - [ ] A rate limit and size limits are available for the actions that need them (contact form, sign-in), with a test.
  - [ ] Errors never show stack traces or database messages to visitors.
  - [ ] Logs carry a request ID and never contain secrets or message contents.
  - [ ] Tests cover rejected input.

#### 17. Internationalization: routing, UI messages and language switcher

- **Labels:** `web`, `feat`
- **Milestone:** v0.1 Public site
- **Depends on:** 5, 9
- **Done when:**
  - [ ] A short spike confirms the library choice from issue 5 on the Next.js version in use.
  - [ ] Routes live under a locale segment, and `/` redirects as decided in issue 5.
  - [ ] `<html lang>` is correct for each language.
  - [ ] UI strings (navigation, labels, buttons, 404 page, footer) come from typed message files. A missing key fails the type check or the build.
  - [ ] English and French UI strings are both written, and I have reviewed the French.
  - [ ] A language switcher in the header links to the same page in the other language. It is labelled with each language's own name, carries `lang` and `hreflang` on the link, and works without JavaScript.
  - [ ] Pages stay statically rendered in both languages.
  - [ ] Dates and numbers are formatted per language.

#### 18. Design tokens and base layout

- **Labels:** `web`, `feat`, `design`
- **Milestone:** v0.1 Public site
- **Depends on:** 6, 17
- **Done when:**
  - [ ] Fonts load through `next/font` with no layout shift.
  - [ ] Colour roles are CSS variables mapped into Tailwind, ready for a dark theme.
  - [ ] Type scale, spacing, breakpoints and a page container are defined, mobile first: base styles target phones, and wider layouts are added with `min-width` breakpoints.
  - [ ] Header with navigation and the language switcher, footer with links (GitHub, LinkedIn, email) and the content notice from issue 2.
  - [ ] On small screens the navigation collapses into a menu that works with touch, keyboard and screen readers, and still gives access to every link without JavaScript.
  - [ ] A skip-to-content link and visible focus styles exist.
  - [ ] Touch targets are at least 44 by 44 pixels, and nothing depends on hover.
  - [ ] The layout works from 320px wide to large screens, in portrait and landscape, with no horizontal scrolling, and holds up with the longer French strings.
  - [ ] The viewport and safe areas (notched phones) are handled.

#### 19. Caching, on-demand revalidation and failed refreshes

- **Labels:** `web`, `server`, `feat`, `perf`
- **Milestone:** v0.1 Public site
- **Depends on:** 14, 15
- **Note:** the production database lives on the server's volume, so production builds cannot read it. Pages are rendered on the first request after a deploy and then served from the cache.
- **Done when:**
  - [ ] Public pages are served from the cache, and visitors never wait on a database query.
  - [ ] Content reads are cached and tagged, so one case study can be refreshed without refreshing everything.
  - [ ] A route handler protected by a shared secret triggers the refresh, and the import script calls it after changes. Later, publishing in the admin calls `revalidateTag` directly (issue 38).
  - [ ] A warm-up step after each deploy requests every public page in both languages.
  - [ ] If a refresh fails, the previous version of the page keeps being served and the error is logged.
  - [ ] The flow is tested: change content, trigger, see the page update.

#### 20. Home page

- **Labels:** `web`, `feat`
- **Milestone:** v0.1 Public site
- **Depends on:** 14, 18
- **Done when:**
  - [ ] The page shows who I am, what I build and where I am based, from `src/profile.ts` and the message files.
  - [ ] Links to GitHub, LinkedIn, the CV and email are present. No phone number.
  - [ ] The case studies are reachable from the page.
  - [ ] The core content works without JavaScript.

#### 21. Case study pages and index

- **Labels:** `web`, `feat`, `design`
- **Milestone:** v0.1 Public site
- **Depends on:** 14, 18
- **Done when:**
  - [ ] The case study page has sections for problem, role, technical choices and result, and a metadata block with period, team size, my role and stack.
  - [ ] A `Figure` component requires alt text and supports a caption, for anonymized diagrams. Both come from the database in the page's language.
  - [ ] Long texts are plain text: each paragraph is a `<p>`, with a reading width tuned for long text. Where figures go among the paragraphs is decided here.
  - [ ] Diagrams stay readable on a phone: they scale to the screen and can be opened full size. Wide content such as tables or code scrolls inside its own box, never the whole page.
  - [ ] Previous and next navigation between case studies.
  - [ ] Case studies marked `anonymized` show a short note explaining why details are general.
  - [ ] An entry that fell back to English shows the notice from issue 5.
  - [ ] An index page lists all case studies with title, one-line summary and stack tags, and looks right with one, three and six entries.

#### 22. About and skills pages

- **Labels:** `web`, `feat`
- **Milestone:** v0.1 Public site
- **Depends on:** 14, 18
- **Done when:**
  - [ ] The page renders the about text and the grouped skills from the message files.

#### 23. Content: home and about, English

- **Labels:** `content`, `needs-input`
- **Milestone:** v0.1 Public site
- **Depends on:** 8, 15
- **Done when:**
  - [ ] A short first-person intro and about text are written.
  - [ ] Skills are grouped (for example languages, front end, back end, data and infrastructure, ways of working) and I have signed off on every item.
  - [ ] Nothing claims professional React or Next.js experience. One sentence says that this site is my Next.js work.
  - [ ] Whether to include a photo is decided.
  - [ ] The texts are in the English message file and checked on the site.

#### 24. Content: case study A, English

- **Labels:** `content`, `needs-input`
- **Milestone:** v0.1 Public site
- **Depends on:** 8, 15
- **Title:** Learning platform plugin for recognition of prior learning. Working title.
- **Disclosure:** `anonymized`. This is my most recent project, so no client, no project name and no figures appear, and the diagrams are generic.
- **Known facts:** I was development lead on a team of 2 to 3. It is a learning platform plugin for recognition of prior learning and competencies (RAC). It was built in PHP, my first PHP project. It is in its final phase and not delivered yet.
- **Still needed from me:** the problem and who it is for; why a plugin for that platform; the main technical choices and trade-offs; what leading the team looked like while learning PHP; what the result is so far; dates and delivery status, confirmed before publishing. If it is still not delivered when the site goes public, the text says so plainly.
- **Done when:**
  - [ ] The four sections are written, with at least one anonymized diagram.
  - [ ] The text is proofread and checked against the content rules.
  - [ ] I have confirmed every fact.
  - [ ] The content is imported and checked on a preview.

#### 25. Content: case study B, English

- **Labels:** `content`, `needs-input`
- **Milestone:** v0.1 Public site
- **Depends on:** 8, 15
- **Title:** Brio, the learning platform of Université Laval. Working title.
- **Disclosure:** `named`. The project is public, so the client and the project can be named and described in more detail, within the content rules (no code, internal documentation, unpublished figures or screenshots of non-public screens).
- **Known facts:** several Agile squads on a large learning platform. Front end in Vue.js and TypeScript. Back end in Java with Hibernate and Oracle. AWS S3 and OpenSearch.
- **Still needed from me:** my role and squad; what I built myself; one or two technical problems I worked on, explained simply; the result; which public sources (the public site, announcements) the text can rely on; the screens I can show, if any are public.
- **Done when:** same as issue 24, with real screenshots or diagrams allowed where they show only public screens.

#### 26. Content: case study C, English

- **Labels:** `content`, `needs-input`
- **Milestone:** v0.1 Public site
- **Depends on:** 8, 15
- **Title:** redesigning the administration interfaces of Praxar. Working title.
- **Disclosure:** `named`. Praxar is a public online training site, so it can be named and described in more detail, within the content rules.
- **Known facts:** redesign of the administration interfaces of Praxar, an online training site. Angular and TypeScript on the front end, Java, Hibernate and Oracle on the back end, Docker. Team of 3.
- **Still needed from me:** my role; what was wrong with the old interfaces; the key decisions; the result; whether the administration screens can be shown (they are usually not public, so diagrams or mockups may replace them).
- **Done when:** same as issue 25.

#### 27. Content: home and about, French

- **Labels:** `content`, `needs-input`
- **Milestone:** v0.1 Public site
- **Depends on:** 23
- **Done when:**
  - [ ] The French intro, about text and skill labels are written or reviewed by me, not translated word for word.
  - [ ] They make the same factual claims as the English versions, and nothing more.
  - [ ] The text is proofread and checked against the French section of the content rules.
  - [ ] The texts are in the French message file and checked on the site.

#### 28. Content: case studies, French

- **Labels:** `content`, `needs-input`
- **Milestone:** v0.1 Public site
- **Depends on:** 24, 25, 26
- **Note:** this can be three pull requests, one per case study.
- **Done when:**
  - [ ] Each of the three case studies has a French version with the same `disclosure` value and the same diagrams.
  - [ ] Diagram alt text and captions are translated.
  - [ ] I have confirmed that the facts match the English versions.
  - [ ] The text is proofread and checked against the French section of the content rules.
  - [ ] The content is imported and checked on a preview.

#### 29. CV as PDF, in both languages

- **Labels:** `content`, `needs-input`
- **Milestone:** v0.1 Public site
- **Depends on:** 8, 14
- **Done when:**
  - [ ] The English CV is served by a route handler (for example `/en/cv.pdf`) with cache headers.
  - [ ] A French CV exists and is served the same way. If none exists yet, writing it is part of this issue.
  - [ ] There is no phone number in either PDF's text or metadata.
  - [ ] Each language links to its own CV from the home page and the footer, with a "last updated" date.

#### 30. Prepare the GitHub profile

- **Labels:** `chore`, `needs-input`
- **Milestone:** v0.1 Public site
- **Depends on:** none
- **Why:** people who follow the GitHub link from the site land on my profile, so it should match the site.
- **Done when:**
  - [ ] This repository is pinned.
  - [ ] The profile README (`LProulx86/LProulx86`) is reviewed and updated with a short intro and a link to the site.
  - [ ] My list of public repositories is reviewed. Each one is kept on purpose, archived, or made private.
  - [ ] The description of this repository is corrected.
  - [ ] Bio, location and website link are set.

#### 31. SEO and metadata

- **Labels:** `web`, `feat`
- **Milestone:** v0.1 Public site
- **Depends on:** 17, 20, 21
- **Done when:**
  - [ ] Each page has a unique, translated title and description through the Metadata API, built from the database content.
  - [ ] Canonical URLs, Open Graph and Twitter tags exist, with a default image.
  - [ ] Every page declares its language alternates (`hreflang`, including `x-default`), and the sitemap lists both versions.
  - [ ] `sitemap.xml`, `robots.txt`, favicon and app icons are in place.
  - [ ] The home page includes `Person` structured data.

#### 32. Accessibility pass

- **Labels:** `a11y`, `web`
- **Milestone:** v0.1 Public site
- **Depends on:** 18, 20, 21, 22, 27, 28
- **Done when:**
  - [ ] Landmarks and heading order are correct on every page, in both languages.
  - [ ] Language attributes are right, including on the language switcher links and on any text in the other language.
  - [ ] A keyboard-only walkthrough of every page finds no traps and always shows focus, including the language switcher.
  - [ ] A screen reader check (NVDA) covers the home page and one case study in each language.
  - [ ] axe reports no serious or critical issues.
  - [ ] Colour contrast meets WCAG 2.2 AA.
  - [ ] Text can be enlarged to 200% without loss of content.
  - [ ] Content reflows at 320 CSS pixels wide without horizontal scrolling (WCAG 1.4.10), works in both orientations, and every touch target meets the 44 by 44 pixel goal.
  - [ ] On a phone, the links of the home page hero and of the footer look like buttons (a border, the full touch target visible), and stay `<a>` elements, since they lead somewhere.
  - [ ] A screen reader check on a phone (VoiceOver on iOS or TalkBack on Android) covers the home page and the navigation menu.
  - [ ] Findings and fixes are written up in the pull request.

#### 33. Performance pass

- **Labels:** `perf`, `web`, `server`
- **Milestone:** v0.1 Public site
- **Depends on:** 19, 20, 21, 22, 27, 28
- **Done when:**
  - [ ] Lighthouse on mobile scores 95 or more for performance, and 100 for accessibility, best practices and SEO, on the home page and each case study, in both languages. The numbers are recorded in the pull request.
  - [ ] Public pages are served from the cache, and visitors never wait on a database query.
  - [ ] Images go through `next/image` with proper sizes.
  - [ ] Every client component is listed with the reason it needs to be one.
  - [ ] Fonts and images cause no layout shift.
  - [ ] Only the messages a page needs are sent to the browser.
  - [ ] Query times for the content reads are measured and recorded.

#### 35. Going public checklist and v0.1.0

- **Labels:** `chore`, `docs`, `needs-input`
- **Milestone:** v0.1 Public site
- **Depends on:** all other Foundations and v0.1 issues, and issue 2
- **Done when:**
  - [ ] Every Foundations and v0.1 issue is closed or deliberately moved to a later milestone. If the French content (issues 27 and 28) is not ready, it moves to v0.2 with the fallback notice in place, and going public is not held back.
  - [ ] A proofreading pass checks for natural writing in both languages and searches the repository and the content for long dashes.
  - [ ] A confidentiality review covers every page, image, diagram and PDF, including file metadata, in both languages.
  - [ ] A search confirms there is no phone number anywhere.
  - [ ] Links are checked, a 404 page exists in both languages, and the production domain is final.
  - [ ] Language switching works from every page, and `hreflang` is validated.
  - [ ] Every page is checked on a real iPhone (Safari) and a real Android phone (Chrome), in both languages and both orientations.
  - [ ] In production, the health check, security headers, migrations and the refresh trigger are verified.
  - [ ] The repository is public again, and the CI check is required on `main` through branch protection.
  - [ ] The password and the `noindex` setting are removed together, and only then is the link shared.
  - [ ] `SITE_URL` in `fly.toml` is the domain, and `robots.txt` allows indexing and gives the sitemap address ([SEO](seo.md)).
  - [ ] `/llms.txt` gives AI tools a short Markdown summary of the site, in both languages: who I am, the pages, the published case studies and the CV, read from the database like the sitemap. `robots.txt` lets AI crawlers read the public pages.
  - [ ] The GitHub profile points to the site: this repository is pinned, and the website field and the profile README link to the production domain.
  - [ ] The README is updated: status, live URL, screenshots, real run instructions.
  - [ ] The `v0.1.0` tag and release notes link to the closed issues.

### v0.2 Write side and polish

#### 34. Database backups and a tested restore

- **Labels:** `infra`, `server`, `needs-input`
- **Milestone:** v0.2 Write side and polish
- **Depends on:** 12, 13
- **Why:** the content now lives only in the database.
- **Done when:**
  - [ ] An automated backup runs at least daily, using a consistent SQLite copy (`VACUUM INTO` or the online backup API, or continuous replication such as Litestream), and is stored in a private place outside this repository.
  - [ ] A restore into an empty database has been done and checked.
  - [ ] The steps are in `docs/backups.md`, without any secret.

#### 36. Decision: admin authentication

- **Labels:** `decision`, `security`, `needs-input`
- **Milestone:** v0.2 Write side and polish
- **Depends on:** 3
- **Options:** (A) GitHub OAuth restricted to my account: no passwords to store, and GitHub is only the login provider. (B) Email magic link. (C) Email and password.
- **Suggested default:** A, because it keeps passwords out of the database. The ADR also picks the implementation: Auth.js, or a small hand-written OAuth flow.
- **Done when:**
  - [ ] An ADR records the choice and the threat model in a few lines.

#### 37. Admin authentication

- **Labels:** `web`, `server`, `security`, `feat`, `needs-input`
- **Milestone:** v0.2 Write side and polish
- **Depends on:** 14, 36
- **Done when:**
  - [ ] The login provider app is registered, with secrets only in environment variables.
  - [ ] Only the one allowed account can sign in, identified by its stable ID rather than its display name.
  - [ ] Sessions use secure, HTTP-only cookies with an expiry, and CSRF protection.
  - [ ] Every admin page, server action and route handler checks the session on the server. Middleware alone is not trusted.
  - [ ] Logout works.
  - [ ] Tests confirm that anyone else, and anonymous visitors, are refused.

#### 38. Admin write side: server actions and revisions

- **Labels:** `server`, `feat`
- **Milestone:** v0.2 Write side and polish
- **Depends on:** 13, 37
- **Done when:**
  - [ ] Server actions create, update, delete, publish and unpublish case studies and the CV. Each one checks the session and validates its input with zod.
  - [ ] Each record carries a version number, and saving with a stale version is refused, so two edits cannot overwrite each other.
  - [ ] Every change keeps a revision that can be restored.
  - [ ] Publishing calls `revalidateTag` for the content it changed (issue 19).
  - [ ] Tests cover permissions, validation and conflicts.

#### 39. Admin interface

- **Labels:** `web`, `feat`, `a11y`
- **Milestone:** v0.2 Write side and polish
- **Depends on:** 18, 38
- **Done when:**
  - [ ] A protected area lists content and lets me edit it as plain text with a preview, with a tab per language, and publish it.
  - [ ] Loading, saving, conflict and error states are clear and accessible.
  - [ ] The area is usable on a phone: I can fix a typo, publish and read messages from it.
  - [ ] The area is not indexed and not linked from the public pages.
  - [ ] I have used it to edit real content.

#### 40. Contact form

- **Labels:** `web`, `server`, `feat`, `security`, `needs-input`
- **Milestone:** v0.2 Write side and polish
- **Depends on:** 13, 16, 18
- **Done when:**
  - [ ] A server action validates with zod, applies a honeypot, a rate limit and size limits, stores the message, and sends me an email through a provider.
  - [ ] The form works without JavaScript, and with it shows submitting, success and error states, announces them to screen readers, and cannot be double submitted.
  - [ ] Fields use the right input types and `autocomplete` values, so phones show the right keyboard and can autofill.
  - [ ] A short privacy note explains what is stored and for how long.
  - [ ] Tests cover validation, spam rejection and provider failure.

#### 41. Contact inbox in the admin

- **Labels:** `web`, `server`, `feat`
- **Milestone:** v0.2 Write side and polish
- **Depends on:** 39, 40
- **Done when:**
  - [ ] I can list, read, mark and delete messages.
  - [ ] A retention period is decided and enforced automatically.

#### 42. Light and dark themes

- **Labels:** `web`, `feat`, `design`, `a11y`
- **Milestone:** v0.2 Write side and polish
- **Depends on:** 18
- **Done when:**
  - [ ] The site follows the system preference, with a manual toggle that is remembered.
  - [ ] There is no flash of the wrong theme on load.
  - [ ] Contrast passes in both themes, and the toggle is accessible and translated.

#### 43. Motion

- **Labels:** `web`, `feat`, `design`
- **Milestone:** v0.2 Write side and polish
- **Depends on:** 6, 35
- **Done when:**
  - [ ] The motion principles from the design brief are implemented as a small set of transitions, with durations and easing as tokens.
  - [ ] `prefers-reduced-motion` removes or reduces all motion.
  - [ ] Performance numbers from issue 33 are re-measured and still hold.
  - [ ] CSS is used first. A motion library is added only if CSS cannot do the job, and then with an ADR.
  - [ ] A short note explains what moves and why.

#### 44. Lighthouse CI

- **Labels:** `chore`, `perf`, `infra`
- **Milestone:** v0.2 Write side and polish
- **Depends on:** 10, 33
- **Done when:**
  - [ ] Lighthouse runs on pull requests, for both languages.
  - [ ] Score budgets fail the check on regression.
  - [ ] The README shows the current scores.

#### 45. Automated accessibility and end-to-end tests

- **Labels:** `test`, `a11y`
- **Milestone:** v0.2 Write side and polish
- **Depends on:** 10, 17, 39, 40
- **Done when:**
  - [ ] Playwright tests visit every route in both languages, against a database filled with the fake sample content, on a phone viewport and a desktop viewport.
  - [ ] A test fails if any page scrolls horizontally at 320px wide.
  - [ ] Tests cover the language switcher, the contact form and the admin editing flow.
  - [ ] axe checks run in CI and fail on serious violations.
  - [ ] A keyboard navigation smoke test exists.
  - [ ] The suite runs on pull requests in a reasonable time.

#### 46. Share images

- **Labels:** `web`, `feat`
- **Milestone:** v0.2 Write side and polish
- **Depends on:** 31
- **Done when:**
  - [ ] Each page has a generated Open Graph image (`next/og`) in a consistent style, with the title in the page's language.
  - [ ] Previews are checked on a few platforms.
  - [ ] Pages without a custom image fall back to the default.

### Later

#### 47. Case study D

- **Labels:** `content`, `needs-input`
- **Milestone:** Later
- **Depends on:** 8, 39
- **Question first:** which project has enough substance and can be shown? Candidates are end-to-end projects with no public trace, and earlier mobile projects (a fuel price app, a construction site management app).
- **Done when:**
  - [ ] A short decision note picks one or two.
  - [ ] Each follows the shape of issues 24 to 26 and the rules from issue 8, is entered through the admin, and is published in both languages.

#### 48. "How this site is built" page

- **Labels:** `content`, `needs-input`
- **Milestone:** Later
- **Depends on:** 35
- **Done when:**
  - [ ] A page explains in plain language how the site was planned and built: architecture, decisions, what changed from the plan, what was new to me. It exists in both languages, and its text lives in the message files, like the about page (decision 0008).
  - [ ] It links to the ADRs and the pull requests that mattered.
  - [ ] It uses the existing history instead of rewriting it.

#### 49. Decision: analytics

- **Labels:** `decision`
- **Milestone:** Later
- **Depends on:** 35
- **Options:** none; privacy-friendly analytics without cookies; full analytics.
- **Suggested default:** none until there is a question the numbers would answer.
- **Done when:** an ADR records the outcome.

## Out of scope for now

- More than two languages.
- Automatic or unreviewed machine translation.
- Accounts for visitors, comments, or a blog.
- A separate API service, GraphQL, microservices, or a hosted CMS product.
