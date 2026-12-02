# 0003. Content model and the code/content boundary

- **Status:** Partly superseded by [0008](0008-plain-text-and-case-studies-only.md): points 1 to 3 (the boundary, the profile and skills entities, Markdown)
- **Date:** 2026-11-13
- **Issue:** #4

## Context

The site has two kinds of text: the interface (navigation, buttons, error messages) and the editorial content (the intro, the about text, the case studies, the skills, the CV). Both exist in English and French. The content has to be editable later from the admin without a deploy, and the repository is public, so the real content cannot live in it. Two of the three case studies are public projects and can show real screenshots. The third is anonymized and uses diagrams only.

The schema (issue #13), the data layer (issue #14) and the import script (issue #15) all depend on these answers.

## Options

### Where the editorial text lives

- **A. In the database.** Editable from the admin, kept out of the public repository, translated per record.
- **B. In files in the repository** (Markdown or MDX). Simple, but the content would be public before it is ready, and every change would need a deploy.

### How images and PDFs are stored

- **A. In the database**, as binary records next to the content they belong to. One file to back up and restore.
- **B. In a folder on the persistent disk**, with the database holding paths. Smaller database, but two things to back up and keep in sync.
- **C. In object storage** (S3 or similar). A second service and a second account, for a few megabytes of files.

## Decision

1. **Boundary.** Interface strings stay in the code, in message files. Every editorial text lives in the database, including the home intro and the about text.
2. **Entities.**
   - Profile.
   - Case study.
   - Skill group and skill.
   - Asset: diagrams and screenshots.
   - Document: the CV.
   - Message: from the contact form, in v0.2.
3. **Format.** Editorial text is Markdown, rendered on the server, with raw HTML disabled.
4. **Languages.**
   - Each translatable record has one translation per language.
   - The slug is the same in both languages.
   - English is required to publish. French is optional, and a missing French translation falls back to English with a visible notice.
5. **Workflow.**
   - Items and translations are `draft` or `published`.
   - Case studies carry a required `disclosure` field, `named` or `anonymized`, with no default, so the choice is always explicit.
6. **Files.** Diagrams (SVG), screenshots (PNG, JPEG or WebP) and the CV PDFs are stored in the database and served by route handlers with long cache headers. There is no object storage in v0.1.

**SVG safety.** An SVG file is code and can carry scripts. Three layers apply:

- The import script and the admin reject any SVG that contains scripts, event handlers, `foreignObject` or external references. They reject it rather than clean it.
- Diagrams are always displayed through an `<img>` tag, never inlined into the page, so the browser does not run scripts in them.
- The media route serves every file with a strict Content Security Policy and `X-Content-Type-Options: nosniff`.

The full model is in [content-model.md](../content-model.md).

## Consequences

- The content can be edited without a deploy, and nothing editorial is ever committed.
- One SQLite file holds everything, so one backup covers the content and the files (issue #34).
- The database grows with each screenshot. Size limits per file keep it small. If images ever reach hundreds of megabytes, moving them to a folder or object storage is a contained change in the media route and the data layer.
- Fixed interface text, such as the "Problem" heading on a case study, is translated in the message files. Text that changes from one case study to another is translated in the database.
- I would revisit this if the site needed many large images or video, or a second editor working at the same time.
