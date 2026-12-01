import "server-only";
import type { RowChange } from "./rows";

/** What happened to one record. It names the record and its parts, never their text. */
export type Change = {
  subject: string;
  action: RowChange;
  parts: string[];
};

export type ImportReport = {
  changes: Change[];
  notInSource: string[];
};

/**
 * Builds the change of a record.
 * @param subject What the record is, such as "case study brio".
 * @param action What happened to it.
 * @param parts The parts that changed.
 * @returns The change.
 */
export function changeOf(
  subject: string,
  action: RowChange,
  parts: string[] = [],
): Change {
  return { subject, action, parts: action === "updated" ? parts : [] };
}

/**
 * Joins the reports of several sections.
 * @param reports The reports to join.
 * @returns One report.
 */
export function mergeReports(reports: ImportReport[]): ImportReport {
  return {
    changes: reports.flatMap((report) => report.changes),
    notInSource: reports.flatMap((report) => report.notInSource),
  };
}

/**
 * Writes one line of the report.
 * @param change The change to describe.
 * @returns For example "updated    case study brio (fr translation, tags)".
 */
function formatChange(change: Change): string {
  const parts = change.parts.length > 0 ? ` (${change.parts.join(", ")})` : "";
  return `${change.action.padEnd(10)} ${change.subject}${parts}`;
}

/**
 * Counts the records per action.
 * @param changes The changes.
 * @returns For example "2 created, 1 updated, 0 removed, 4 unchanged".
 */
function formatTotals(changes: Change[]): string {
  const actions = ["created", "updated", "removed", "unchanged"] as const;
  return actions
    .map((action) => {
      const count = changes.filter((change) => change.action === action).length;
      return `${count} ${action}`;
    })
    .join(", ");
}

/**
 * Writes the report the script prints.
 * @param report What the import did.
 * @param dryRun Whether nothing was written.
 * @returns The lines to print.
 */
export function formatReport(report: ImportReport, dryRun: boolean): string[] {
  const lines = report.changes.map(formatChange);
  lines.push("", formatTotals(report.changes));
  if (report.notInSource.length > 0) {
    lines.push(
      "",
      "In the database but not in the content folder (left as they are):",
      ...report.notInSource.map((subject) => `  ${subject}`),
    );
  }
  lines.push(
    "",
    dryRun ? "Dry run: nothing was written." : "The import is written.",
  );
  return lines;
}
