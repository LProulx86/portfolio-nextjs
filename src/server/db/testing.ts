import "server-only";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { runMigrations } from "./migrate";
import { openDatabase, type Db } from "./open";

/**
 * Creates a migrated SQLite file in a temporary folder, so a test starts from
 * the real schema.
 * @returns The database, its path, and cleanup(), to call at the end of the
 * test.
 */
export function createTestDb(): { db: Db; path: string; cleanup: () => void } {
  const folder = mkdtempSync(join(tmpdir(), "portfolio-test-"));
  const path = join(folder, "test.db");
  const db = openDatabase(path);
  runMigrations(db);

  /** Closes the database and deletes its folder. */
  function cleanup() {
    db.$client.close();
    rmSync(folder, { recursive: true, force: true });
  }

  return { db, path, cleanup };
}
