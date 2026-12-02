import "server-only";
import { setTimeout as wait } from "node:timers/promises";
import { caseStudyPath, LOCALES } from "@/i18n/locales";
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

/** A page to request, and whether it may answer 404 once refreshed. */
type PageToRequest = { path: string; mayBeGone: boolean };

/**
 * Lists the public pages, in every language. A case study page may be gone,
 * once unpublished.
 * @param slugs The slugs of the case studies whose page to request.
 * @returns The pages.
 */
function pagesToRequest(slugs: string[]): PageToRequest[] {
  return LOCALES.flatMap((locale) => [
    ...PAGES.map((page) => ({ path: `/${locale}${page}`, mayBeGone: false })),
    ...slugs.map((slug) => ({
      path: caseStudyPath(locale, slug),
      mayBeGone: true,
    })),
  ]);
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
 * @param page The page.
 * @param page.path Its path.
 * @param page.mayBeGone Whether a 404 counts as its new version.
 * @param delayMs The time between two requests.
 * @returns True when the new version is served, or the page is gone and may
 * be. False when it failed or takes too long.
 */
async function isPageRefreshed(
  { path, mayBeGone }: PageToRequest,
  delayMs: number,
): Promise<boolean> {
  for (let attempt = 1; attempt <= PAGE_ATTEMPTS; attempt += 1) {
    const response = await fetch(localOrigin() + path, {
      headers: passwordHeaders(),
    });
    await response.arrayBuffer();
    if (mayBeGone && response.status === 404) return true;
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
  for (const page of pagesToRequest(slugs)) {
    if (!(await isPageRefreshed(page, delayMs))) failed.push(page.path);
  }
  if (failed.length > 0) {
    throw new Error(`No new version of ${failed.join(", ")}.`);
  }
}
