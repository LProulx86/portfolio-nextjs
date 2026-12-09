import "server-only";
import { visitFrom } from "./visit";

/**
 * Counts a request as a visit when it is one, without ever failing the
 * request: an error is only logged.
 * @param request The incoming request.
 */
export async function countVisit(request: Request): Promise<void> {
  const counted = visitFrom(request);
  if (!counted) return;
  try {
    const [{ db }, { recordVisit }] = await Promise.all([
      import("@/server/db/client"),
      import("./record"),
    ]);
    recordVisit(db, counted);
  } catch (error) {
    const { logger } = await import("@/server/logger");
    logger.warn("visit_not_counted", {
      path: counted.path,
      error: error instanceof Error ? error : String(error),
    });
  }
}
