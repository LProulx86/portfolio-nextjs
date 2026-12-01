import "server-only";
import { isIPv4, isIPv6 } from "node:net";
import { logger } from "@/server/logger";

export const REQUEST_ID_HEADER = "x-request-id";

const SAFE_ID = /^[A-Za-z0-9_-]{1,128}$/;
const IPV6_GROUP_COUNT = 8;
const IPV6_PREFIX_GROUPS = 4;

/**
 * Checks a request ID before it reaches a log line.
 * @param value The ID, as read from a header.
 * @returns The ID, or undefined when it is missing or not made of safe
 * characters.
 */
export function safeRequestId(value: unknown): string | undefined {
  return typeof value === "string" && SAFE_ID.test(value) ? value : undefined;
}

/**
 * Gives the request an ID: the Fly-Request-Id header when it is safe, or a new
 * UUID.
 * @param headers The request headers.
 * @returns The ID.
 */
export function requestIdFrom(headers: Headers): string {
  return safeRequestId(headers.get("fly-request-id")) ?? crypto.randomUUID();
}

/**
 * Splits an IPv6 address into its eight groups, expanding "::" and an IPv4
 * tail.
 * @param address A valid IPv6 address, without a zone.
 * @returns The eight groups, as numbers.
 */
function ipv6Groups(address: string): number[] {
  const [head, tail = ""] = address.split("::");
  /**
   * Reads the groups of one side of "::".
   * @param side The text of that side.
   * @returns Its groups.
   */
  function groupsOf(side: string): number[] {
    if (!side) return [];
    return side.split(":").flatMap((group) => {
      if (!isIPv4(group)) return [Number.parseInt(group, 16)];
      const [first, second, third, fourth] = group.split(".").map(Number);
      return [first * 256 + second, third * 256 + fourth];
    });
  }
  const headGroups = groupsOf(head);
  const tailGroups = address.includes("::") ? groupsOf(tail) : [];
  const zeros = IPV6_GROUP_COUNT - headGroups.length - tailGroups.length;
  return [...headGroups, ...Array<number>(zeros).fill(0), ...tailGroups];
}

/**
 * Reads the IPv4 address inside a mapped IPv6 address.
 * @param groups The eight groups of the IPv6 address.
 * @returns The IPv4 address, or null when the address is not mapped.
 */
function mappedIpv4Of(groups: number[]): string | null {
  const isMapped =
    groups.slice(0, 5).every((group) => group === 0) && groups[5] === 0xffff;
  if (!isMapped) return null;
  return groups
    .slice(6)
    .flatMap((group) => [group >> 8, group & 0xff])
    .join(".");
}

/**
 * Turns an address into the key that counts its attempts.
 * @param address A valid IP address.
 * @returns The IPv4 address, or the /64 prefix of the IPv6 address.
 */
export function rateLimitKeyOf(address: string): string {
  const withoutZone = address.split("%")[0];
  if (isIPv4(withoutZone)) return withoutZone;

  const groups = ipv6Groups(withoutZone);
  const mapped = mappedIpv4Of(groups);
  if (mapped) return mapped;

  const prefix = groups
    .slice(0, IPV6_PREFIX_GROUPS)
    .map((group) => group.toString(16));
  return `${prefix.join(":")}::/64`;
}

/**
 * Gives the key that counts a visitor's attempts, from the Fly-Client-IP
 * header.
 * @param headers The request headers.
 * @param onFly Whether the site runs on Fly.
 * @returns The key. Outside Fly, every request shares the key "local". On Fly,
 * a missing address is logged and shares the key "unknown".
 */
export function clientKey(
  headers: Headers,
  onFly: boolean = Boolean(process.env.FLY_APP_NAME),
): string {
  const address = headers.get("fly-client-ip")?.trim() ?? "";
  const withoutZone = address.split("%")[0];
  if (isIPv4(withoutZone) || isIPv6(withoutZone)) {
    return rateLimitKeyOf(address);
  }
  if (!onFly) return "local";
  logger.warn("client_address_missing", {
    requestId: safeRequestId(headers.get(REQUEST_ID_HEADER)),
  });
  return "unknown";
}
