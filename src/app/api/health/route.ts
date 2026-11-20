import { connection } from "next/server";
import { db } from "@/server/db/client";
import { checkDatabase } from "@/server/health";
import { logger } from "@/server/logger";
import { requestIdFrom } from "@/server/security/request";

const NO_STORE = { "Cache-Control": "no-store" };

/**
 * Answers the Fly health check, which runs after each deploy and every 15
 * seconds. Fly sends no traffic to a machine that fails it. It is the only
 * path the password and the proxy do not cover.
 * @param request The incoming request.
 * @returns 200 when the database answers, 503 otherwise. The body never
 * carries the database error.
 */
export async function GET(request: Request) {
  // better-sqlite3 is synchronous, so Next.js cannot tell this handler reads
  // data. connection() makes it run on every request instead of at build.
  await connection();

  const result = checkDatabase(db);
  if (!result.ok) {
    logger.error("health_check_failed", {
      requestId: requestIdFrom(request.headers),
      reason: result.error,
    });
    return Response.json({ ok: false }, { status: 503, headers: NO_STORE });
  }
  return Response.json({ ok: true }, { headers: NO_STORE });
}
