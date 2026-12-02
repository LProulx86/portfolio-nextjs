import "server-only";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { publishedSlugs } from "@/server/content/case-studies";
import { CONTENT_TAG, slugOfCaseStudyTag } from "@/server/content/tags";
import { runMigrations } from "@/server/db/migrate";
import { databasePath, openDatabase } from "@/server/db/open";
import { refreshSite } from "@/server/refresh/refresh-site";
import { ContentError } from "./content-error";
import { importContent } from "./import-content";
import { readContentSource } from "./read-source";
import { changedTags, formatReport } from "./report";

export const SAMPLE_CONTENT_DIR = "scripts/sample-content";

const USAGE = `Usage: content:import [--dry-run] [--sample] [--refresh]

  --dry-run  Show what would change, and write nothing.
  --sample   Load the fake sample content from ${SAMPLE_CONTENT_DIR}.
  --refresh  Import nothing, and refresh every page of the running site.

The content folder is read from CONTENT_DIR, and the database from
DATABASE_PATH. See docs/content-import.md.`;

type Options = { dryRun: boolean; sample: boolean; refresh: boolean };

/**
 * Reads the command line options.
 * @param args The arguments after the script name.
 * @returns The options.
 * @throws {ContentError} When an argument is unknown.
 */
function parseOptions(args: string[]): Options {
  const known = new Set(["--dry-run", "--sample", "--refresh"]);
  const unknown = args.find((arg) => !known.has(arg));
  if (unknown !== undefined) {
    throw new ContentError(`Unknown option ${unknown}.\n\n${USAGE}`);
  }
  return {
    dryRun: args.includes("--dry-run"),
    sample: args.includes("--sample"),
    refresh: args.includes("--refresh"),
  };
}

/**
 * Finds the content folder to import.
 * @param options The command line options.
 * @returns The absolute path of the folder.
 * @throws {ContentError} When no folder is given, or when the sample would be
 * loaded in production.
 */
function contentFolder(options: Options): string {
  if (options.sample) {
    if (process.env.NODE_ENV === "production") {
      throw new ContentError(
        "--sample refuses to run with NODE_ENV=production.",
      );
    }
    return resolve(SAMPLE_CONTENT_DIR);
  }
  const folder = process.env.CONTENT_DIR;
  if (!folder) throw new ContentError(`Set CONTENT_DIR.\n\n${USAGE}`);
  return resolve(folder);
}

/**
 * Opens the existing database. It never creates one, so a wrong
 * DATABASE_PATH cannot import into a new, empty file.
 * @returns The database, migrated.
 * @throws {ContentError} When the file does not exist.
 */
function openExistingDatabase() {
  const path = databasePath();
  if (!existsSync(path)) {
    throw new ContentError(
      `The database ${path} does not exist. Check DATABASE_PATH, or run pnpm db:migrate.`,
    );
  }
  console.log(`Database: ${path}`);
  const db = openDatabase(path);
  db.$client.pragma("busy_timeout = 5000");
  runMigrations(db);
  return db;
}

/**
 * Imports the content folder, and prints the names of what changes, never the
 * content itself.
 * @param options The command line options.
 * @returns The cache tags of what was written.
 */
async function runImport(options: Options): Promise<string[]> {
  const folder = contentFolder(options);
  console.log(`Content folder: ${folder}`);
  const source = await readContentSource(folder);

  const db = openExistingDatabase();
  try {
    const report = importContent(db, source, options.dryRun);
    console.log(["", ...formatReport(report, options.dryRun)].join("\n"));
    return options.dryRun ? [] : changedTags(report);
  } finally {
    db.$client.close();
  }
}

/**
 * Lists the case studies whose page to request: the published ones, and the
 * ones the tags name, which may have just been unpublished.
 * @param tags The cache tags to refresh.
 * @returns The slugs, each once.
 */
function slugsToRequest(tags: string[]): string[] {
  const db = openExistingDatabase();
  try {
    return [
      ...new Set([...publishedSlugs(db), ...tags.flatMap(slugOfCaseStudyTag)]),
    ];
  } finally {
    db.$client.close();
  }
}

/**
 * Refreshes the running site, and prints the result.
 * @param tags The cache tags to refresh.
 * @returns True when the site is refreshed.
 */
async function runRefresh(tags: string[]): Promise<boolean> {
  try {
    const secret = process.env.REFRESH_SECRET;
    if (!secret) throw new ContentError("REFRESH_SECRET is not set.");
    await refreshSite(tags, secret, slugsToRequest(tags));
    console.log("The site is refreshed.");
    return true;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(
      `The refresh failed: ${message}\nSee the app logs, then try again with --refresh.`,
    );
    return false;
  }
}

/**
 * Runs the command line: an import then a refresh of what it changed, or only
 * a refresh of everything.
 * @param args The arguments after the script name.
 * @returns The exit code: 1 when the import or the --refresh fails, 0
 * otherwise.
 */
export async function runImportCli(args: string[]): Promise<number> {
  if (existsSync(".env")) process.loadEnvFile(".env");
  try {
    const options = parseOptions(args);
    if (options.refresh) return (await runRefresh([CONTENT_TAG])) ? 0 : 1;

    const tags = await runImport(options);
    if (tags.length > 0) await runRefresh(tags);
    return 0;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`Import failed. Nothing was written.\n${message}`);
    return 1;
  }
}
