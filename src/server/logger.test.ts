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
    ]) {
      expect(isSensitiveKey(key), key).toBe(true);
    }
  });

  it("keeps the fields that help to debug", () => {
    for (const key of ["requestId", "path", "method", "status", "slug"]) {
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

describe("createLogger", () => {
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
