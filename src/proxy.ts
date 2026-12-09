import { NextResponse, type NextRequest } from "next/server";
import { isLocale } from "@/i18n/locales";
import { preferredLocale } from "@/i18n/preferred-locale";
import { credentialsFromEnv, isAuthorized } from "@/server/basic-auth";
import { REQUEST_ID_HEADER, requestIdFrom } from "@/server/security/request";
import { countVisit } from "@/server/stats/count";

/** The paths the site password does not cover. */
const OPEN_PATHS = ["/api/health", "/api/refresh"];

/** The start of the paths the site password does not cover: the images. */
const OPEN_PREFIXES = ["/media/"];

/** The first path segments that never have a language. */
const SERVER_SEGMENTS = [
  "api",
  "_next",
  "media",
  "robots.txt",
  "sitemap.xml",
  "llms.txt",
  "icon",
  "apple-icon",
];

/**
 * Tells whether a request may go through without the site password.
 * @param request The incoming request.
 * @returns True when no password is set, for an open path, or when the request
 * carries the password.
 */
function passesPassword(request: NextRequest): boolean {
  const expected = credentialsFromEnv();
  if (!expected || isOpenPath(request.nextUrl.pathname)) return true;
  return isAuthorized(request.headers.get("authorization"), expected);
}

/**
 * Tells whether the site password leaves a path open.
 * @param path The path.
 * @returns True for an open path, or a path under an open prefix.
 */
function isOpenPath(path: string): boolean {
  return (
    OPEN_PATHS.includes(path) ||
    OPEN_PREFIXES.some((prefix) => path.startsWith(prefix))
  );
}

/**
 * Asks for the site password.
 * @returns A 401 response.
 */
function askPassword(): NextResponse {
  return new NextResponse("Authentication required.", {
    status: 401,
    headers: {
      "WWW-Authenticate": 'Basic realm="Portfolio preview", charset="UTF-8"',
    },
  });
}

/**
 * Tells whether a path is a page without its language.
 * @param path The path.
 * @returns True when the path needs a language.
 */
function needsLocale(path: string): boolean {
  const segment = path.split("/")[1];
  return !isLocale(segment) && !SERVER_SEGMENTS.includes(segment);
}

/**
 * Sends the visitor to the same path in the language of their browser.
 * @param request The incoming request.
 * @returns A temporary redirect.
 */
function redirectToLocale(request: NextRequest): NextResponse {
  const locale = preferredLocale(request.headers.get("accept-language"));
  const url = request.nextUrl.clone();
  url.pathname = `/${locale}${url.pathname === "/" ? "" : url.pathname}`;
  return NextResponse.redirect(url, {
    status: 307,
    headers: { Vary: "Accept-Language" },
  });
}

/**
 * Passes a request on, with its ID.
 * @param request The incoming request.
 * @param requestId The ID of the request.
 * @returns The response of the page.
 */
function passOn(request: NextRequest, requestId: string): NextResponse {
  const headers = new Headers(request.headers);
  headers.set(REQUEST_ID_HEADER, requestId);
  return NextResponse.next({ request: { headers } });
}

/**
 * Chooses the response of a request.
 * @param request The incoming request.
 * @param requestId The ID of the request.
 * @returns The response, without its ID.
 */
function respond(request: NextRequest, requestId: string): NextResponse {
  if (!passesPassword(request)) return askPassword();
  if (needsLocale(request.nextUrl.pathname)) return redirectToLocale(request);
  void countVisit(request);
  return passOn(request, requestId);
}

/**
 * Gives every request an ID in the x-request-id header of the request and of
 * the response, asks for the site password on every path but the open ones,
 * adds the language to a path that has none, and counts the visits.
 * @param request The incoming request.
 * @returns The request passed on, a redirect, or a 401 asking for the password.
 */
export function proxy(request: NextRequest): NextResponse {
  const requestId = requestIdFrom(request.headers);
  const response = respond(request, requestId);
  response.headers.set(REQUEST_ID_HEADER, requestId);
  return response;
}
