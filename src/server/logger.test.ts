import { describe, expect, it } from "vitest";
import {
  createLogger,
  isSensitiveKey,
  REDACTED,
  redact,
  type LogLevel,
} from "./logger";

/**
 * Creates a logger that keeps its lines, at a fixed time.
 * @returns The logger and the entries it wrote.
 */
function createTestLogger() {
  const entries: { level: LogLevel; entry: Record<string, unknown> }[] = [];
  const logger = createLogger(
    (level, line) => entries.push({ level, entry: JSON.parse(line) }),
    () => new Date("2026-11-19T12:00:00Z"),
  );
  return { logger, entries };
}

describe("isSensitiveKey", () => {
  it("finds secrets and texts a visitor wrote", () => {
    for (const key of [
      "password",
      "BASIC_AUTH_PASSWORD",
      "Authorization",
      "set-cookie",
      "sessionToken",
      "apiKey",
      "message",
      "email",
      "body",
      "contactMessage",
      "senderEmail",
      "requestBody",
      "message_text",
      "x-api-key",
      "APIKey",
      "cookies",
      "refreshTokens",
      "secrets",
      "emails",
      "bodies",
      "name",
      "senderName",
      "first_name",
    ]) {
      expect(isSensitiveKey(key), key).toBe(true);
    }
  });

  it("keeps the fields that help to debug", () => {
    for (const key of [
      "requestId",
      "path",
      "method",
      "status",
      "slug",
      "context",
      "routeType",
      "fileName",
      "hostname",
      "address",
    ]) {
      expect(isSensitiveKey(key), key).toBe(false);
    }
  });
});

describe("redact", () => {
  it("replaces sensitive fields at any depth", () => {
    expect(
      redact({
        user: "preview",
        headers: { authorization: "Basic abc", accept: "text/html" },
        form: [{ message: "Private words" }],
      }),
    ).toEqual({
      user: "preview",
      headers: { authorization: REDACTED, accept: "text/html" },
      form: [{ message: REDACTED }],
    });
  });

  it("cuts long texts and stops on circular values", () => {
    const circular: Record<string, unknown> = {};
    circular.self = circular;

    expect((redact("x".repeat(5000)) as string).length).toBe(1000);
    expect(JSON.stringify(redact(circular))).toContain("[too deep]");
  });
});

describe("redact, on values that are not plain objects", () => {
  it("writes dates, addresses and binary data in a readable form", () => {
    expect(
      redact({
        at: new Date("2026-11-19T12:00:00Z"),
        url: new URL("https://example.com/contact?email=ada@example.com"),
        file: new Uint8Array(2048),
      }),
    ).toEqual({
      at: "2026-11-19T12:00:00.000Z",
      url: "https://example.com/contact",
      file: "[2048 bytes]",
    });
  });

  it("hides sensitive headers and map entries", () => {
    expect(
      redact({
        headers: new Headers({ cookie: "session=1", accept: "text/html" }),
        values: new Map([["password", "x"]]),
      }),
    ).toEqual({
      headers: { accept: "text/html", cookie: REDACTED },
      values: { password: REDACTED },
    });
  });

  it("keeps the first items of a long list or object", () => {
    const list = redact(Array.from({ length: 60 }, (_unused, index) => index));
    expect(list).toHaveLength(51);
    expect((list as unknown[])[50]).toBe("[10 more]");

    const wide = Object.fromEntries(
      Array.from({ length: 60 }, (_unused, index) => [`field${index}`, index]),
    );
    expect(redact(wide)).toMatchObject({ "[more fields]": 10 });
  });
});

describe("createLogger", () => {
  it("keeps its own time, level and event over the fields", () => {
    const { logger, entries } = createTestLogger();

    logger.error("import_failed", { level: "info", event: "other", time: 0 });

    expect(entries[0].entry).toEqual({
      time: "2026-11-19T12:00:00.000Z",
      level: "error",
      event: "import_failed",
    });
  });

  it("writes one JSON line per event, without secrets", () => {
    const { logger, entries } = createTestLogger();

    logger.warn("sign_in_refused", {
      requestId: "req-1",
      password: "hunter2",
    });

    expect(entries).toEqual([
      {
        level: "warn",
        entry: {
          time: "2026-11-19T12:00:00.000Z",
          level: "warn",
          event: "sign_in_refused",
          requestId: "req-1",
          password: REDACTED,
        },
      },
    ]);
  });

  it("keeps the frames of a stack, without the message", () => {
    const { logger, entries } = createTestLogger();
    const error = new Error(`first line\n${"x".repeat(5000)}`);

    logger.error("request_failed", { error });

    const { message, name, stack } = entries[0].entry.error as {
      message: string;
      name: string;
      stack: string[];
    };
    expect(name).toBe("Error");
    expect(message).toHaveLength(1000);
    expect(stack.length).toBeGreaterThan(0);
    expect(stack.every((line) => line.startsWith("at "))).toBe(true);
  });

  it("leaves out a message that imitates a stack frame", () => {
    const { logger, entries } = createTestLogger();
    const imitation = "    at private words (file.ts:1:1)";

    logger.error("request_failed", {
      error: new Error(`failed\n${imitation}`),
    });

    const { stack } = entries[0].entry.error as { stack: string[] };
    expect(stack.join("\n")).not.toContain("private words");
  });

  it("describes an error with its digest", () => {
    const { logger, entries } = createTestLogger();
    const error = Object.assign(new Error("database is locked"), {
      digest: "123",
    });

    logger.error("request_failed", { error });

    expect(entries[0].entry.error).toMatchObject({
      name: "Error",
      message: "database is locked",
      digest: "123",
    });
  });
});
