import { describe, expect, it } from "vitest";
import { isDayCount, parseStatsOptions } from "./cli";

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
