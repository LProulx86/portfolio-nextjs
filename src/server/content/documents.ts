import "server-only";
import { and, eq } from "drizzle-orm";
import type { Db } from "@/server/db/open";
import { document } from "@/server/db/schema";
import {
  cvFileSchema,
  cvSchema,
  type Cv,
  type CvFile,
  type Locale,
} from "./schemas";

const CV_DETAILS = {
  locale: document.locale,
  filename: document.filename,
  byteSize: document.byteSize,
  sha256: document.sha256,
  updatedAt: document.updatedAt,
};

const CV_WITH_FILE = { ...CV_DETAILS, data: document.data };

/**
 * Reads the published CV of one language.
 * @param db The database to read.
 * @param locale The language of the CV.
 * @param columns The columns to read.
 * @returns The CV, or undefined when none is published.
 */
function findPublishedCv<Columns extends typeof CV_DETAILS>(
  db: Db,
  locale: Locale,
  columns: Columns,
) {
  return db
    .select(columns)
    .from(document)
    .where(
      and(
        eq(document.kind, "cv"),
        eq(document.locale, locale),
        eq(document.status, "published"),
      ),
    )
    .get();
}

/**
 * Finds the CV to offer on a page: its own language, or English when the
 * French one is missing.
 * @param db The database to read.
 * @param locale The language of the page.
 * @param columns The columns to read.
 * @returns The CV and whether it fell back to English, or null when no CV is
 * published.
 */
function findCvForPage<Columns extends typeof CV_DETAILS>(
  db: Db,
  locale: Locale,
  columns: Columns,
) {
  const own = findPublishedCv(db, locale, columns);
  if (own) return { cv: own, fallback: false };
  if (locale === "en") return null;
  const english = findPublishedCv(db, "en", columns);
  return english ? { cv: english, fallback: true } : null;
}

/**
 * Reads the CV to link to from a page, without its file.
 * @param db The database to read.
 * @param locale The language of the page.
 * @returns The CV details, or null when no CV is published.
 */
export function getCv(db: Db, locale: Locale): Cv | null {
  const found = findCvForPage(db, locale, CV_DETAILS);
  if (!found) return null;
  return cvSchema.parse({
    locale: found.cv.locale,
    fallback: found.fallback,
    filename: found.cv.filename,
    byteSize: found.cv.byteSize,
    sha256: found.cv.sha256,
    updatedAt: found.cv.updatedAt,
  });
}

/**
 * Reads the PDF of the CV, for the route that serves it.
 * @param db The database to read.
 * @param locale The language of the page.
 * @returns The file, its name and its date, or null when no CV is published.
 */
export function getCvFile(db: Db, locale: Locale): CvFile | null {
  const found = findCvForPage(db, locale, CV_WITH_FILE);
  if (!found) return null;
  return cvFileSchema.parse({
    mimeType: "application/pdf",
    data: found.cv.data,
    byteSize: found.cv.byteSize,
    sha256: found.cv.sha256,
    filename: found.cv.filename,
    updatedAt: found.cv.updatedAt,
  });
}
