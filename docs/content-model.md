# Content model

This describes what the database holds, field by field, and the rules the data layer and the import script enforce. The reasoning behind it is in [decision 0003](decisions/0003-content-model.md). The Drizzle schema (issue #13) implements this file. If the two disagree, the schema is updated in the same pull request as this file.

## Principles

- **The code is the structure, the database holds the content.**
  - The code holds the routes, the layout, the components and the interface strings, such as "Problem", "Next" or "Download CV".
  - The database holds every text that describes me or my work.
- **Two languages.** Every editorial text exists in English (`en`) and optionally in French (`fr`). Fields that do not depend on language, such as a URL, a date or a slug, live on the main record. Fields that do live on its translation.
- **Nothing is published by accident.** Every item starts as `draft`.

## Shared rules

| Rule | Detail |
| --- | --- |
| Locale | `en` or `fr`. |
| Status | `draft` or `published`, on items that can be published and on their translations. |
| Publishing | An item can be published only if its English translation exists and is published, and that translation cannot be unpublished or deleted while the item is published. The database refuses it with a trigger, the import script and the server actions check it first to show a clear message, and tests cover it. |
| Public reads | The site shows an item only if it is published. See [Language fallback](#language-fallback) for what a French page shows when a text is missing. |
| Slug | Lowercase letters, digits and hyphens. Unique per entity, the same in both languages, and stable once published, because it is part of the URL. |
| Order | A `position` integer sets the order wherever a list is shown. |
| Timestamps | `created_at` and `updated_at` on every main record, stored as Unix time in seconds (UTC) and read as dates. |
| Version | A `version` integer on every main record, incremented on each change. In v0.2 it prevents two edits from overwriting each other (issue #38). |
| Markdown | See [Markdown](#markdown). |
| Enforcement | Rules on a single row (allowed values, slug and date formats, lengths, required fields) are CHECK constraints in `src/server/db/schema.ts`. Rules across two tables are triggers in `drizzle/0001_publish_rules.sql`. |

## Language fallback

Decided in [decision 0004](decisions/0004-languages-and-i18n.md). French texts fall back to English one field at a time, not one page at a time.

- **English is complete.** Every required field of an English translation must be filled before it can be published.
- **French can be partial.** In a French translation, every field is optional, except the ones marked "required in French" below. A French translation can be published with some fields still empty.
- **Reads, per field.** For a French page, the data layer returns each field from the published French translation when it is filled, and from the published English translation otherwise. It also returns `fallbackFields`, the list of fields that came from English.
- **No French translation.** If the French translation is missing or still a draft, every field falls back, and `fallbackFields` lists them all.
- **On the page.**
  - Each block that fell back carries `lang="en"`.
  - The page shows one notice in French, from the message files, when `fallbackFields` is not empty.
- **Required in French.** A French translation needs the fields that name the item, so a list or a heading never mixes languages: `title` and `summary` for a case study, `headline` for the profile, `name` for a skill group, `alt` for an asset. Without them, the French translation cannot be published and the whole item falls back.

## Entities

### Profile

There is a single profile record, about me.

**`profile`**

| Field | Type | Notes |
| --- | --- | --- |
| `id` | integer | Always 1. |
| `name` | text | "Laurent Proulx". |
| `location` | text | Shown as written, for example "Québec". |
| `email` | text | Public contact address. |
| `github_url` | text | |
| `linkedin_url` | text | |

**`profile_translation`**

| Field | Type | Notes |
| --- | --- | --- |
| `profile_id`, `locale` | | Together unique. |
| `status` | status | |
| `headline` | text | The home page heading, for example "I build learning platforms, from the interface to the database." |
| `intro` | Markdown | The short text under the heading. |
| `about` | Markdown | The about page text. |
| `meta_description` | text | For search engines and share previews, 160 characters at most. |

There is no phone number field, on purpose.

### Case study

**`case_study`**

| Field | Type | Notes |
| --- | --- | --- |
| `id` | integer | |
| `slug` | slug | For example `brio`. The URL is `/en/work/brio` and `/fr/work/brio`. |
| `status` | status | |
| `disclosure` | `named` or `anonymized` | Required, no default. Set per case study in [content-rules.md](content-rules.md). |
| `period_start` | text, `YYYY-MM` | |
| `period_end` | text, `YYYY-MM`, optional | Empty while the project is ongoing. The page then shows "ongoing" from the message files. |
| `team_min`, `team_max` | integer | Team size. The page formats it per language, for example "2 to 3 developers" or "Team of 3". |
| `position` | integer | Order on the home page and the index. |

**`case_study_translation`**

| Field | Type | Notes |
| --- | --- | --- |
| `case_study_id`, `locale` | | Together unique. |
| `status` | status | |
| `title` | text | |
| `summary` | text | One sentence, shown on the home page and the index, 200 characters at most. |
| `role` | text | My role, for example "Development lead". |
| `problem` | Markdown | The "Problem" section. |
| `my_role` | Markdown | The "Role" section: what leading or contributing looked like. |
| `choices` | Markdown | The "Technical choices" section. |
| `result` | Markdown | The "Result" section. |
| `meta_description` | text, optional | Falls back to `summary`. |

**`case_study_tag`**

The stack shown on the case study and on the cards, for example "Vue.js" or "Oracle". Technology names are not translated.

| Field | Type | Notes |
| --- | --- | --- |
| `case_study_id` | integer | |
| `label` | text | |
| `position` | integer | |

The section headings ("Problem", "Role", "Technical choices", "Result") and the anonymized note ("Client details are general on purpose") are interface strings, in the message files.

### Skills

Skills are shown in groups, for example "Front end" or "Ways of working".

**`skill_group`**

| Field | Type | Notes |
| --- | --- | --- |
| `id` | integer | |
| `slug` | slug | |
| `position` | integer | |

**`skill_group_translation`**: `skill_group_id`, `locale`, `name`.

**`skill`**

| Field | Type | Notes |
| --- | --- | --- |
| `id` | integer | |
| `skill_group_id` | integer | |
| `position` | integer | |

**`skill_translation`**: `skill_id`, `locale`, `label`. Most labels are the same in both languages ("TypeScript"), and some are not ("Code review" and "Revue de code").

Skills have no draft state. They are shown once the profile is published, that is once its English translation is. A group or a skill with no English text is left out.

### Asset

An image used in a case study: a diagram or a screenshot.

**`asset`**

| Field | Type | Notes |
| --- | --- | --- |
| `id` | integer | |
| `slug` | slug | Used to reference the asset from Markdown and in its URL. |
| `case_study_id` | integer | The case study it belongs to. |
| `kind` | `diagram` or `screenshot` | |
| `mime_type` | text | `image/svg+xml`, `image/png`, `image/jpeg` or `image/webp`. |
| `data` | blob | The file itself. |
| `width`, `height` | integer | Read from the file at import, so the page reserves the space and nothing shifts. |
| `byte_size` | integer | |
| `sha256` | text | Used in the URL, so a changed file gets a new URL and the cache never serves an old one. |

**`asset_translation`**

| Field | Type | Notes |
| --- | --- | --- |
| `asset_id`, `locale` | | Together unique. |
| `alt` | text | Required. Describes what the image shows, for someone who cannot see it. |
| `caption` | text, optional | Shown under the figure, for example "Fig. 1 · Where the plugin sits in Moodle." |

One file serves both languages. A screenshot of an interface that exists in only one language is fine. Its alt text and caption are translated.

**Rules**

- Size limits: 1 MB per image, and 4000 pixels on the longest side.
- An asset is served only if it belongs to a published case study and has an English alt text, the same rule as the figures of the page.
- An `anonymized` case study may only have `diagram` assets. The database refuses a screenshot on it, and refuses to anonymize a case study that has one.
- SVG files must be UTF-8, may only use the elements a diagram needs (an allowlist), and are rejected if they contain `on*` attributes, a DOCTYPE, or any reference to an external URL. They are never inlined, only shown through `<img>`.
- PNG, JPEG and WebP files have their metadata (EXIF, location, software) removed at import.

### Document

The CV, one PDF per language.

**`document`**

| Field | Type | Notes |
| --- | --- | --- |
| `id` | integer | |
| `kind` | `cv` | The only kind for now. |
| `locale` | locale | `kind` and `locale` are unique together. |
| `status` | status | |
| `filename` | text | The download name, for example `laurent-proulx-cv-en.pdf`. |
| `data` | blob | The file itself. |
| `byte_size` | integer | 4 MB at most. |
| `sha256` | text | |
| `updated_at` | timestamp | Shown as "last updated" next to the link. |

A PDF is a file per language rather than a translated record, so there is no translation table. If the French CV is missing, the French pages link to the English one and say so.

### Message (v0.2)

A message sent through the contact form (issue #40).

**`message`**

| Field | Type | Notes |
| --- | --- | --- |
| `id` | integer | |
| `name` | text | 100 characters at most. |
| `email` | text | |
| `body` | text | 5,000 characters at most. |
| `locale` | locale | The language of the page it was sent from. |
| `created_at` | timestamp | |
| `read_at` | timestamp, optional | |

Messages are deleted automatically after a retention period decided in issue #41. They never appear in logs.

### Revision (v0.2)

Every change made from the admin keeps the previous version of the record, so it can be restored (issue #38). The table is designed in that issue and is not part of the v0.1 schema.

## Markdown

Editorial text is written in Markdown (CommonMark, plus tables from GitHub Flavored Markdown), rendered on the server.

**Allowed**

- Paragraphs.
- Emphasis.
- Headings from level 3 down. Levels 1 and 2 belong to the page.
- Lists.
- Links.
- Inline code and code blocks.
- Tables.
- Images, through the `asset:` reference below.

**Not allowed**

- Raw HTML. It is not rendered.
- Images from any other URL.

**Figures.** An image is placed by its asset slug:

```markdown
![](asset:rac-review-flow)
```

The page replaces it with the `Figure` component. The alt text and the caption come from the asset's translation in the page's language, not from the Markdown, so they cannot drift between languages.

**Links.** Links to other sites open in the same tab and carry `rel="noopener noreferrer"`. Links between pages of the site are written as paths without the language, for example `/work/brio`, and the page adds the current language.

## What lives in the code instead

| In the message files | Examples |
| --- | --- |
| Navigation and footer | "Work", "About", "CV", "Contact", the licence notice |
| Fixed headings and labels | "Problem", "Role", "Technical choices", "Result", "Period", "Team", "Stack" |
| Notes and states | The anonymized note, the untranslated text notice, "ongoing", the 404 page |
| Formats | "2 to 3 developers", dates, "last updated" |
