import "server-only";
import { setTimeout as wait } from "node:timers/promises";
import { LOCALES } from "@/i18n/locales";
import { credentialsFromEnv } from "@/server/basic-auth";
import { refreshAuthorization } from "./authorization";

const REFRESH_PATH = "/api/refresh";

/** The public pages, without their language. */
const PAGES = ["", "/work", "/about"];

const PAGE_ATTEMPTS = 40;
const PAGE_DELAY_MS = 250;

/** The longest a page that failed to refresh is kept before another try. */
const FAILED_PAGE_SECONDS = 30;

/**
 * Gives the address of the app on its own machine.
 * @returns The origin.
 */
function localOrigin(): string {
  return `http://127.0.0.1:${process.env.PORT || 3000}`;
}

/**
 * Lists the paths of the public pages, in every language.
 * @param slugs The slugs of the case studies whose page to request.
 * @returns The paths.
 */
function publicPaths(slugs: string[]): string[] {
  const pages = [...PAGES, ...slugs.map((slug) => `/work/${slug}`)];
  return LOCALES.flatMap((locale) => pages.map((page) => `/${locale}${page}`));
}

/**
 * Writes the headers that pass the site password.
 * @returns The headers, empty when the site has no password.
 */
function passwordHeaders(): Record<string, string> {
  const credentials = credentialsFromEnv();
  if (!credentials) return {};
  const { username, password } = credentials;
  const token = Buffer.from(`${username}:${password}`).toString("base64");
  return { authorization: `Basic ${token}` };
}

/**
 * Marks tagged content as out of date.
 * @param tags The tags.
 * @param secret The shared secret.
 * @throws {Error} When the site refuses or does not answer.
 */
async function requestRefresh(tags: string[], secret: string): Promise<void> {
  const response = await fetch(localOrigin() + REFRESH_PATH, {
    method: "POST",
    headers: {
      authorization: refreshAuthorization(secret),
      "content-type": "application/json",
    },
    body: JSON.stringify({ tags }),
  });
  if (!response.ok) throw new Error(`The refresh answered ${response.status}.`);
}

/**
 * Tells whether a page is still the version kept after a failed refresh.
 * @param response The response of the page.
 * @returns True when Next.js will soon try again.
 */
function isFailedRefresh(response: Response): boolean {
  const cacheControl = response.headers.get("cache-control") ?? "";
  const seconds = /s-maxage=(\d+)/.exec(cacheControl)?.[1];
  return seconds !== undefined && Number(seconds) <= FAILED_PAGE_SECONDS;
}

/**
 * Requests a page until its new version is ready.
 * @param path The path.
 * @param delayMs The time between two requests.
 * @returns True when the new version is served, or the page no longer exists.
 * False when it failed or takes too long.
 */
async function isPageRefreshed(
  path: string,
  delayMs: number,
): Promise<boolean> {
  for (let attempt = 1; attempt <= PAGE_ATTEMPTS; attempt += 1) {
    const response = await fetch(localOrigin() + path, {
      headers: passwordHeaders(),
    });
    await response.arrayBuffer();
    if (response.status === 404) return true;
    if (!response.ok) return false;
    if (response.headers.get("x-nextjs-cache") !== "STALE") {
      return !isFailedRefresh(response);
    }
    await wait(delayMs);
  }
  return false;
}

/**
 * Refreshes the site running on this machine, and waits for the new version of
 * every public page.
 * @param tags The tags of the content to refresh.
 * @param secret The shared secret.
 * @param slugs The slugs of the case studies whose page to request.
 * @param delayMs The time between two requests of a page.
 * @throws {Error} When the site refuses or a page has no new version.
 */
export async function refreshSite(
  tags: string[],
  secret: string,
  slugs: string[],
  delayMs: number = PAGE_DELAY_MS,
): Promise<void> {
  await requestRefresh(tags, secret);
  const failed: string[] = [];
  for (const path of publicPaths(slugs)) {
    if (!(await isPageRefreshed(path, delayMs))) failed.push(path);
  }
  if (failed.length > 0) {
    throw new Error(`No new version of ${failed.join(", ")}.`);
  }
}
