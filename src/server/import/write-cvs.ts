import "server-only";
import { and, eq } from "drizzle-orm";
import { CV_TAG } from "@/server/content/tags";
import type { Db } from "@/server/db/open";
import { document } from "@/server/db/schema";
import type { CvContent } from "./read-source";
import { changeOf, type Change, type ImportReport } from "./report";
import { settleRecord, syncRow } from "./rows";

/**
 * Writes the CV of one language.
 * @param db The database to write.
 * @param cv The CV from cv.yaml, with its prepared file.
 * @returns What changed.
 */
function writeCv(db: Db, cv: CvContent): Change {
  const where = and(eq(document.kind, "cv"), eq(document.locale, cv.locale))!;
  const row = syncRow(db, document, where, {
    kind: "cv",
    locale: cv.locale,
    status: cv.status,
    filename: cv.filename,
    ...cv.pdf,
  });
  const changedParts = row === "updated" ? ["file or details"] : [];
  const action = settleRecord(db, document, where, row, changedParts);
  return changeOf(`CV ${cv.locale}`, action, [CV_TAG], changedParts);
}

/**
 * Writes the CVs of cv.yaml.
 * @param db The database to write.
 * @param cvs The CVs, one per language at most.
 * @returns What changed, and the CVs the file no longer lists.
 */
export function writeCvs(db: Db, cvs: CvContent[]): ImportReport {
  const locales = cvs.map((cv) => cv.locale);
  const notInSource = db
    .select({ locale: document.locale })
    .from(document)
    .where(eq(document.kind, "cv"))
    .all()
    .filter(({ locale }) => !locales.includes(locale))
    .map(({ locale }) => `CV ${locale}`);
  return { changes: cvs.map((cv) => writeCv(db, cv)), notInSource };
}
