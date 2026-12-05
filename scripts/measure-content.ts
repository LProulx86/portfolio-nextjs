import { existsSync } from "node:fs";
import { createContentReader } from "@/server/content/reader";
import { publishedSlugs } from "@/server/content/case-studies";
import { LOCALES } from "@/i18n/locales";
import { databasePath, openDatabase } from "@/server/db/open";

const RUNS = 200;

type Timing = { read: string; median: number; p95: number };

/**
 * Times a read: one run to warm it up, then many.
 * @param read What the read is, for the report.
 * @param run The read.
 * @returns Its median and 95th percentile, in milliseconds.
 */
function time(read: string, run: () => unknown): Timing {
  run();
  const durations = Array.from({ length: RUNS }, () => {
    const start = performance.now();
    run();
    return performance.now() - start;
  }).sort((a, b) => a - b);
  return {
    read,
    median: Number(durations[Math.floor(RUNS / 2)].toFixed(3)),
    p95: Number(durations[Math.floor(RUNS * 0.95)].toFixed(3)),
  };
}

/**
 * Times every content read of the site against the database of DATABASE_PATH.
 * @returns The timings.
 * @throws {Error} When the database file does not exist.
 */
function measure(): Timing[] {
  const path = databasePath();
  if (!existsSync(path)) {
    throw new Error(`No database at ${path}. Run pnpm content:import first.`);
  }
  const db = openDatabase(path);
  const reader = createContentReader(db);
  const timings: Timing[] = [];
  for (const locale of LOCALES) {
    timings.push(
      time(`listCaseStudies ${locale}`, () => reader.listCaseStudies(locale)),
      time(`getCv ${locale}`, () => reader.getCv(locale)),
      time(`getCvFile ${locale}`, () => reader.getCvFile(locale)),
    );
    for (const slug of publishedSlugs(db)) {
      timings.push(
        time(`getCaseStudy ${slug} ${locale}`, () =>
          reader.getCaseStudy(slug, locale),
        ),
      );
    }
  }
  for (const slug of publishedSlugs(db)) {
    const figures = reader.getCaseStudy(slug, "en")?.figures ?? [];
    for (const figure of figures) {
      timings.push(
        time(`getAssetFile ${figure.slug}`, () =>
          reader.getAssetFile(figure.slug),
        ),
      );
    }
  }
  return timings;
}

console.table(measure());
