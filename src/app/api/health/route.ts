import { connection } from "next/server";
import { db } from "@/server/db/client";
import { checkDatabase } from "@/server/health";

const NO_STORE = { "Cache-Control": "no-store" };

/**
 * Answers the Fly health check, which runs after each deploy and every 15
 * seconds. Fly sends no traffic to a machine that fails it. It is the only
 * path the password does not cover.
 * @returns 200 when the database answers, 503 otherwise.
 */
export async function GET() {
  // better-sqlite3 is synchronous, so Next.js cannot tell this handler reads
  // data. connection() makes it run on every request instead of at build.
  await connection();

  const result = checkDatabase(db);
  if (!result.ok) {
    console.error("Health check failed:", result.error);
    return Response.json({ ok: false }, { status: 503, headers: NO_STORE });
  }
  return Response.json({ ok: true }, { headers: NO_STORE });
}
