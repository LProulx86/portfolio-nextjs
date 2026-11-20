import "server-only";
import type { Db } from "@/server/db/open";
import { ContentError } from "./content-error";
import type { ContentSource } from "./read-source";
import { mergeReports, type ImportReport } from "./report";
import { writeCaseStudies } from "./write-case-studies";
import { writeCvs } from "./write-cvs";
import { writeProfile } from "./write-profile";
import { writeSkillGroups } from "./write-skills";

const TRIGGER_MESSAGES: Record<string, string> = {
  case_study_requires_published_english:
    "A published case study needs a published English translation.",
  anonymized_case_study_diagrams_only:
    "An anonymized case study can only have diagrams, and the database still has a screenshot for it.",
};

/** Thrown inside the transaction of a dry run, so it is rolled back. */
class DryRunRollback extends Error {}

/**
 * Writes every section the source has, in an order the database rules
 * accept.
 * @param db The database to write.
 * @param source The content folder, read and validated.
 * @returns What changed.
 */
function writeContent(db: Db, source: ContentSource): ImportReport {
  const reports: ImportReport[] = [];
  if (source.profile) reports.push(writeProfile(db, source.profile));
  if (source.skillGroups)
    reports.push(writeSkillGroups(db, source.skillGroups));
  if (source.caseStudies)
    reports.push(writeCaseStudies(db, source.caseStudies));
  if (source.cvs) reports.push(writeCvs(db, source.cvs));
  return mergeReports(reports);
}

/**
 * Gives a clear message for the errors of the publishing triggers.
 * @param error The error the database raised.
 * @returns A ContentError for a known trigger, or the error itself.
 */
function explainDatabaseError(error: unknown): unknown {
  if (!(error instanceof Error)) return error;
  const message = TRIGGER_MESSAGES[error.message];
  return message ? new ContentError(message) : error;
}

/**
 * Writes the content in one transaction: everything is written, or nothing
 * is. A dry run does the same writes, so the database rules are checked too,
 * then rolls them back.
 * @param db The database to write.
 * @param source The content folder, read and validated.
 * @param dryRun Whether to roll everything back at the end.
 * @returns What changed, or would have changed.
 * @throws {ContentError} When the database refuses the content.
 */
export function importContent(
  db: Db,
  source: ContentSource,
  dryRun: boolean,
): ImportReport {
  let report: ImportReport = { changes: [], notInSource: [] };
  const writeAll = db.$client.transaction(() => {
    report = writeContent(db, source);
    if (dryRun) throw new DryRunRollback();
  });
  try {
    writeAll();
  } catch (error) {
    if (!(error instanceof DryRunRollback)) throw explainDatabaseError(error);
  }
  return report;
}
