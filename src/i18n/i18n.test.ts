import { describe, expect, it } from "vitest";
import {
  formatListNumber,
  formatMonth,
  formatMonthOf,
  formatNumber,
} from "./format";
import { isLocale, pathInLocale } from "./locales";
import { preferredLocale } from "./preferred-locale";

describe("isLocale", () => {
  it("accepts the languages of the site only", () => {
    expect(isLocale("en")).toBe(true);
    expect(isLocale("fr")).toBe(true);
    expect(isLocale("de")).toBe(false);
    expect(isLocale(undefined)).toBe(false);
  });
});

describe("pathInLocale", () => {
  it("keeps the rest of the path", () => {
    expect(pathInLocale("/en", "fr")).toBe("/fr");
    expect(pathInLocale("/fr/work/brio", "en")).toBe("/en/work/brio");
  });
});

describe("preferredLocale", () => {
  it.each([
    ["fr-CA,fr;q=0.9,en;q=0.8", "fr"],
    ["en-US,en;q=0.9,fr;q=0.8", "en"],
    ["en;q=0.5, fr;q=0.8", "fr"],
    ["de-DE,de;q=0.9,fr;q=0.4", "fr"],
    ["fr;q=0, en;q=0.1", "en"],
    ["de,es", "en"],
    ["*", "en"],
    ["", "en"],
    [null, "en"],
  ])("reads %j as %s", (header, expected) => {
    expect(preferredLocale(header)).toBe(expected);
  });
});

describe("formatMonth", () => {
  it("writes the month in each language", () => {
    expect(formatMonth("2023-01", "en")).toBe("January 2023");
    expect(formatMonth("2023-01", "fr")).toBe("janvier 2023");
  });
});

describe("formatMonthOf", () => {
  it("writes the month at the time of Québec", () => {
    const lateNovemberInQuebec = new Date("2026-12-01T02:00:00Z");
    expect(formatMonthOf(lateNovemberInQuebec, "en")).toBe("November 2026");
    expect(formatMonthOf(lateNovemberInQuebec, "fr")).toBe("novembre 2026");
  });
});

describe("formatNumber", () => {
  it("writes the number in each language", () => {
    expect(formatNumber(1234.5, "en")).toBe("1,234.5");
    expect(formatNumber(1234.5, "fr").replace(/\s/, " ")).toBe("1 234,5");
  });
});

describe("formatListNumber", () => {
  it("writes the position on two digits, from 1", () => {
    expect(formatListNumber(0)).toBe("01");
    expect(formatListNumber(11)).toBe("12");
  });
});
