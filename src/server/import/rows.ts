import "server-only";
import { type SQL, sql } from "drizzle-orm";
import type { SQLiteTable } from "drizzle-orm/sqlite-core";
import type { Db } from "@/server/db/open";
import { LOCALES } from "@/server/db/schema";
import type { Locale } from "@/server/content/schemas";

export type RowChange = "created" | "updated" | "removed" | "unchanged";

type Row = Record<string, unknown>;

/**
 * Replaces undefined with null, so an update clears a field the source left
 * empty instead of skipping it.
 * @param values The values to write.
 * @returns The same values, with null for each missing one.
 */
function withNulls(values: Row): Row {
  return Object.fromEntries(
    Object.entries(values).map(([column, value]) => [column, value ?? null]),
  );
}

/**
 * Compares a stored value with the value to write.
 * @param stored The value in the database.
 * @param wanted The value from the source.
 * @returns True when they are the same.
 */
function isSameValue(stored: unknown, wanted: unknown): boolean {
  if (Buffer.isBuffer(stored) && Buffer.isBuffer(wanted)) {
    return stored.equals(wanted);
  }
  return (stored ?? null) === (wanted ?? null);
}

/**
 * Tells whether a stored row already holds every value to write.
 * @param stored The row in the database.
 * @param wanted The values from the source.
 * @returns True when nothing would change.
 */
function hasSameValues(stored: Row, wanted: Row): boolean {
  return Object.entries(wanted).every(([column, value]) =>
    isSameValue(stored[column], value),
  );
}

/**
 * Inserts a row, updates it, or leaves it when it already matches.
 * @param db The database to write.
 * @param table The table of the row.
 * @param where Finds the row by its natural key.
 * @param values The values the row must hold.
 * @returns What happened to the row.
 */
export function syncRow<Table extends SQLiteTable>(
  db: Db,
  table: Table,
  where: SQL,
  values: Table["$inferInsert"],
): RowChange {
  const wanted = withNulls(values);
  const stored = db.select().from(table).where(where).get() as Row | undefined;
  if (!stored) {
    db.insert(table)
      .values(wanted as never)
      .run();
    return "created";
  }
  if (hasSameValues(stored, wanted)) return "unchanged";
  db.update(table)
    .set(wanted as never)
    .where(where)
    .run();
  return "updated";
}

/**
 * Deletes a row when it exists.
 * @param db The database to write.
 * @param table The table of the row.
 * @param where Finds the row.
 * @returns "removed", or "unchanged" when there was no row.
 */
function removeRow(db: Db, table: SQLiteTable, where: SQL): RowChange {
  const { changes } = db.delete(table).where(where).run();
  return changes > 0 ? "removed" : "unchanged";
}

/**
 * Writes the translation of each language, and deletes the one the source no
 * longer has.
 * @param db The database to write.
 * @param table The translation table.
 * @param whereLocale Finds the translation of one language.
 * @param valuesOf Gives the values of one language, or undefined when the
 * source has none.
 * @returns The translations that changed, for the report.
 */
export function syncTranslations<Table extends SQLiteTable>(
  db: Db,
  table: Table,
  whereLocale: (locale: Locale) => SQL,
  valuesOf: (locale: Locale) => Table["$inferInsert"] | undefined,
): string[] {
  const changed: string[] = [];
  for (const locale of LOCALES) {
    const values = valuesOf(locale);
    const where = whereLocale(locale);
    const change = values
      ? syncRow(db, table, where, values)
      : removeRow(db, table, where);
    if (change !== "unchanged") changed.push(`${locale} translation`);
  }
  return changed;
}

/**
 * Marks a main record as changed: one more version, and a new updated_at.
 * @param db The database to write.
 * @param table The table of the record.
 * @param where Finds the record.
 */
export function markChanged(db: Db, table: SQLiteTable, where: SQL): void {
  db.run(
    sql`update ${table} set "version" = "version" + 1, "updated_at" = unixepoch() where ${where}`,
  );
}

/**
 * Tells what happened to a record and its parts, and marks it as changed
 * when it already existed.
 * @param db The database to write.
 * @param table The table of the record.
 * @param where Finds the record.
 * @param row What happened to the record itself.
 * @param changedParts The parts that changed, such as a translation.
 * @returns created, updated or unchanged.
 */
export function settleRecord(
  db: Db,
  table: SQLiteTable,
  where: SQL,
  row: RowChange,
  changedParts: string[],
): RowChange {
  if (row === "created") return "created";
  if (changedParts.length === 0) return "unchanged";
  markChanged(db, table, where);
  return "updated";
}
