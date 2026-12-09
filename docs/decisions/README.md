# Decision records

Each file here records one decision that had real alternatives: what the situation was, what was considered, what was chosen and what follows from it. They keep the reasoning next to the code, so a choice can be understood, or revisited, later.

## When to write one

When a `decision` issue is settled, or when a pull request makes a choice that someone could reasonably have made differently (a library, a data shape, a hosting setting). A choice with no real alternative does not need one.

## How to write one

1. Copy [0000-template.md](0000-template.md) to the next free number, with a short name: `0003-architecture-and-stack.md`.
2. Fill in each section. Keep it under a page. Plain sentences, no long dashes.
3. Link the issue it settles.
4. Add it in the pull request that closes that issue.

## Status

- **Accepted:** the decision in force.
- **Superseded by NNNN:** replaced by a later record. The old record stays, with a link to the new one, so the history is not rewritten.

A record is not edited after it is accepted, except to mark it superseded or to fix a typo.

## Records

| # | Decision | Status |
| --- | --- | --- |
| [0001](0001-licence.md) | MIT for the code, all rights reserved for the content | Accepted |
| [0002](0002-architecture-and-stack.md) | One Next.js app with SQLite and Drizzle, no separate API | Accepted |
| [0003](0003-content-model.md) | Editorial content and files in the database, interface strings in the code | Partly superseded by [0008](0008-plain-text-and-case-studies-only.md) |
| [0004](0004-languages-and-i18n.md) | English and French with prefixed URLs, next-intl, fallback to English per text | Accepted |
| [0005](0005-visual-direction.md) | Sober and clear, the mockup as the reference, sober motion | Accepted |
| [0006](0006-hosting-and-domain.md) | Fly.io in Toronto with a volume for SQLite, own domain before going public | Accepted |
| [0007](0007-single-site-until-public.md) | One password-protected site deployed from main until the site goes public, no previews for now | Accepted |
| [0008](0008-plain-text-and-case-studies-only.md) | Plain text, and only case studies and the CV in the database | Accepted |
| [0009](0009-own-visit-counter.md) | An own visit counter on the server, no outside analytics | Accepted |
