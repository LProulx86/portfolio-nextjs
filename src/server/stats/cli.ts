import "server-only";
import { runMigrations } from "@/server/db/migrate";
import { databasePath, openDatabase } from "@/server/db/open";
import { siteUrl } from "@/site-url";
import { KEPT_DAYS } from "./record";
import { formatReport, readVisits, visitsToCsv } from "./report";

const DEFAULT_DAYS = 30;
const ONE_DAY_IN_MS = 24 * 60 * 60 * 1000;

const USAGE = `Usage: stats [--days N] [--csv]

  --days N  Read the last N days, from 1 to ${KEPT_DAYS}. ${DEFAULT_DAYS} by default.
  --csv     Write every visit as CSV instead of the report.

The database is read from DATABASE_PATH. See docs/analytics.md.`;

type Options = { days: number; csv: boolean };

/**
 * Reads the command line options.
 * @param args The arguments after the script name.
 * @returns The options, or null when they are wrong.
 */
export function parseStatsOptions(args: string[]): Options | null {
  const options: Options = { days: DEFAULT_DAYS, csv: false };
  for (let index = 0; index < args.length; index++) {
    if (args[index] === "--csv") {
      options.csv = true;
    } else if (args[index] === "--days" && isDayCount(args[index + 1])) {
      options.days = Number(args[++index]);
    } else {
      return null;
    }
  }
  return options;
}

/**
 * Tells whether a text is a number of days the counter keeps.
 * @param value The text.
 * @returns True for a whole number from 1 to KEPT_DAYS.
 */
export function isDayCount(value: string | undefined): boolean {
  return (
    value !== undefined &&
    /^\d+$/.test(value) &&
    Number(value) >= 1 &&
    Number(value) <= KEPT_DAYS
  );
}

/**
 * Prints the report of the visits, or the visits as CSV.
 * @param args The arguments after the script name.
 * @returns The exit code: 0, or 1 for wrong options.
 */
export function runStatsCli(args: string[]): number {
  const options = parseStatsOptions(args);
  if (!options) {
    console.error(USAGE);
    return 1;
  }
  const db = openDatabase(databasePath());
  const since = new Date(Date.now() - options.days * ONE_DAY_IN_MS);
  let visits;
  try {
    runMigrations(db);
    visits = readVisits(db, since);
  } finally {
    db.$client.close();
  }
  process.stdout.write(
    options.csv
      ? visitsToCsv(visits)
      : `${formatReport(visits, { days: options.days, ownHost: siteUrl().hostname })}\n`,
  );
  return 0;
}
