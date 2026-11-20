import "server-only";
import { join } from "node:path";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import type { Db } from "./open";

export const MIGRATIONS_FOLDER = join(process.cwd(), "drizzle");

/**
 * Applies the migrations from drizzle/ that the database does not have yet.
 * @param db The database to migrate.
 * @throws {Error} When a migration fails. It is then rolled back.
 */
export function runMigrations(db: Db): void {
  migrate(db, { migrationsFolder: MIGRATIONS_FOLDER });
}
