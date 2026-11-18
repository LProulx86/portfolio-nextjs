import "server-only";
import { databasePath, openDatabase, type Db } from "./open";

// In development, the global keeps one connection across hot reloads instead
// of opening a new one on every change.
const globalForDb = globalThis as unknown as { db?: Db };

export const db: Db = globalForDb.db ?? openDatabase(databasePath());

if (process.env.NODE_ENV !== "production") {
  globalForDb.db = db;
}
