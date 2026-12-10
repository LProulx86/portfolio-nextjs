import "server-only";
import { asc, gte } from "drizzle-orm";
import type { Db } from "@/server/db/open";
import { visit } from "@/server/db/schema";
import type { Visit } from "./visit";

export type SavedVisit = Visit & { visitedAt: Date; engaged: boolean };

type Count = [label: string, count: number];

/** The visits of one browser tab, or a CV opened from outside, oldest first. */
export type Journey = SavedVisit[];

/** The time zone of the times in the report. */
const TIME_ZONE = "America/Toronto";

/** How many of the latest journeys the report lists. */
const LATEST_COUNT = 20;

/** The label of a journey with no other site before it. */
const DIRECT = "(direct)";

/** The label of a journey with no time zone, such as a CV opened from outside. */
const UNKNOWN_PLACE = "(unknown)";

/** The mark of a journey where the visitor interacted with a page. */
const ENGAGED_MARK = "✓";

const ONE_MINUTE_IN_MS = 60 * 1000;

const TIME_FORMAT = new Intl.DateTimeFormat("sv-SE", {
  timeZone: TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
});

const CSV_COLUMNS = [
  "visited_at",
  "kind",
  "path",
  "referrer_host",
  "previewer",
  "tab_id",
  "time_zone",
  "engaged",
] as const;

/**
 * Reads the visits since a time, oldest first.
 * @param db The database.
 * @param since The oldest time to read.
 * @returns The visits.
 */
export function readVisits(db: Db, since: Date): SavedVisit[] {
  return db
    .select({
      visitedAt: visit.visitedAt,
      kind: visit.kind,
      path: visit.path,
      referrerHost: visit.referrerHost,
      previewer: visit.previewer,
      tabId: visit.tabId,
      timeZone: visit.timeZone,
      engaged: visit.engaged,
    })
    .from(visit)
    .where(gte(visit.visitedAt, since))
    .orderBy(asc(visit.visitedAt), asc(visit.id))
    .all();
}

/**
 * Counts values, most frequent first, then in alphabetical order.
 * @param values The values.
 * @returns Each value with its count.
 */
export function countBy(values: string[]): Count[] {
  const counts = new Map<string, number>();
  for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1);
  return [...counts].sort(
    ([labelA, countA], [labelB, countB]) =>
      countB - countA || labelA.localeCompare(labelB),
  );
}

/**
 * Groups the visits of each browser tab into a journey. A CV opened from
 * outside the site is a journey of its own. The link previews are left out.
 * @param visits The visits, oldest first.
 * @returns The journeys, the latest first.
 */
export function groupJourneys(visits: SavedVisit[]): Journey[] {
  const journeys = new Map<string, Journey>();
  visits.forEach((counted, index) => {
    if (counted.kind === "preview") return;
    const key = counted.tabId ?? `outside-${index}`;
    const journey = journeys.get(key);
    if (journey) journey.push(counted);
    else journeys.set(key, [counted]);
  });
  return [...journeys.values()].sort((a, b) => lastTime(b) - lastTime(a));
}

/**
 * Gives the time of the last visit of a journey.
 * @param journey The journey.
 * @returns The time, in milliseconds.
 */
function lastTime(journey: Journey): number {
  return journey[journey.length - 1].visitedAt.getTime();
}

/**
 * Names the site a journey came from.
 * @param journey The journey.
 * @param ownHost The host name of the site.
 * @returns The host name of the referrer of its first visit, or (direct).
 */
export function sourceOf(journey: Journey, ownHost: string): string {
  const host = journey[0].referrerHost;
  return host && host !== ownHost ? host : DIRECT;
}

/**
 * Tells roughly where the visitor of a journey was.
 * @param journey The journey.
 * @returns The time zone of its browser, such as America/Toronto, or
 * (unknown).
 */
export function placeOf(journey: Journey): string {
  return journey.find(({ timeZone }) => timeZone)?.timeZone ?? UNKNOWN_PLACE;
}

/**
 * Tells whether the visitor of a journey clicked, touched, typed or scrolled.
 * @param journey The journey.
 * @returns True when at least one of its pages is engaged.
 */
export function isEngaged(journey: Journey): boolean {
  return journey.some(({ engaged }) => engaged);
}

/**
 * Writes a time in the time zone of the report.
 * @param time The time.
 * @returns For example 2026-12-08 14:03.
 */
export function formatTime(time: Date): string {
  return TIME_FORMAT.format(time);
}

/**
 * Writes a titled table of counts.
 * @param title The title.
 * @param counts The counts.
 * @returns The lines of the table, or a dash when it is empty.
 */
