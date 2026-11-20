import "server-only";
import { sql } from "drizzle-orm";
import type { Db } from "./db/open";

export type HealthResult = { ok: true } | { ok: false; error: string };

/**
 * Runs one query on the database. It never throws.
 * @param db The database to check.
 * @returns ok when the database answers, or the error it raised.
 */
export function checkDatabase(db: Db): HealthResult {
  try {
    const row = db.get<{ ok: number }>(sql`select 1 as ok`);
    return row?.ok === 1
      ? { ok: true }
      : { ok: false, error: "Unexpected result" };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : String(error),
    };
  }
}
