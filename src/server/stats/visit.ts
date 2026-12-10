import "server-only";
import { z } from "zod";
import { LOCALES, PUBLIC_PAGES } from "@/i18n/locales";
import type { VISIT_KINDS } from "@/server/db/schema";
import { MAX_TIME_ZONE_LENGTH, TAB_ID_LENGTH } from "@/visit-beacon";

export type VisitKind = (typeof VISIT_KINDS)[number];

/** What the visit counter keeps about one request. */
export type Visit = {
  kind: VisitKind;
  path: string;
  referrerHost: string | null;
  previewer: string | null;
  tabId: string | null;
  timeZone: string | null;
};

/** A page of a browser tab where the visitor clicked, touched, pressed a key or turned the wheel. */
export type Engagement = { tabId: string; path: string };

/** The largest message the script of the site sends, in characters. */
export const MAX_BEACON_LENGTH = 1024;

/** The services that read the share image to show a link preview. */
const PREVIEWERS: [name: string, userAgent: RegExp][] = [
  ["linkedin", /LinkedInBot/i],
  ["slack", /Slack/i],
  ["discord", /Discordbot/i],
  ["teams", /SkypeUriPreview|MicrosoftPreview/i],
  ["whatsapp", /WhatsApp/i],
  ["telegram", /TelegramBot/i],
  ["facebook", /facebookexternalhit|Facebot/i],
  ["x", /Twitterbot/i],
];

/** The user agents of robots, scripts and test tools. */
const ROBOT =
  /bot|crawl|spider|slurp|preview|fetch|monitor|lighthouse|headless|curl|wget|python|axios|node|go-http|java\/|httpclient|facebookexternalhit|whatsapp/i;

const LOCALE_PART = `/(?:${LOCALES.join("|")})`;
const PAGE_PART = `(?:${PUBLIC_PAGES.filter(Boolean).join("|")}|/work/[a-z0-9-]+)?`;

const PAGE_PATH = new RegExp(`^${LOCALE_PART}${PAGE_PART}$`);
const CV_PATH = new RegExp(`^${LOCALE_PART}/cv\\.pdf$`);
const SHARE_IMAGE_PATH = new RegExp(`^${LOCALE_PART}${PAGE_PART}/share\\.png$`);

/** A time zone name of the browser, such as America/Toronto or UTC. */
const TIME_ZONE = /^[A-Za-z][A-Za-z0-9_+-]*(?:\/[A-Za-z0-9_+-]+)*$/;

/**
 * The message the script of the site sends for a page, a click on the CV, or
 * the first interaction with a page.
 */
const beaconSchema = z.object({
  path: z.string().max(200),
  tabId: z.string().regex(new RegExp(`^[0-9a-f]{${TAB_ID_LENGTH}}$`)),
  referrer: z.string().max(500).optional(),
  timeZone: z
    .string()
    .max(MAX_TIME_ZONE_LENGTH)
    .regex(TIME_ZONE)
    .optional()
    .catch(undefined),
  engaged: z.literal(true).optional(),
});

/**
 * Tells what a path is, for the visit counter.
 * @param path The path, without its query string.
 * @returns The kind of visit, or null for a path the counter skips.
 */
export function kindOfPath(path: string): VisitKind | null {
  if (PAGE_PATH.test(path)) return "page";
  if (CV_PATH.test(path)) return "cv";
  if (SHARE_IMAGE_PATH.test(path)) return "preview";
  return null;
}

/**
 * Names the service that asks for a share image.
 * @param userAgent The User-Agent header.
 * @returns Its short name, such as linkedin, or null for anything else.
 */
export function previewerOf(userAgent: string): string | null {
  const found = PREVIEWERS.find(([, pattern]) => pattern.test(userAgent));
  return found ? found[0] : null;
}

/**
 * Tells whether a request comes from a robot or a script.
 * @param userAgent The User-Agent header.
 * @returns True for a robot, or when there is no user agent.
 */
export function isRobot(userAgent: string): boolean {
  return userAgent === "" || ROBOT.test(userAgent);
}

/**
 * Tells whether the browser only prepares a page the visitor may open later.
 * @param headers The request headers.
 * @returns True for a browser prefetch or prerender.
 */
function isPrefetch(headers: Headers): boolean {
  const purpose = `${headers.get("purpose") ?? ""} ${headers.get("sec-purpose") ?? ""}`;
  return purpose.includes("prefetch");
}

/**
 * Reads the site a visitor came from.
 * @param referrer The Referer header, or the referrer the script sends.
 * @returns Its host name, such as linkedin.com, or null.
 */
