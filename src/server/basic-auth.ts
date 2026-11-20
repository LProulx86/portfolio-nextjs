import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";

export type Credentials = { username: string; password: string };

const BASIC_PREFIX = "Basic ";

/**
 * Reads the site password from BASIC_AUTH_USERNAME and BASIC_AUTH_PASSWORD.
 * Without a password the site is open, as in local development, and on Fly
 * once the site goes public (issue #35).
 * @param env The environment variables to read.
 * @returns The expected credentials, or null when no password is set.
 */
export function credentialsFromEnv(
  env: Record<string, string | undefined> = process.env,
): Credentials | null {
  const password = env.BASIC_AUTH_PASSWORD;
  if (!password) return null;
  return { username: env.BASIC_AUTH_USERNAME || "preview", password };
}

/**
 * Hashes a text, so two texts of any length can be compared in constant time.
 * @param text The text to hash.
 * @returns Its SHA-256 digest.
 */
function digest(text: string): Buffer {
  return createHash("sha256").update(text).digest();
}

/**
 * Compares two texts in constant time, so the time taken reveals nothing.
 * @param received The text sent by the browser.
 * @param expected The text it should match.
 * @returns True when both texts are equal.
 */
function sameText(received: string, expected: string): boolean {
  return timingSafeEqual(digest(received), digest(expected));
}

/**
 * Reads the username and password from an Authorization header.
 * @param header The Authorization header, if any.
 * @returns The credentials, or null when the header is not valid Basic auth.
 */
function parseBasicHeader(header: string | null): Credentials | null {
  if (!header?.startsWith(BASIC_PREFIX)) return null;

  const decoded = Buffer.from(
    header.slice(BASIC_PREFIX.length),
    "base64",
  ).toString("utf8");
  const colon = decoded.indexOf(":");
  if (colon === -1) return null;

  return {
    username: decoded.slice(0, colon),
    password: decoded.slice(colon + 1),
  };
}

/**
 * Checks an Authorization header against the expected credentials.
 * @param header The Authorization header, if any.
 * @param expected The credentials the site expects.
 * @returns True when the header carries the expected username and password.
 */
export function isAuthorized(
  header: string | null,
  expected: Credentials,
): boolean {
  const received = parseBasicHeader(header);
  if (!received) return false;

  const usernameMatches = sameText(received.username, expected.username);
  const passwordMatches = sameText(received.password, expected.password);
  return usernameMatches && passwordMatches;
}
