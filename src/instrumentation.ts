// Next.js calls register() once when a server starts, before it accepts
// requests. The app applies its database migrations here, in development
// and in production alike (decision 0006).
export async function register() {
  // The Edge runtime has no file system, and the build has no database.
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  if (process.env.NEXT_PHASE === "phase-production-build") return;

  const { db } = await import("./server/db/client");
  const { runMigrations } = await import("./server/db/migrate");
  runMigrations(db);
}
