import "server-only";
import { and, desc, eq, inArray, lt } from "drizzle-orm";
import type { Db } from "@/server/db/open";
import { visit } from "@/server/db/schema";
import type { Engagement, Visit } from "./visit";

/** How long the counter keeps a visit. */
export const KEPT_DAYS = 90;

const ONE_DAY_IN_MS = 24 * 60 * 60 * 1000;

/** The time of the last deletion of old visits, by database. */
const lastCleanup = new WeakMap<Db, number>();

/**
 * Gives the oldest time the counter keeps.
 * @param now The current time.
 * @returns The time KEPT_DAYS before now.
 */
export function keptSince(now: Date): Date {
  return new Date(now.getTime() - KEPT_DAYS * ONE_DAY_IN_MS);
}

/**
 * Deletes the visits older than KEPT_DAYS, at most once a day.
 * @param db The database.
 * @param now The current time.
 */
function deleteOldVisits(db: Db, now: Date): void {
  const last = lastCleanup.get(db) ?? 0;
  if (now.getTime() - last < ONE_DAY_IN_MS) return;
  db.delete(visit)
    .where(lt(visit.visitedAt, keptSince(now)))
    .run();
  lastCleanup.set(db, now.getTime());
}

/**
 * Saves a visit, then deletes the visits older than KEPT_DAYS.
 * @param db The database.
 * @param counted The visit.
 * @param now The time of the visit.
 */
export function recordVisit(db: Db, counted: Visit, now = new Date()): void {
  db.insert(visit)
    .values({ ...counted, visitedAt: now })
    .run();
  deleteOldVisits(db, now);
}

/**
 * Marks the latest visit of a page in a browser tab as engaged: the visitor
 * clicked, touched, pressed a key or turned the wheel on it.
 * @param db The database.
 * @param engagement The page to mark.
 * @param engagement.tabId The number of the browser tab.
 * @param engagement.path The path of the page.
 */
export function markEngaged(db: Db, { tabId, path }: Engagement): void {
  const latest = db
    .select({ id: visit.id })
    .from(visit)
    .where(and(eq(visit.tabId, tabId), eq(visit.path, path)))
    .orderBy(desc(visit.id))
    .limit(1);
  db.update(visit)
    .set({ engaged: true })
    .where(inArray(visit.id, latest))
    .run();
}
