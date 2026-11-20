import "server-only";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { runMigrations } from "@/server/db/migrate";
import { databasePath, openDatabase } from "@/server/db/open";
import { ContentError } from "./content-error";
import { importContent } from "./import-content";
import { readContentSource } from "./read-source";
import { formatReport } from "./report";

export const SAMPLE_CONTENT_DIR = "scripts/sample-content";

const USAGE = `Usage: content:import [--dry-run] [--sample]

  --dry-run  Show what would change, and write nothing.
  --sample   Load the fake sample content from ${SAMPLE_CONTENT_DIR}.

The content folder is read from CONTENT_DIR, and the database from
DATABASE_PATH. See docs/content-import.md.`;

type Options = { dryRun: boolean; sample: boolean };

/**
 * Reads the command line options.
 * @param args The arguments after the script name.
 * @returns The options.
 * @throws {ContentError} When an argument is unknown.
 */
function parseOptions(args: string[]): Options {
  const known = new Set(["--dry-run", "--sample"]);
  const unknown = args.find((arg) => !known.has(arg));
  if (unknown !== undefined) {
    throw new ContentError(`Unknown option ${unknown}.\n\n${USAGE}`);
  }
  return {
    dryRun: args.includes("--dry-run"),
    sample: args.includes("--sample"),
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
 * Runs the import from the command line. It prints the names of what
 * changes, never the content itself.
 * @param args The arguments after the script name.
 * @returns The exit code: 0 on success, 1 on error.
 */
export async function runImportCli(args: string[]): Promise<number> {
  if (existsSync(".env")) process.loadEnvFile(".env");
  try {
    const options = parseOptions(args);
    const folder = contentFolder(options);
    console.log(`Content folder: ${folder}`);
    const source = await readContentSource(folder);

    const db = openExistingDatabase();
    try {
      const report = importContent(db, source, options.dryRun);
      console.log(["", ...formatReport(report, options.dryRun)].join("\n"));
    } finally {
      db.$client.close();
    }
    return 0;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`Import failed. Nothing was written.\n${message}`);
    return 1;
  }
}
