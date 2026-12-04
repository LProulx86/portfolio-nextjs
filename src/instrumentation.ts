import type { Instrumentation } from "next";

/**
 * Applies the database migrations when a Node.js server starts, before it
 * accepts requests. In production, it also checks SITE_URL and starts the
 * warm-up. It does nothing in the Edge runtime or during the build.
 */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  if (process.env.NEXT_PHASE === "phase-production-build") return;

  const { db } = await import("./server/db/client");
  const { runMigrations } = await import("./server/db/migrate");
  runMigrations(db);

  if (process.env.NODE_ENV !== "production") return;
  const { requireSiteUrl } = await import("./site-url");
  requireSiteUrl();
  const { warmUp } = await import("./server/refresh/warm-up");
  void warmUp();
}

/**
 * Logs every error the server catches, with the request ID, the method, the
 * path without its query string, the route and the error.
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

  const [{ logger }, { REQUEST_ID_HEADER, safeRequestId }] = await Promise.all([
    import("./server/logger"),
    import("./server/security/request"),
  ]);
  const idHeader =
    context.routeType === "proxy" ? "fly-request-id" : REQUEST_ID_HEADER;
  logger.error("request_failed", {
    requestId: safeRequestId(request.headers[idHeader]),
    method: request.method,
    path: request.path.split("?")[0],
    routePath: context.routePath,
    routeType: context.routeType,
    error: error instanceof Error ? error : String(error),
  });
};
