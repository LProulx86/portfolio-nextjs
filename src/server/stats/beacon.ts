import "server-only";
import { db } from "@/server/db/client";
import { recordVisit } from "./record";
import { visitFromBeacon } from "./visit";

/**
 * Saves the page or the click on the CV that the script of the site sends,
 * when it counts.
 * @param body The body of the request, as JSON.
 * @param headers The request headers.
 */
export function countBeacon(body: string, headers: Headers): void {
  const visit = visitFromBeacon(body, headers);
  if (visit) recordVisit(db, visit);
}
