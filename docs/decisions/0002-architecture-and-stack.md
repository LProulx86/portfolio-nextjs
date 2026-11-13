# 0002. Architecture and stack

- **Status:** Accepted
- **Date:** 2026-11-12
- **Issue:** #3

## Context

The site renders pages in English and French, reads its content from a database, and later lets me edit that content and read contact messages from an admin area. There is one writer (me), modest read traffic, and pages served from a cache. The repository is public and is itself part of the portfolio, so the architecture should be easy to read and should show Next.js used as a full-stack framework.

An earlier version of the plan split the work into a separate API service and a web app in a monorepo. That plan was dropped before any code was written.

## Options

### A. One Next.js app with SQLite

One Next.js app does the pages and the server work. Server components read the database through a server-only data layer, server actions handle writes, and the database is a single SQLite file.

### B. A separate API and a web app

A REST API service owns the database, and the Next.js app calls it over the network. This is the earlier plan. It adds a second deploy, a network hop on every read and a contract to keep in sync. The web app would be its only client, so the API would serve nobody else.

### C. A hosted CMS product

A headless CMS holds the content, and the app reads it. Building the content system is part of what this portfolio shows, so this would remove the server work that the project is meant to demonstrate.

## Decision

Option A.

**The app**

- Next.js 16 with the App Router, TypeScript in strict mode, and Tailwind CSS.
- Server components read the database through `src/server/content/`.
- Server actions handle writes (admin editing, contact form).
- Route handlers exist only where a URL is needed: the health check, the CV PDF, the refresh trigger and the sign-in callback.

**The database**

- SQLite with Drizzle ORM and the `better-sqlite3` driver.
- The schema is written in TypeScript. Drizzle Kit generates versioned SQL migrations, which are committed and reviewed.
- One writer and cached reads do not need a database server. Drizzle keeps a later move to PostgreSQL small.

**Validation**

- zod schemas are the single source of truth for every input (the import file, each server action, each route handler) and for the content shapes the pages receive.
- TypeScript types are inferred from the zod schemas and from the Drizzle schema, not written twice.

**Code boundaries**

- Everything under `src/server/` is server-only (`import "server-only"`), so importing it from a client component fails the build.
- Pages and components call the data layer and never import Drizzle directly.
- A server action is a public endpoint. Each one validates its input and checks permissions itself.

**Tests**

- Vitest, with integration tests against a real SQLite database: a fresh, migrated file per test run, no mocks of the database.
- End-to-end tests with Playwright are not part of this decision. For a site this small they may not be worth their cost. Issue #45 decides, and says how the checks it lists (no horizontal scroll at 320px, axe in CI, the main flows) are covered instead if Playwright is left out.

**Tooling**

- pnpm, enabled through Corepack and pinned with the `packageManager` field.
- Node.js 26, the current active LTS, pinned in `.nvmrc` and `engines`.
- Exact package versions are set in `package.json` by the scaffold (issue #9).

**Left out on purpose:** a separate API service, a monorepo, GraphQL, a hosted CMS product, and content stored as files in the repository.

## Consequences

- One deploy, one database file, no other service. The host must run a Node.js server with a persistent disk, which issue #7 takes into account.
- Pages cannot be fully built ahead of time from production data, since the build does not see the production database. Pages are rendered on first request and then served from the cache (issue #19).
- The data layer is the only place that knows about the database, which keeps a change of database or ORM contained.
- SQLite allows one writer at a time. That fits one admin, and would not fit many concurrent writers.
- If the host does not support Node.js 26 yet, issue #7 can pin Node.js 24, the previous LTS, and update this record.
- I would revisit this decision if a second client appeared, such as a mobile app, which would bring back a separate API, or if write traffic grew beyond what one SQLite file handles.
