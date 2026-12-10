import "server-only";
import { db } from "@/server/db/client";
import { markEngaged, recordVisit } from "./record";
import { messageFromBeacon } from "./visit";

/** The most visits the script of the site may save in one minute. */
export const MAX_BEACONS_PER_MINUTE = 120;

const ONE_MINUTE_IN_MS = 60 * 1000;

/**
 * Creates a limit of saves per minute, counted from the first save of each
 * minute.
 * @param max The most saves in one minute.
 * @returns A function that tells whether one more save is allowed at a time.
 */
export function createMinuteLimit(max: number): (now: number) => boolean {
  let windowStart = 0;
  let count = 0;

  /**
   * Tells whether one more save is allowed, and counts it.
   * @param now The current time, in milliseconds.
   * @returns True while the minute has room left.
   */
  function allow(now: number): boolean {
    if (now - windowStart >= ONE_MINUTE_IN_MS) {
      windowStart = now;
      count = 0;
    }
    count += 1;
    return count <= max;
  }

  return allow;
}

const allowBeacon = createMinuteLimit(MAX_BEACONS_PER_MINUTE);

/**
 * Saves the page or the click on the CV that the script of the site sends,
 * or marks a page as engaged, when it counts and the minute has room left.
 * @param body The body of the request, as JSON.
 * @param headers The request headers.
 */
export function countBeacon(body: string, headers: Headers): void {
  const message = messageFromBeacon(body, headers);
  if (!message || !allowBeacon(Date.now())) return;
  if (message.kind === "engagement") markEngaged(db, message.engagement);
  else recordVisit(db, message.visit);
}
