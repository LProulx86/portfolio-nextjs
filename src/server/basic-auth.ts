import { createHash, timingSafeEqual } from "node:crypto";

export type Credentials = { username: string; password: string };

/**
 * The site password, from BASIC_AUTH_USERNAME and BASIC_AUTH_PASSWORD.
 * Without a password, the site is open: that is the case in local
 * development, and on Fly once the site goes public (issue #35).
 */
export function credentialsFromEnv(
  env: Record<string, string | undefined> = process.env,
): Credentials | null {
  const password = env.BASIC_AUTH_PASSWORD;
  if (!password) return null;
  return { username: env.BASIC_AUTH_USERNAME || "preview", password };
}

// Hashing first gives both sides the same length, which timingSafeEqual needs,
// so the comparison takes the same time whatever the input.
function sameText(a: string, b: string): boolean {
  const hash = (text: string) => createHash("sha256").update(text).digest();
  return timingSafeEqual(hash(a), hash(b));
}

/** Checks an `Authorization: Basic ...` header against the expected credentials. */
export function isAuthorized(
  header: string | null,
  expected: Credentials,
): boolean {
  if (!header?.startsWith("Basic ")) return false;

  let decoded: string;
  try {
    decoded = Buffer.from(header.slice(6), "base64").toString("utf8");
  } catch {
    return false;
  }

  const colon = decoded.indexOf(":");
  if (colon === -1) return false;

  const usernameOk = sameText(decoded.slice(0, colon), expected.username);
  const passwordOk = sameText(decoded.slice(colon + 1), expected.password);
  return usernameOk && passwordOk;
}
