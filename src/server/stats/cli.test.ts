import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { isDayCount, parseStatsOptions, runStatsCli } from "./cli";

describe("parseStatsOptions", () => {
  it("reads 30 days and the report by default", () => {
    expect(parseStatsOptions([])).toEqual({ days: 30, csv: false });
  });

  it("reads the days and the CSV option", () => {
    expect(parseStatsOptions(["--days", "7", "--csv"])).toEqual({
      days: 7,
      csv: true,
    });
  });

  it.each([["--days"], ["--days", "abc"], ["--days", "91"], ["--nope"]])(
    "refuses %j",
    (...args) => {
      expect(parseStatsOptions(args)).toBeNull();
    },
  );
});

describe("isDayCount", () => {
  it("accepts 1 to 90 days", () => {
    expect(isDayCount("1")).toBe(true);
    expect(isDayCount("90")).toBe(true);
    expect(isDayCount("0")).toBe(false);
    expect(isDayCount("7.5")).toBe(false);
  });
});

describe("runStatsCli", () => {
  let folder: string;

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
    rmSync(folder, { recursive: true, force: true });
  });

  it("migrates a database that has no visit table yet, then prints the report", () => {
    folder = mkdtempSync(join(tmpdir(), "stats-"));
    vi.stubEnv("DATABASE_PATH", join(folder, "new.db"));
    vi.stubEnv("SITE_URL", "https://site.test");
    const write = vi
      .spyOn(process.stdout, "write")
      .mockImplementation(() => true);
    expect(runStatsCli(["--days", "7"])).toBe(0);
    expect(String(write.mock.calls[0][0])).toContain(
      "Visits of the last 7 days",
    );
  });
});