export function referrerHostOf(
  referrer: string | null | undefined,
): string | null {
  if (!referrer) return null;
  try {
    return new URL(referrer).hostname || null;
  } catch {
    return null;
  }
}

/**
 * Builds the visit of a service that reads a share image.
 * @param path The path of the share image.
 * @param userAgent The User-Agent header.
 * @returns The visit, or null when no known service asked for it.
 */
function previewVisit(path: string, userAgent: string): Visit | null {
  const previewer = previewerOf(userAgent);
  if (!previewer) return null;
  return {
    kind: "preview",
    path,
    referrerHost: null,
    previewer,
    tabId: null,
    timeZone: null,
  };
}

/**
 * Builds the visit of a CV opened from outside the site, such as a link in an
 * email or an application. The script of the site counts the clicks inside it.
 * @param path The path of the CV.
 * @param headers The request headers.
 * @returns The visit, or null for a robot, a partial download, or a CV opened
 * from the site.
 */
function outsideCvVisit(path: string, headers: Headers): Visit | null {
  if (isRobot(headers.get("user-agent") ?? "") || headers.has("range")) {
    return null;
  }
  if (headers.get("sec-fetch-site") === "same-origin") return null;
  const referrerHost = referrerHostOf(headers.get("referer"));
  return {
    kind: "cv",
    path,
    referrerHost,
    previewer: null,
    tabId: null,
    timeZone: null,
  };
}

/**
 * Turns a request seen by the proxy into a visit to count: a CV opened from
 * outside the site, or a share image read by a previewer. The pages are
 * counted by the script of the site.
 * @param request The incoming request.
 * @returns The visit, or null for a request the proxy does not count.
 */
export function visitFrom(request: Request): Visit | null {
  if (request.method !== "GET" || isPrefetch(request.headers)) return null;
  const path = new URL(request.url).pathname;
  const kind = kindOfPath(path);
  if (kind === "cv") return outsideCvVisit(path, request.headers);
  if (kind === "preview") {
    return previewVisit(path, request.headers.get("user-agent") ?? "");
  }
  return null;
}

/** The message of the script of the site, once read: a visit to count or a page to mark as engaged. */
export type BeaconMessage =
  | { kind: "visit"; visit: Visit }
  | { kind: "engagement"; engagement: Engagement };

type Beacon = z.infer<typeof beaconSchema>;

/**
 * Reads the message the script of the site sends.
 * @param body The body of the request, as JSON.
 * @param headers The request headers.
 * @returns The message, or null for a robot or when it is not valid JSON of
 * the right shape.
 */
function parseBeacon(body: string, headers: Headers): Beacon | null {
  if (isRobot(headers.get("user-agent") ?? "")) return null;
  try {
    const parsed = beaconSchema.safeParse(JSON.parse(body));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

/**
 * Turns the message sent on the first click, touch, key or wheel turn on a
 * page into the page to mark as engaged.
 * @param beacon The message.
 * @returns The tab and the path of the page, or null for a path that is not a
 * page.
 */
function engagementOf(beacon: Beacon): Engagement | null {
  if (kindOfPath(beacon.path) !== "page") return null;
  return { tabId: beacon.tabId, path: beacon.path };
}

/**
 * Turns the message sent for a page or a click on the CV into a visit to
 * count, with the number of the browser tab and its time zone.
 * @param beacon The message.
 * @returns The visit, or null for a path that is not a page or the CV.
 */
function visitOf(beacon: Beacon): Visit | null {
  const kind = kindOfPath(beacon.path);
  if (kind !== "page" && kind !== "cv") return null;
  return {
    kind,
    path: beacon.path,
    referrerHost: referrerHostOf(beacon.referrer),
    previewer: null,
    tabId: beacon.tabId,
    timeZone: beacon.timeZone ?? null,
  };
}

/**
 * Reads the message of the script of the site once, as a visit to count or a
 * page to mark as engaged.
 * @param body The body of the request, as JSON.
 * @param headers The request headers.
 * @returns The message, or null for a robot, a wrong message, or a path the
 * counter does not keep.
 */
export function messageFromBeacon(
  body: string,
  headers: Headers,
): BeaconMessage | null {
  const beacon = parseBeacon(body, headers);
  if (!beacon) return null;
  if (beacon.engaged) {
    const engagement = engagementOf(beacon);
    return engagement && { kind: "engagement", engagement };
  }
  const visit = visitOf(beacon);
  return visit && { kind: "visit", visit };
}
