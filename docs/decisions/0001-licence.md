# 0001. Licence for code and content

- **Status:** Accepted
- **Date:** 2026-11-12
- **Issue:** #2

## Context

This repository is public. A public repository without a licence is "all rights reserved": people can read the code, but nobody can legally reuse it. The site content (home and about texts, case studies, skills, the CV) does not live in this repository. It lives in the database and in a private file, so its terms cannot come from a file here. They have to be stated on the site itself.

## Options

### A. MIT for the code, all rights reserved for the content

Anyone can reuse, modify and redistribute the code, including commercially, as long as they keep the copyright notice. The texts, case studies, CV and my name stay mine.

### B. All rights reserved for everything

Nobody can reuse the code or the content. The repository can still be read, but it is not open source, which works against the idea of building in the open.

### C. MIT for the code, a permissive licence for the content

Same as A for the code, and the content could be reused under a licence such as Creative Commons. The content describes my own work and experience, so letting others republish it brings nothing and makes impersonation easier.

## Decision

Option A. What needs protecting is the content, and it stays all rights reserved. Opening the code costs nothing, makes the repository a real open source project, and lets anyone reuse a useful piece of it.

## Consequences

- `LICENSE` at the root holds the MIT licence. It covers everything in this repository, including the fake sample content.
- The real content is not in the repository, so the MIT licence never applies to it.
- The footer states both terms, in each language (issue #18):
  - English: `Code MIT · content all rights reserved`
  - French: `Code MIT · contenu tous droits réservés`
- The phrase "Code MIT" links to the `LICENSE` file on GitHub.
- Someone can reuse the code to build their own portfolio, but not with my texts, case studies or name.
- I would revisit this if a part of the code became worth publishing as a separate package, which might need its own licence.