function countTable(title: string, counts: Count[]): string[] {
  const width = Math.max(
    title.length,
    ...counts.map(([label]) => label.length),
  );
  const rows = counts.map(
    ([label, count]) =>
      `  ${label.padEnd(width)}  ${String(count).padStart(5)}`,
  );
  return [`${title}`, ...(rows.length ? rows : ["  -"]), ""];
}

/**
 * Writes one journey on a line.
 * @param journey The journey.
 * @param ownHost The host name of the site.
 * @param placeWidth The width the time zone is padded to, so the lines of a
 * list start their paths at the same column.
 * @returns The time it started, a mark when the visitor interacted, the time
 * zone of the visitor, where it came from, each path in order, and how long
 * it lasted.
 */
export function journeyLine(
  journey: Journey,
  ownHost: string,
  placeWidth = 0,
): string {
  const start = journey[0].visitedAt;
  const minutes = Math.round(
    (lastTime(journey) - start.getTime()) / ONE_MINUTE_IN_MS,
  );
  const steps = [
    sourceOf(journey, ownHost),
    ...journey.map(({ path }) => path),
  ];
  const duration = minutes > 0 ? `  (${minutes} min)` : "";
  const mark = isEngaged(journey) ? ENGAGED_MARK : " ";
  return `  ${formatTime(start)}  ${mark}  ${placeOf(journey).padEnd(placeWidth)}  ${steps.join(" → ")}${duration}`;
}

/**
 * Lists the paths of the visits of one kind.
 * @param visits The visits.
 * @param kind The kind of visit.
 * @returns Their paths.
 */
function pathsOf(visits: SavedVisit[], kind: Visit["kind"]): string[] {
  return visits
    .filter((counted) => counted.kind === kind)
    .map(({ path }) => path);
}

/**
 * Writes the report of the visits.
 * @param visits The visits, oldest first.
 * @param options What the report covers.
 * @param options.days The number of days read.
 * @param options.ownHost The host name of the site.
 * @returns The report, as text for the terminal.
 */
export function formatReport(
  visits: SavedVisit[],
  { days, ownHost }: { days: number; ownHost: string },
): string {
  const previewers = visits.flatMap(({ previewer }) => previewer ?? []);
  const journeys = groupJourneys(visits);
  const inTabs = journeys.filter(([first]) => first.tabId);
  const engaged = inTabs.filter(isEngaged).length;
  const sources = journeys.map((journey) => sourceOf(journey, ownHost));
  const latestJourneys = journeys.slice(0, LATEST_COUNT);
  const placeWidth = Math.max(
    0,
    ...latestJourneys.map((journey) => placeOf(journey).length),
  );
  const latest = latestJourneys.map((journey) =>
    journeyLine(journey, ownHost, placeWidth),
  );
  return [
    `Visits of the last ${days} days (times in ${TIME_ZONE})`,
    "",
    ...countTable("Pages", countBy(pathsOf(visits, "page"))),
    ...countTable("CV downloads", countBy(pathsOf(visits, "cv"))),
    ...countTable("Link previews", countBy(previewers)),
    ...countTable("Came from", countBy(sources)),
    ...countTable("Where (time zone)", countBy(journeys.map(placeOf))),
    ...countTable("Journeys in a browser tab", [
      [`${ENGAGED_MARK} clicked, touched, typed or scrolled`, engaged],
      ["  no interaction", inTabs.length - engaged],
    ]),
    `Latest ${LATEST_COUNT} journeys`,
    ...(latest.length ? latest : ["  -"]),
  ].join("\n");
}

/**
 * Quotes a CSV field when it needs it.
 * @param value The field.
 * @returns The field, quoted if it holds a comma, a quote or a line break.
 */
function csvField(value: string): string {
  return /[",\n]/.test(value) ? `"${value.replaceAll('"', '""')}"` : value;
}

/**
 * Writes the visits as CSV, with times in UTC.
 * @param visits The visits.
 * @returns The CSV, with a header line.
 */
export function visitsToCsv(visits: SavedVisit[]): string {
  const lines = visits.map(
    ({
      visitedAt,
      kind,
      path,
      referrerHost,
      previewer,
      tabId,
      timeZone,
      engaged,
    }) =>
      [
        visitedAt.toISOString(),
        kind,
        path,
        referrerHost ?? "",
        previewer ?? "",
        tabId ?? "",
        timeZone ?? "",
        engaged ? "1" : "0",
      ]
        .map(csvField)
        .join(","),
  );
  return [CSV_COLUMNS.join(","), ...lines].join("\n") + "\n";
}
