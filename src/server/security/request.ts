import "server-only";

export const REQUEST_ID_HEADER = "x-request-id";

const SAFE_ID = /^[A-Za-z0-9_-]{1,128}$/;
const SAFE_ADDRESS = /^[0-9A-Fa-f.:]{2,45}$/;

/**
 * Gives the request an ID that logs carry. Fly sets Fly-Request-Id, which its
 * own logs show too. Elsewhere, as in local development, a new one is made. An
 * ID the visitor sends is never trusted.
 * @param headers The request headers.
 * @returns The ID.
 */
export function requestIdFrom(headers: Headers): string {
  const flyId = headers.get("fly-request-id");
  return flyId && SAFE_ID.test(flyId) ? flyId : crypto.randomUUID();
}

/**
 * Reads the visitor's address, to count their attempts. The Fly proxy sets
 * Fly-Client-IP and replaces any value the visitor sends. X-Forwarded-For is
 * not read, because a visitor can write it.
 * @param headers The request headers.
 * @returns The address, or "unknown" outside Fly.
 */
export function clientAddress(headers: Headers): string {
  const address = headers.get("fly-client-ip");
  return address && SAFE_ADDRESS.test(address) ? address : "unknown";
}
