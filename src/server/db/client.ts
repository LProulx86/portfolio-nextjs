import "server-only";
import { runMigrations } from "./migrate";
import { databasePath, openDatabase, type Db } from "./open";

// In development, the global keeps one connection across hot reloads instead
// of opening a new one on every change.
const globalForDb = globalThis as unknown as { db?: Db };

/**
 * Opens the database of the app.
 * @returns The database, or an empty one in memory during the build.
 */
function openAppDatabase(): Db {
  if (process.env.NEXT_PHASE !== "phase-production-build") {
    return openDatabase(databasePath());
  }
  const empty = openDatabase(":memory:");
  runMigrations(empty);
  return empty;
}

export const db: Db = globalForDb.db ?? openAppDatabase();

if (process.env.NODE_ENV !== "production") {
  globalForDb.db = db;
}
