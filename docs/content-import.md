# Content import

Until the admin exists (v0.2), content gets into the database through the import script. It reads a content folder, checks everything, and writes it in one transaction: either everything is written, or nothing is.

The real content folder is private. It lives outside this repository, in my personal cloud storage, and is never committed ([content rules](content-rules.md#where-the-content-lives)). The only folder in this repository is the fake sample in `scripts/sample-content/`, which also serves as a full example of the format.

## Commands

| Command | What it does |
| --- | --- |
| `pnpm content:import` | Imports the folder named by `CONTENT_DIR` into the database named by `DATABASE_PATH` |
| `pnpm content:import --dry-run` | Does the same, then rolls everything back, and prints what would change |
| `pnpm content:sample` | Imports `scripts/sample-content/` into the local database. It refuses to run with `NODE_ENV=production` |
| `pnpm content:import --refresh` | Imports nothing, and refreshes every page of the running site |

All read `.env`. The database file must already exist (`pnpm dev` or `pnpm db:migrate` creates it): the script never creates one, so a wrong `DATABASE_PATH` fails instead of filling a new, empty file. It applies any missing migration first.

The script prints the database path, then one line per record, for example:

```text
created    case study brio
updated    case study moodle-plugin (fr translation, tags)
unchanged  image brio-review-flow
```

After an import, it refreshes the pages that show what changed, on the app that runs on the same machine ([caching](caching.md)). It needs `REFRESH_SECRET`. A failed refresh does not undo the import: run `--refresh` once the app answers, or restart the app.

It names records and the parts that changed, never their text. Errors name the file, the field or the line, never the content.

## Folder format

```text
content/
  profile.yaml
  skills.yaml
  cv.yaml
  cv/laurent-proulx-cv-en.pdf
  case-studies/
    brio/
      case-study.yaml
      review-flow.svg
```

Every file is optional. A missing file means that section is left as it is in the database, so a folder with only `cv.yaml` updates only the CVs. File paths inside a YAML file are relative to that file.

Field names are the ones of the [content model](content-model.md), in camelCase. A field the format does not know is an error, so a typo never goes unnoticed. Write months in quotes (`"2023-01"`), and put a text in quotes when it contains a comma inside `{ }`. Long texts are Markdown in a YAML block:

```yaml
problem: |
  First paragraph.

  ![](asset:brio-review-flow)
```

### profile.yaml

`name`, `location`, `email`, `githubUrl`, `linkedinUrl`, and `translations` with `en` (required) and `fr`. Each translation has `status` (`draft` by default), `headline`, `intro`, `about` and `metaDescription`.

### skills.yaml

A list of groups, in display order. Each group has a `slug`, a `name` with `en` and an optional `fr`, and `skills`, a list of labels in the same shape. Skills have no slug, so when a group's list changes, its skills are replaced as a whole.

### case-studies/&lt;slug&gt;/case-study.yaml

The folder name is the slug. Every folder in `case-studies` needs its `case-study.yaml`, so a misnamed file is refused instead of skipped. Folders whose name starts with a dot are ignored. The file has `status`, `disclosure`, `position`, `periodStart`, `periodEnd` (left out while ongoing), `teamMin`, `teamMax`, `tags`, `translations` (`title`, `summary`, `role`, `problem`, `myRole`, `choices`, `result`, `metaDescription`), and `assets`.

Each asset has a `slug`, a `file`, a `kind` (`diagram` or `screenshot`), and `translations` with `alt` and an optional `caption`, `en` required and `fr` optional.

### cv.yaml

`en` and `fr`, each optional, with `status` and `file`. The download name is the file name, so name the PDF the way visitors should see it.

## What the script checks

Before writing anything:

- Every file matches the format, and a published translation has every field it needs: all of them in English, the naming fields in French ([language fallback](content-model.md#language-fallback)).
- A published case study has a published English translation, and an anonymized case study has only diagrams.
- Slugs are valid and unique.
- Images are SVG, PNG, JPEG or WebP, read from their content, not their name. They are at most 1 MB and 4000 pixels on the longest side.
- An SVG is stored as it is.
- A PNG, JPEG or WebP is re-encoded, which removes its metadata (EXIF, location, software). Its width and height are read from the result.
- A CV is a PDF of at most 4 MB.

Then it writes, and the database checks its own rules too. A refusal rolls back the whole import.

## How records are matched

- A record is found by its slug (or by language for a CV and a translation), so running the same import twice changes nothing and creates no duplicate.
- A record that changed gets a new `updated_at` and one more `version`. A record that did not change is not touched.
- Inside a record in the folder, the folder is the truth: a French translation removed from the file is deleted, the tags and skill lists are replaced, and an image no case study lists any more is deleted. An image listed by another case study moves to it. The images are deleted first, so a case study can drop its screenshots and become anonymized in the same import.
- A case study, a skill group or a CV that is in the database but no longer in the folder is **not** deleted, nor are the images of such a case study. The report lists it under "In the database but not in the content folder". Deleting comes with the admin in v0.2.

## Import into production

The script runs inside the Fly machine, on the database in place. The content is copied to the volume for the import only, then deleted.

1. Check the folder locally first, against the local database:

   ```sh
   pnpm content:import --dry-run
   ```

2. Pack the folder and copy it to the volume:

   ```sh
   tar -czf content.tgz -C <content folder> .
   fly ssh sftp put content.tgz /data/import.tgz
   fly ssh console -C "sh -c 'mkdir -p /data/import && tar -xzf /data/import.tgz -C /data/import'"
   ```

3. Run a dry run, then the import. The variables are given on the command line so the import never depends on what the SSH session inherits, and `--user node` writes the database as the user the app runs as:

   ```sh
   fly ssh console --user node -C "sh -c 'cd /app && DATABASE_PATH=/data/portfolio.db CONTENT_DIR=/data/import node dist/import-content.mjs --dry-run'"
   fly ssh console --user node -C "sh -c 'cd /app && DATABASE_PATH=/data/portfolio.db CONTENT_DIR=/data/import node dist/import-content.mjs'"
   ```

4. Delete the copy, on the machine and locally:

   ```sh
   fly ssh console -C "rm -rf /data/import /data/import.tgz"
   rm content.tgz
   ```

The app keeps running during the import. SQLite lets it read the previous content until the transaction is written. If the script prints `REFRESH_SECRET is not set`, the SSH session did not inherit it: `fly apps restart` refreshes every page.
