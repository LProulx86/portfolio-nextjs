import { describe, expect, it } from "vitest";
import { clientAddress, requestIdFrom } from "./request";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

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

describe("clientAddress", () => {
  it("reads the address Fly gives", () => {
    expect(clientAddress(new Headers({ "fly-client-ip": "2001:db8::1" }))).toBe(
      "2001:db8::1",
    );
  });

  it("ignores X-Forwarded-For and anything that is not an address", () => {
    expect(clientAddress(new Headers({ "x-forwarded-for": "1.2.3.4" }))).toBe(
      "unknown",
    );
    expect(clientAddress(new Headers({ "fly-client-ip": "<script>" }))).toBe(
      "unknown",
    );
  });
});
