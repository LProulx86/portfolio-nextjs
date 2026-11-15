import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import { openDatabase, type Db } from "./open";

export const MIGRATIONS_FOLDER = join(process.cwd(), "drizzle");

/**
 * Creates a SQLite file in a temporary folder and applies every migration
 * from `drizzle/`, so a test starts from the real schema. Call `cleanup()`
 * at the end of the test to close the database and delete the folder.
 */
export function createTestDb(): { db: Db; path: string; cleanup: () => void } {
  const dir = mkdtempSync(join(tmpdir(), "portfolio-test-"));
  const path = join(dir, "test.db");
  const db = openDatabase(path);
  migrate(db, { migrationsFolder: MIGRATIONS_FOLDER });

  return {
    db,
    path,
    cleanup: () => {
      db.$client.close();
      rmSync(dir, { recursive: true, force: true });
    },
  };
}
