import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { onRequestError } from "./instrumentation";

const CONTEXT = {
  routerKind: "App Router",
  routePath: "/contact",
  routeType: "action",
  renderSource: "react-server-components",
  revalidateReason: undefined,
  renderType: "dynamic",
} as const;

beforeEach(() => {
  vi.stubEnv("NEXT_RUNTIME", "nodejs");
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("onRequestError", () => {
  it("logs the request ID and the error, without the query or the headers", async () => {
    const consoleError = vi
      .spyOn(console, "error")
      .mockImplementation(() => {});

    await onRequestError(
      new Error("SQLITE_BUSY: database is locked"),
      {
        path: "/contact?email=ada@example.com",
        method: "POST",
        headers: { "x-request-id": "req-42", cookie: "session=secret" },
      },
      CONTEXT,
    );

    const line = consoleError.mock.calls[0][0] as string;
    expect(JSON.parse(line)).toMatchObject({
      level: "error",
      event: "request_failed",
      requestId: "req-42",
      method: "POST",
      path: "/contact",
      routeType: "action",
      error: { message: "SQLITE_BUSY: database is locked" },
    });
    expect(line).not.toContain("ada@example.com");
    expect(line).not.toContain("secret");
  });

  it("drops a request ID that is not safe", async () => {
    const consoleError = vi
      .spyOn(console, "error")
      .mockImplementation(() => {});

    await onRequestError(
      new Error("failed"),
      { path: "/", method: "GET", headers: { "x-request-id": "a b" } },
      CONTEXT,
    );

    expect(
      JSON.parse(consoleError.mock.calls[0][0] as string),
    ).not.toHaveProperty("requestId");
  });

  it("ignores the visitor's x-request-id when the proxy itself failed", async () => {
    const consoleError = vi
      .spyOn(console, "error")
      .mockImplementation(() => {});

    await onRequestError(
      new Error("failed"),
      {
        path: "/",
        method: "GET",
        headers: { "x-request-id": "forged", "fly-request-id": "01FLY-yul" },
      },
      { ...CONTEXT, routeType: "proxy" },
    );

    expect(JSON.parse(consoleError.mock.calls[0][0] as string)).toMatchObject({
      requestId: "01FLY-yul",
    });
  });
});
