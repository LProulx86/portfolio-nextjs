# 0004. Languages and i18n approach

- **Status:** Accepted
- **Date:** 2026-11-13
- **Issue:** #5

## Context

The site is available in English and French. This shapes the routes, the data layer, the metadata and the tests, so it is settled before any page is built. English is the main audience. The French text is written in Québec French and reviewed by me. Some French content may not be ready when the site goes public, and the site must stay honest about it without hiding a whole page behind an English version.

## Options

### Interface strings

- **A. `next-intl`.** The most used i18n library for the App Router. It provides typed messages, locale routing, the redirect from `/`, date and number formatting, plurals, and pages that stay statically rendered.
- **B. A hand-written `[locale]` segment with typed dictionaries.** No dependency, but the redirect, the formatting and the plurals would have to be written and tested by hand, without showing anything the library does not already do.

### Missing French content

- **A. Whole-page fallback.** If any French text is missing, the whole entry is shown in English with a notice.
- **B. Fallback per text.** Every French text that exists is shown in French. Only the missing texts are shown in English, marked as such, with a notice on the page.

## Decision

1. **Default language:** English.
2. **URLs:** both languages are prefixed, `/en/...` and `/fr/...`, with the same slugs. `/` redirects according to the browser language, and to English when no supported language is found.
3. **Language tag:** `en` and `fr`, in the URL and in `<html lang>`. The French text is written in Québec French.
4. **Interface strings:** `next-intl`, option A. A short spike at the start of issue #17 confirms that it works with Next.js 16 and keeps the pages static. If it fails, this record is superseded and option B is used.
5. **Missing French content:** fallback per text, option B.
   - The data layer takes a locale and returns, for each translatable field, the French text when it exists, and the English text otherwise.
   - It also returns the list of fields that fell back, for example `fallbackFields: ["result"]`.
   - Each block shown in English carries `lang="en"`, so screen readers switch pronunciation.
   - The page shows one notice in French when at least one field fell back: "Certaines parties de cette page ne sont pas encore traduites et sont affichées en anglais." The notice is an interface string.
   - If an item has no French translation at all, every field falls back, and the same notice applies.
   - The goal when the site goes public is no fallback at all. The going public checklist (issue #35) lists any that remain.
6. **Remembering the choice:** no cookie. The URL is the source of truth. Links keep the current language, and the language switcher leads to the same page in the other language.

## Consequences

- Every data layer function takes a locale, and every test runs in both languages.
- French translation fields are optional in the database, except the ones a French entry cannot do without. The details are in [content-model.md](../content-model.md).
- A French page can mix languages, but always says so, and always marks the English parts with `lang="en"`.
- Metadata (title, description, `hreflang`) follows the same fallback, so a French page with an English title still declares its alternates correctly (issue #31).
- `next-intl` becomes a dependency that has to follow Next.js upgrades. If it falls behind, the hand-written option is a contained change in the routing and the message loading.
- Adding a third language is out of scope. The structure would allow it, but nothing is built for it.
