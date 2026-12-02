# Content rules

The rules every text, image and file on the site follows, in both languages. They apply to the content in the database, to the CV, and to the fake sample content committed in this repository. Every content pull request and every content issue is checked against this file.

## What can be shown

My client work is confidential by default. A case study can say more only when the project is public.

### Disclosure per case study

| Case study | Disclosure | Why |
| --- | --- | --- |
| A. Moodle plugin for recognition of prior learning | `anonymized` | My most recent project, in its final phase and not public yet. |
| B. Brio, Université Laval | `named` | A public project. |
| C. Praxar | `named` | A public online training site. |

I am not asking my employer for approval. The disclosure follows from whether the project is public. A new case study gets its disclosure here before it is written.

### A `named` case study may show

- The client and the project by name.
- What anyone can see about the project in public: the public site, public announcements, public screens.
- My own work: my role, what I built, the choices I made or took part in, and the result as I saw it.
- Screenshots of public screens only, with no personal data of real people (names, emails, photos, grades). Where a screen shows such data, it is blurred or replaced with fake data before the capture.
- Figures only if they are already public, with the source noted for me in the content file.

### A `named` case study never shows

- Code, internal documentation, tickets or internal tools.
- Screens that are not public, such as administration screens, unless they are redrawn as a mockup or a diagram with fake data.
- Unpublished figures: budgets, users, revenue, timelines, team costs.
- Security details: architecture of non-public systems, hostnames, versions, vulnerabilities.

### An `anonymized` case study

- Names neither the client nor the project, and gives no detail that identifies them, such as the city, the type of institution or a product name.
- Uses diagrams only, never screenshots. Diagrams show the structure of my work, not the client's system.
- Gives no figures, except team size and period.
- Says no more than my CV already says about the project, only in more depth about my own work and choices.
- Shows the "anonymized" note on the page, from the interface strings.

### For every case study

- Before writing a case study, I reread the confidentiality clause of my employment contract.
- Colleagues are not named without their agreement. "The team" or a role ("the product owner") is enough.
- My employer is named only as it appears on my CV and my LinkedIn profile.
- Image files have their metadata removed at import (see [content-model.md](content-model.md)).

## What is claimed

- Only real experience. Every fact in a case study is one I can explain in an interview.
- My professional front-end experience is in Vue.js and Angular. Nothing claims professional React or Next.js experience. One sentence says that this site is my Next.js work.
- My role is stated as it was, not as a title it could have been. Leading is "development lead" only where I led.
- A result is stated as what happened. Where I do not know the outcome, the text says so, and a project still in progress is described as in progress.
- Dates are given to the month, and are checked before publishing.

## Personal data

- No phone number, anywhere: pages, PDFs, file metadata, structured data.
- No home address. The location is the city, "Québec".
- The email shown is the public contact address from `src/profile.ts`.

## Writing

These apply in both languages.

- Plain and concrete. Say what was done and why, with an example, rather than adjectives about it.
- First person, active voice: "I led", "we chose".
- Short sentences and short paragraphs. One idea per paragraph.
- No buzzwords or inflated wording: no "passionate", "cutting-edge", "seamless", "leveraged", "synergy".
- No long dashes (— or –). Use a comma, a colon, parentheses or a new sentence. Ranges are written with "to" or "à": "2 to 3", "2 à 3".
- Technology names are written as their projects write them: "Vue.js", "TypeScript", "OpenSearch", "PostgreSQL".
- Every image has alt text that says what the image shows, not "image of".
- Headings in sentence case, in both languages.

### English

- Canadian spelling, as in the rest of this repository: "colour", "behaviour", "licence" for the noun, "-ize" verbs ("recognize").
- Contractions are fine ("I'm", "didn't").

### French

- Québec French, checked against the guidance of the Office québécois de la langue française (the Banque de dépannage linguistique).
- Every French text is written or reviewed by me. No machine translation is published without my review, and a French text says what the English one says, nothing more.
- Typography:
  - A non-breaking space before the colon, and inside French quotation marks: « comme ceci ».
  - No space before the semicolon, the question mark and the exclamation mark, as in Québec usage.
  - Numbers: a space between thousands and a comma for decimals, "12 500" and "3,5".
  - Amounts: the symbol after the number, "10 $".
  - Dates: "13 novembre 2026", months in lowercase.
  - Times: "14 h 30".
- Accents on capital letters: "École", "À propos".
- Titles in sentence case: only the first word and proper nouns take a capital ("Refonte des interfaces d'administration").
- The French term is used when one is in common use: "courriel" rather than "email", "déploiement" rather than "deploy". An English term is kept only when Québec developers commonly use it and no French term is in use, such as "back end" or "pull request", and it is written in italics the first time.

## Where the content lives

- The real content (texts, images, CV PDFs) lives in a private folder outside this repository, kept in my personal cloud storage so it has its own backup. It is never committed.
- The import script reads the content file from the path in the `CONTENT_FILE` environment variable (issue #15).
- Only fake sample content is committed, in `scripts/`. It is obviously fake ("Sample case study", lorem ipsum, a placeholder diagram), so it can never be mistaken for real content.
- Drafts, notes, sources for figures and anything not yet cleared under these rules stay in the private folder.

## Checklist for a content pull request

- [ ] The disclosure matches the table above.
- [ ] Nothing in "never shows" appears, in the text, the images or their metadata.
- [ ] Every fact is confirmed, and every claim is real experience.
- [ ] No phone number, no address, no colleague named without agreement.
- [ ] No long dashes, no buzzwords.
- [ ] The French text is written or reviewed by me and follows the French rules.
- [ ] Every image has alt text in both languages.
- [ ] The content is imported and checked on the development site.
