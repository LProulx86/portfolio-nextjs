import { connection } from "next/server";
import { db } from "@/server/db/client";
import { checkDatabase } from "@/server/health";
import { logger } from "@/server/logger";
import { REQUEST_ID_HEADER, safeRequestId } from "@/server/security/request";

const NO_STORE = { "Cache-Control": "no-store" };

/**
 * Answers the Fly health check, on every request, without the site password.
 * @param request The incoming request.
 * @returns 200 when the database answers, 503 otherwise.
 */
export async function GET(request: Request) {
  await connection();

  const result = checkDatabase(db);
  if (!result.ok) {
    logger.error("health_check_failed", {
      requestId: safeRequestId(request.headers.get(REQUEST_ID_HEADER)),
      reason: result.error,
    });
    return Response.json({ ok: false }, { status: 503, headers: NO_STORE });
  }
  return Response.json({ ok: true }, { headers: NO_STORE });
}
