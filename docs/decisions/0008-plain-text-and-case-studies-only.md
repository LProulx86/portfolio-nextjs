# 0008. Plain text, and only case studies and the CV in the database

- **Status:** Accepted
- **Date:** 2026-12-01
- **Issue:** #20

## Context

Decision [0003](0003-content-model.md) put every editorial text in the database, in Markdown: the profile, the home intro, the about text, the skills and the case studies. While planning the home page (issue #20), two things stood out:

- Only the case studies change from one page to another and grow over time. The name, the links, the home intro, the about text and the skills are written once and rarely change.
- Markdown mixes structure, style and data in one text. I prefer to keep them apart: HTML for the structure, CSS for the style, the database for the data.

The site is my personal portfolio, not a product meant to be reused. Its main goal is to show my work with React and Next.js, and the case studies are where that shows.

## Options

### A. Keep 0003 as it is

Everything editorial in the database, in Markdown. Editable from the admin, but the pages depend on an import for texts that almost never change, and Markdown needs a renderer and its own rules.

### B. Only case studies and the CV in the database, everything as plain text

The case studies, their images and the CV stay in the database. The personal details, the home intro, the about text and the skills move to the code, as typed constants and message files. Every text is plain text, laid out by the components.

## Decision

Option B.

1. **The database** holds the case studies, with their tags and images, and the CV. The `profile`, `profile_translation`, `skill_group`, `skill_group_translation`, `skill` and `skill_translation` tables are removed.
2. **The code** holds the rest:
   - The personal details (name, location, email, GitHub, LinkedIn) in `src/profile.ts`. They are the same in both languages.
   - The home intro, the about text and the skills in the message files, translated like the interface (issues #20 and #22).
3. **Plain text.** No Markdown anywhere. A long text of a case study is paragraphs separated by a blank line, and each paragraph is shown as a `<p>`. How figures are placed among the paragraphs is decided with the case study page (issue #21).
4. **Unchanged from 0003:** the languages, the fallback to English per text, the `draft` and `published` workflow, the `disclosure` field, the files in the database and the SVG rules.

## Consequences

- The home and about pages do not wait for an import, and a change to them goes through a pull request and a deploy, like the code.
- The case studies keep the import, the cache tags and the refresh, so the site still shows data that changes without a deploy.
- The texts moved to the code are in the repository, so the MIT licence of [0001](0001-licence.md) covers them. They are short and already public on the site. The case studies and the CV stay out of the repository, all rights reserved.
- The personal details are public in the repository. They are already public on the site, so nothing new is exposed.
- There is no Markdown renderer to configure or secure, and no link or image syntax to check in the import.
- I would revisit this if the about text or the skills needed to change often, or if someone else had to edit them.
