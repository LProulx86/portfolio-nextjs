import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";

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
 * @param received The text received.
 * @param expected The text it should match.
 * @returns True when both texts are equal.
 */
export function sameText(received: string, expected: string): boolean {
  return timingSafeEqual(digest(received), digest(expected));
}
