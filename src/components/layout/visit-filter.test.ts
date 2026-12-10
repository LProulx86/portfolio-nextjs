import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { IGNORE_KEY, isIgnored, shouldCount } from "./visit-filter";

/**
 * Builds a localStorage kept in memory.
 * @returns The storage.
 */
function memoryStorage() {
  const items = new Map<string, string>();
  return {
    getItem: items.get.bind(items),
    setItem: items.set.bind(items),
    removeItem: items.delete.bind(items),
  };
}

/**
 * Opens an address in the test browser.
 * @param search The query string, with its ?.
 */
function visit(search: string): void {
  vi.stubGlobal("location", { search });
}

beforeEach(() => {
  vi.stubGlobal("localStorage", memoryStorage());
  vi.stubGlobal("navigator", { webdriver: false });
  visit("");
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("isIgnored", () => {
  it("counts a browser by default", () => {
    expect(isIgnored()).toBe(false);
  });

  it("stops the counting with ?ignore-visits, on later pages too", () => {
    visit("?ignore-visits");
    expect(isIgnored()).toBe(true);
    visit("");
    expect(isIgnored()).toBe(true);
    expect(localStorage.getItem(IGNORE_KEY)).toBe("1");
  });

  it("restarts the counting with ?count-visits", () => {
    visit("?ignore-visits");
    isIgnored();
    visit("?count-visits");
    expect(isIgnored()).toBe(false);
    visit("");
    expect(isIgnored()).toBe(false);
  });

  it("counts the browser when localStorage is blocked", () => {
    vi.stubGlobal("localStorage", undefined);
    expect(isIgnored()).toBe(false);
  });
});

describe("shouldCount", () => {
  it("counts a person's browser", () => {
    expect(shouldCount()).toBe(true);
  });

  it("skips a browser driven by a program", () => {
    vi.stubGlobal("navigator", { webdriver: true });
    expect(shouldCount()).toBe(false);
  });

  it("skips a browser the owner stopped", () => {
    visit("?ignore-visits");
    expect(shouldCount()).toBe(false);
  });
});
