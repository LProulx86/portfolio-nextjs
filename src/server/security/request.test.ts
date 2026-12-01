import { afterEach, describe, expect, it, vi } from "vitest";
import {
  clientKey,
  rateLimitKeyOf,
  requestIdFrom,
  safeRequestId,
} from "./request";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

afterEach(() => {
  vi.restoreAllMocks();
});

describe("requestIdFrom", () => {
  it("keeps the ID Fly gives", () => {
    const headers = new Headers({ "fly-request-id": "01JABC-iad" });
    expect(requestIdFrom(headers)).toBe("01JABC-iad");
  });

  it("makes a new ID outside Fly, ignoring the one the visitor sends", () => {
    const headers = new Headers({ "x-request-id": "chosen-by-visitor" });
    expect(requestIdFrom(headers)).toMatch(UUID);
  });

  it("refuses an ID that could break a log line", () => {
    const headers = new Headers({ "fly-request-id": 'a"} {"level":"info' });
    expect(requestIdFrom(headers)).toMatch(UUID);
  });
});

describe("safeRequestId", () => {
  it("keeps a safe ID and refuses anything else", () => {
    expect(safeRequestId("req-42")).toBe("req-42");
    expect(safeRequestId("x".repeat(129))).toBeUndefined();
    expect(safeRequestId("a b")).toBeUndefined();
    expect(safeRequestId(["req-1", "req-2"])).toBeUndefined();
    expect(safeRequestId(undefined)).toBeUndefined();
  });
});

describe("rateLimitKeyOf", () => {
  it("keeps an IPv4 address", () => {
    expect(rateLimitKeyOf("203.0.113.7")).toBe("203.0.113.7");
  });

  it("counts every address of one IPv6 /64 together", () => {
    expect(rateLimitKeyOf("2001:db8:1:2:aaaa::1")).toBe("2001:db8:1:2::/64");
    expect(rateLimitKeyOf("2001:DB8:1:2:ffff:ffff:ffff:ffff")).toBe(
      "2001:db8:1:2::/64",
    );
    expect(rateLimitKeyOf("2001:db8::1")).toBe("2001:db8:0:0::/64");
    expect(rateLimitKeyOf("fe80::1%eth0")).toBe("fe80:0:0:0::/64");
  });

  it("reads the IPv4 address inside a mapped IPv6 address", () => {
    for (const address of [
      "::ffff:203.0.113.7",
      "::FFFF:203.0.113.7",
      "0:0:0:0:0:ffff:203.0.113.7",
      "::ffff:cb00:7107",
    ]) {
      expect(rateLimitKeyOf(address), address).toBe("203.0.113.7");
    }
  });

  it("does not take another IPv6 address for a mapped one", () => {
    expect(rateLimitKeyOf("::1")).toBe("0:0:0:0::/64");
    expect(rateLimitKeyOf("2001:db8::ffff:cb00:7107")).toBe(
      "2001:db8:0:0::/64",
    );
  });
});

describe("clientKey", () => {
  it("reads the address Fly gives", () => {
    const headers = new Headers({ "fly-client-ip": "2001:db8::1" });
    expect(clientKey(headers, true)).toBe("2001:db8:0:0::/64");
  });

  it("ignores X-Forwarded-For and anything that is not an address", () => {
    expect(
      clientKey(new Headers({ "x-forwarded-for": "1.2.3.4" }), false),
    ).toBe("local");
    expect(clientKey(new Headers({ "fly-client-ip": "<script>" }), false)).toBe(
      "local",
    );
  });

  it("logs a missing address on Fly", () => {
    const consoleWarn = vi.spyOn(console, "warn").mockImplementation(() => {});

    expect(clientKey(new Headers({ "x-request-id": "req-1" }), true)).toBe(
      "unknown",
    );
    expect(JSON.parse(consoleWarn.mock.calls[0][0] as string)).toMatchObject({
      event: "client_address_missing",
      requestId: "req-1",
    });
  });
});
