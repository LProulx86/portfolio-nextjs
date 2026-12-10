import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createTestDb } from "@/server/db/testing";
import { recordVisit } from "./record";
import {
  countBy,
  formatReport,
  formatTime,
  groupJourneys,
  isEngaged,
  journeyLine,
  placeOf,
  readVisits,
  type SavedVisit,
  sourceOf,
  visitsToCsv,
} from "./report";

const OWN_HOST = "lproulx.ca";
const TAB_A = "aaaaaaaaaaaaaaaa";
const TAB_B = "bbbbbbbbbbbbbbbb";

/**
 * Builds a saved visit.
 * @param minute The minute of the visit, after 14:00 in Toronto.
 * @param fields The fields that differ from a page /en with no tab.
 * @returns The visit.
 */
function saved(minute: number, fields: Partial<SavedVisit> = {}): SavedVisit {
  return {
    visitedAt: new Date(Date.UTC(2026, 11, 8, 19, minute)),
    kind: "page",
    path: "/en",
    referrerHost: null,
    previewer: null,
    tabId: null,
    timeZone: null,
    engaged: false,
    ...fields,
  };
}

const VISITS: SavedVisit[] = [
  saved(3, {
    tabId: TAB_A,
    referrerHost: "www.linkedin.com",
    timeZone: "America/Toronto",
  }),
  saved(4, { tabId: TAB_B, path: "/fr", timeZone: "Europe/Paris" }),
  saved(5, { tabId: TAB_A, path: "/en/work/brio", engaged: true }),
  saved(6, { kind: "preview", path: "/en/share.png", previewer: "linkedin" }),
  saved(7, {
    tabId: TAB_A,
    kind: "cv",
    path: "/en/cv.pdf",
    timeZone: "America/Toronto",
  }),
  saved(8, { kind: "cv", path: "/en/cv.pdf", referrerHost: "mail.google.com" }),
];

describe("readVisits", () => {
  let testDb: ReturnType<typeof createTestDb>;

  beforeEach(() => {
    testDb = createTestDb();
  });

  afterEach(() => {
    testDb.cleanup();
  });

  it("reads the visits since a time, oldest first, with their tab", () => {
    const { visitedAt, ...visit } = saved(0, { tabId: TAB_A });
    recordVisit(
      testDb.db,
      { ...visit, path: "/en/old" },
      new Date("2026-11-01Z"),
    );
    recordVisit(testDb.db, { ...visit, path: "/en/b" }, visitedAt);
    recordVisit(
      testDb.db,
      { ...visit, path: "/en/a" },
      new Date("2026-12-01Z"),
    );
    const read = readVisits(testDb.db, new Date("2026-11-15Z"));
    expect(read.map(({ path }) => path)).toEqual(["/en/a", "/en/b"]);
    expect(read[0].tabId).toBe(TAB_A);
  });
});

describe("countBy", () => {
  it("puts the most frequent first, then sorts by name", () => {
    expect(countBy(["b", "a", "c", "c"])).toEqual([
      ["c", 2],
      ["a", 1],
      ["b", 1],
    ]);
  });
});

describe("groupJourneys", () => {
  it("groups each tab, keeps a CV from outside alone, and leaves out previews", () => {
    expect(
      groupJourneys(VISITS).map((journey) => journey.map(({ path }) => path)),
    ).toEqual([
      ["/en/cv.pdf"],
      ["/en", "/en/work/brio", "/en/cv.pdf"],
      ["/fr"],
    ]);
  });
});

describe("sourceOf", () => {
  it("names the referrer of the first visit, or (direct) for none or the site itself", () => {
    expect(sourceOf([VISITS[0]], OWN_HOST)).toBe("www.linkedin.com");
    expect(sourceOf([VISITS[1]], OWN_HOST)).toBe("(direct)");
    expect(sourceOf([saved(0, { referrerHost: OWN_HOST })], OWN_HOST)).toBe(
      "(direct)",
    );
  });
});

describe("isEngaged", () => {
  it("is true when one page of the journey is engaged", () => {
    expect(isEngaged([saved(0), saved(1, { engaged: true })])).toBe(true);
    expect(isEngaged([saved(0)])).toBe(false);
  });
});

describe("placeOf", () => {
  it("gives the first time zone of a journey, or (unknown) for none", () => {
    expect(placeOf([saved(0), saved(1, { timeZone: "Asia/Tokyo" })])).toBe(
      "Asia/Tokyo",
    );
    expect(placeOf([saved(0)])).toBe("(unknown)");
  });
});

describe("journeyLine", () => {
  it("writes the start, the mark, the time zone, the source, each path and the length", () => {
    const [, journey] = groupJourneys(VISITS);
    expect(journeyLine(journey, OWN_HOST)).toBe(
      "  2026-12-08 14:03  ✓  America/Toronto  www.linkedin.com → /en → /en/work/brio → /en/cv.pdf  (4 min)",
    );
  });

  it("leaves out the length of a journey shorter than a minute", () => {
    expect(journeyLine([VISITS[1]], OWN_HOST)).toBe(
      "  2026-12-08 14:04     Europe/Paris  (direct) → /fr",
    );
  });
});

describe("formatTime", () => {
  it("writes the time in Toronto", () => {
    expect(formatTime(new Date("2026-12-08T19:03:00Z"))).toBe(
      "2026-12-08 14:03",
    );
  });
});

describe("formatReport", () => {
  it("lists the pages, the CV, the previews, the sources, the places, the interactions and the aligned journeys", () => {
    const report = formatReport(VISITS, { days: 30, ownHost: OWN_HOST });
    expect(report).toContain("Visits of the last 30 days");
    expect(report).toMatch(
      /Pages\n {2}\/en\s+1\n {2}\/en\/work\/brio\s+1\n {2}\/fr\s+1/,
    );
    expect(report).toMatch(/CV downloads\n {2}\/en\/cv\.pdf\s+2/);
    expect(report).toMatch(/Link previews\n {2}linkedin\s+1/);
    expect(report).toMatch(
      /Came from\n {2}\(direct\)\s+1\n {2}mail\.google\.com\s+1\n {2}www\.linkedin\.com\s+1/,
    );
    expect(report).toMatch(
      /Journeys in a browser tab\n {2}✓ clicked, touched, typed or scrolled\s+1\n {4}no interaction\s+1/,
    );
    expect(report.split("\n").slice(-3)).toEqual([
      "  2026-12-08 14:08     (unknown)        mail.google.com → /en/cv.pdf",
      "  2026-12-08 14:03  ✓  America/Toronto  www.linkedin.com → /en → /en/work/brio → /en/cv.pdf  (4 min)",
      "  2026-12-08 14:04     Europe/Paris     (direct) → /fr",
    ]);
  });

  it("shows a dash for an empty table", () => {
    expect(formatReport([], { days: 7, ownHost: OWN_HOST })).toContain(
      "Pages\n  -",
    );
  });
});

describe("visitsToCsv", () => {
  it("writes a header and one line per visit, in UTC", () => {
    expect(visitsToCsv([VISITS[3], VISITS[4]])).toBe(
      [
        "visited_at,kind,path,referrer_host,previewer,tab_id,time_zone,engaged",
        "2026-12-08T19:06:00.000Z,preview,/en/share.png,,linkedin,,,0",
        `2026-12-08T19:07:00.000Z,cv,/en/cv.pdf,,,${TAB_A},America/Toronto,0`,
        "",
      ].join("\n"),
    );
  });
});
