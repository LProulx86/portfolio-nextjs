import "server-only";
import { sameText } from "@/server/security/same-text";

/**
 * Writes the Authorization header of a refresh.
 * @param secret The shared secret.
 * @returns The header value.
 */
export function refreshAuthorization(secret: string): string {
  return `Bearer ${secret}`;
}

/**
 * Checks the Authorization header of a refresh.
 * @param header The header, if any.
 * @param secret The shared secret.
 * @returns True when the header carries the secret. Always false without one.
 */
export function mayRefresh(
  header: string | null,
  secret: string | undefined = process.env.REFRESH_SECRET,
): boolean {
  if (!secret || header === null) return false;
  return sameText(header, refreshAuthorization(secret));
}
