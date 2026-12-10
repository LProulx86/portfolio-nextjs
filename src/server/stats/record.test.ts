import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createTestDb } from "@/server/db/testing";
import { visit } from "@/server/db/schema";
import { KEPT_DAYS, keptSince, markEngaged, recordVisit } from "./record";
import type { Visit } from "./visit";

const PAGE: Visit = {
  kind: "page",
  path: "/en",
  referrerHost: null,
  previewer: null,
  tabId: null,
  timeZone: null,
};

let testDb: ReturnType<typeof createTestDb>;

beforeEach(() => {
  testDb = createTestDb();
});

afterEach(() => {
  testDb.cleanup();
});

describe("keptSince", () => {
  it(`goes back ${KEPT_DAYS} days`, () => {
    expect(keptSince(new Date("2026-12-08T12:00:00Z")).toISOString()).toBe(
      "2026-09-09T12:00:00.000Z",
    );
  });
});

describe("recordVisit", () => {
  it("saves the visit with its time", () => {
    const now = new Date("2026-12-08T12:00:00Z");
    recordVisit(testDb.db, PAGE, now);
    expect(testDb.db.select().from(visit).all()).toEqual([
      { id: 1, visitedAt: now, ...PAGE, engaged: false },
    ]);
  });

  it(`deletes the visits older than ${KEPT_DAYS} days`, () => {
    const now = new Date("2026-12-08T12:00:00Z");
    testDb.db
      .insert(visit)
      .values([
        { ...PAGE, path: "/en/old", visitedAt: new Date("2026-09-01Z") },
        { ...PAGE, path: "/en/recent", visitedAt: new Date("2026-11-01Z") },
      ])
      .run();
    recordVisit(testDb.db, PAGE, now);
    const paths = testDb.db
      .select({ path: visit.path })
      .from(visit)
      .all()
      .map(({ path }) => path);
    expect(paths).toEqual(["/en/recent", "/en"]);
  });

  it("refuses a path that does not start with a slash", () => {
    expect(() => recordVisit(testDb.db, { ...PAGE, path: "en" })).toThrow();
  });
});

describe("markEngaged", () => {
  const TAB = "aaaaaaaaaaaaaaaa";

  it("marks only the latest visit of the page in the tab", () => {
    const tabPage = { ...PAGE, tabId: TAB };
    recordVisit(testDb.db, tabPage);
    recordVisit(testDb.db, { ...tabPage, path: "/en/about" });
    recordVisit(testDb.db, tabPage);
    recordVisit(testDb.db, { ...PAGE, tabId: "bbbbbbbbbbbbbbbb" });
    markEngaged(testDb.db, { tabId: TAB, path: "/en" });
    const engaged = testDb.db
      .select({ id: visit.id, engaged: visit.engaged })
      .from(visit)
      .all();
    expect(engaged).toEqual([
      { id: 1, engaged: false },
      { id: 2, engaged: false },
      { id: 3, engaged: true },
      { id: 4, engaged: false },
    ]);
  });
});
