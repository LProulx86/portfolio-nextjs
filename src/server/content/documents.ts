import "server-only";
import { and, eq } from "drizzle-orm";
import type { Db } from "@/server/db/open";
import { document } from "@/server/db/schema";
import {
  cvSchema,
  fileSchema,
  type ContentFile,
  type Cv,
  type Locale,
} from "./schemas";

/**
 * Reads the published CV of one language.
 * @param db The database to read.
 * @param locale The language of the CV.
 * @returns The CV with its file, or undefined when none is published.
 */
function findPublishedCv(db: Db, locale: Locale) {
  return db
    .select()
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
 * @returns The CV and whether it fell back to English, or null when no CV is
 * published.
 */
function findCvForPage(db: Db, locale: Locale) {
  const own = findPublishedCv(db, locale);
  if (own) return { cv: own, fallback: false };
  if (locale === "en") return null;
  const english = findPublishedCv(db, "en");
  return english ? { cv: english, fallback: true } : null;
}

/**
 * Reads the CV to link to from a page, without its file.
 * @param db The database to read.
 * @param locale The language of the page.
 * @returns The CV details, or null when no CV is published.
 */
export function getCv(db: Db, locale: Locale): Cv | null {
  const found = findCvForPage(db, locale);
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
 * @returns The file, or null when no CV is published.
 */
export function getCvFile(db: Db, locale: Locale): ContentFile | null {
  const found = findCvForPage(db, locale);
  if (!found) return null;
  return fileSchema.parse({
    mimeType: "application/pdf",
    data: found.cv.data,
    byteSize: found.cv.byteSize,
    sha256: found.cv.sha256,
  });
}
