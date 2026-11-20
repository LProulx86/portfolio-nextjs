import type { Instrumentation } from "next";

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

/**
 * Logs every error the server catches, with the request ID. The visitor only
 * sees the generic error page, with the digest to match this line. The query
 * string is left out, since it may carry what a visitor typed.
 * @param error What was thrown.
 * @param request The request that failed.
 * @param context Where it failed.
 */
export const onRequestError: Instrumentation.onRequestError = async (
  error,
  request,
  context,
) => {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;

  const { logger } = await import("./server/logger");
  const { REQUEST_ID_HEADER } = await import("./server/security/request");
  logger.error("request_failed", {
    requestId: request.headers[REQUEST_ID_HEADER],
    method: request.method,
    path: request.path.split("?")[0],
    routePath: context.routePath,
    routeType: context.routeType,
    error,
  });
};
