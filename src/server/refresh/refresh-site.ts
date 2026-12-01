import "server-only";
import { LOCALES } from "@/i18n/locales";
import { credentialsFromEnv } from "@/server/basic-auth";
import { refreshAuthorization } from "./authorization";

const REFRESH_PATH = "/api/refresh";

/** The public pages, without their language. */
const PAGES = ["", "/work", "/about"];

/**
 * Gives the address of the app on its own machine.
 * @returns The origin.
 */
function localOrigin(): string {
  return `http://127.0.0.1:${process.env.PORT || 3000}`;
}

/**
 * Lists the paths of the public pages, in every language.
 * @returns The paths.
 */
function publicPaths(): string[] {
  return LOCALES.flatMap((locale) => PAGES.map((page) => `/${locale}${page}`));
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
 * Requests every public page once.
 * @throws {Error} When a page fails.
 */
async function visitPages(): Promise<void> {
  for (const path of publicPaths()) {
    const response = await fetch(localOrigin() + path, {
      headers: passwordHeaders(),
    });
    await response.arrayBuffer();
    if (!response.ok) throw new Error(`${path} answered ${response.status}.`);
  }
}

/**
 * Refreshes the site running on this machine, then requests every public page.
 * @param tags The tags of the content to refresh.
 * @param secret The shared secret.
 * @throws {Error} When the refresh or a page fails.
 */
export async function refreshSite(
  tags: string[],
  secret: string,
): Promise<void> {
  await requestRefresh(tags, secret);
  await visitPages();
}
