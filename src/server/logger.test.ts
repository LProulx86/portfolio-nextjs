import { describe, expect, it } from "vitest";
import { createLogger, type LogLevel } from "./logger";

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

describe("createLogger", () => {
  it("writes one JSON line per event", () => {
    const { logger, entries } = createTestLogger();

    logger.warn("sign_in_refused", { requestId: "req-1" });

    expect(entries).toEqual([
      {
        level: "warn",
        entry: {
          time: "2026-11-19T12:00:00.000Z",
          level: "warn",
          event: "sign_in_refused",
          requestId: "req-1",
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
      stack: expect.stringContaining("database is locked"),
    });
  });
});
