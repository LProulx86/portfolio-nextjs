# 0007. One password-protected site until the site goes public

- **Status:** Accepted
- **Date:** 2026-11-14
- **Issue:** #12

## Context

Decision [0006](0006-hosting-and-domain.md) planned a preview app on Fly.io for each pull request, and a production app. While building the deploy, three things stood out:

- There is no public site yet, and no date for one. What I need now is one site online to test the work as it lands.
- Previews need the fake sample content, which only exists from issue #15, and they cost GitHub Actions minutes, which are limited while the repository is private.
- `noindex` keeps search engines out, but anyone with the address can still open the site, and the real case studies will be imported before the site goes public.

## Options

### A. Previews per pull request, as in 0006

A Fly app is created for each pull request and deleted when it closes. It shows each change before it is merged, but it is a second workflow to maintain, and has no content to show yet.

### B. One app deployed from `main`, open with `noindex`

Simple, but the address is the only protection.

### C. One app deployed from `main`, behind a password

The same app, with HTTP Basic authentication on every path except `/api/health`, until the site goes public.

## Decision

Option C.

- **One app,** `lproulx-portfolio`, deployed from `main` once every CI check passes. It is my test site during development, and it becomes the public site in issue #35, when the domain points to it.
- **A password** on every page, checked in `src/proxy.ts` and compared in constant time. The username and password are Fly secrets (`BASIC_AUTH_USERNAME`, `BASIC_AUTH_PASSWORD`), never in the code. Without a password, the site is open, which is how local development works.
- **`/api/health` stays open,** so Fly can check each new version before it takes traffic.
- **`noindex` stays** as well: an `X-Robots-Tag` header on every response, and a `robots.txt` that disallows everything.
- **No previews per pull request for now.** They come back if reviewing changes before merging needs them.
- **The image runs `next start`** with the production dependencies installed, rather than the `standalone` output. In a test, the standalone output did not include the native `better-sqlite3` binary.

## Consequences

- A change is only seen online after it is merged. Before that, it is checked by CI and in local development.
- Issue #35 removes the password and `noindex` together, and only then is the link shared.
- Anyone I give the password to can see unfinished work. The password is shared only in person or in a private message.
- The image is larger than a standalone one, which costs a little disk and build time, not memory.
