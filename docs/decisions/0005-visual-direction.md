# 0005. Visual direction

- **Status:** Accepted
- **Date:** 2026-11-13
- **Issue:** #6

## Context

The case studies are the content of the site. The design has to make them easy to read on a phone and on a desktop, in English and in the longer French, while staying fast and accessible. A first mockup exists, `docs/design portfolio.html`, with the home page and a case study at 1280px and 390px wide.

This is a portfolio for a developer, not a design exercise. The design needs to be good and consistent, not to be the point.

## Options

### A. Sober and clear

Typography and spacing do the work, with one accent colour and a few deliberate moments of motion.

### B. More visual

Animation and visual effects are a main feature of the site. This would draw attention away from the case studies and cost speed and accessibility.

### How detailed the reference is

- **Reference sites and a full set of mockups** before any code: every page and every width designed first.
- **The existing mockup as the reference,** turned into rules, with the missing pages and widths designed in the code and corrected as problems appear.

## Decision

Option A, with the existing mockup as the central inspiration, not as a pixel-perfect target.

- [design-brief.md](../design-brief.md) turns the mockup into rules:
  - typefaces: Instrument Serif, IBM Plex Sans and IBM Plex Mono;
  - colour roles, with contrast measured;
  - a fluid type scale;
  - spacing;
  - breakpoints and the layout of each part from phone to desktop;
  - components;
  - interaction;
  - motion.
- No reference sites. The mockup is enough of a reference.
- Motion is present but sober: short fades and small movements that show a change, nothing that loops or decorates, and nothing at all with reduced motion.
- There is no tablet mockup. The brief describes the tablet layout, and it is checked in the browser during issue #18.
- The work is iterative. When the brief does not hold up in the code, the brief is corrected in the same pull request.

## Consequences

- Issue #18 can start from the brief, without more design work first.
- The pages without a mockup (the index, about and skills, the 404 page, the open menu, the contact form, the admin) are designed in their own issues, from the parts the brief defines. They may need a small correction to the brief.
- Colours are roles, so the dark theme (issue #42) only redefines values.
- The brief is the source of truth, not the mockup. The mockup is not updated as the site changes.
- I would revisit this if the site needed to show visual work, which would call for larger images and a more visual layout.
