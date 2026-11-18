/**
 * Applies the database migrations when a server starts, before it accepts
 * requests, in development and in production alike (decision 0006). It does
 * nothing in the Edge runtime, which has no file system, or during the build,
 * which has no database.
 */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  if (process.env.NEXT_PHASE === "phase-production-build") return;

  const { db } = await import("./server/db/client");
  const { runMigrations } = await import("./server/db/migrate");
  runMigrations(db);
}
