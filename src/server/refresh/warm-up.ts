import "server-only";
import { setTimeout as wait } from "node:timers/promises";
import { CONTENT_TAG } from "@/server/content/tags";
import { logger } from "@/server/logger";
import { refreshSite } from "./refresh-site";

const ATTEMPTS = 60;
const DELAY_MS = 250;

/**
 * Refreshes every page once the server answers, and logs the result.
 * @param secret The shared secret.
 * @param refresh Refreshes the site.
 * @param delayMs The time before each attempt.
 */
export async function warmUp(
  secret: string | undefined = process.env.REFRESH_SECRET,
  refresh: typeof refreshSite = refreshSite,
  delayMs: number = DELAY_MS,
): Promise<void> {
  if (!secret) {
    logger.error("warm_up_skipped", { reason: "REFRESH_SECRET is not set" });
    return;
  }
  let lastError: unknown;
  for (let attempt = 1; attempt <= ATTEMPTS; attempt += 1) {
    await wait(delayMs);
    try {
      await refresh([CONTENT_TAG], secret);
      logger.info("warm_up_done", { attempt });
      return;
    } catch (error) {
      lastError = error;
    }
  }
  logger.error("warm_up_failed", { error: lastError });
}
