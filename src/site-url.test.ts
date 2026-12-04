import { afterEach, describe, expect, it, vi } from "vitest";
import { requireSiteUrl, siteUrl } from "./site-url";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("siteUrl", () => {
  it("reads SITE_URL", () => {
    vi.stubEnv("SITE_URL", "https://site.test");
    expect(siteUrl().origin).toBe("https://site.test");
  });

  it("falls back to localhost", () => {
    vi.stubEnv("SITE_URL", "");
    expect(siteUrl().origin).toBe("http://localhost:3000");
  });
});

describe("requireSiteUrl", () => {
  it("throws when SITE_URL is missing", () => {
    vi.stubEnv("SITE_URL", "");
    expect(requireSiteUrl).toThrow("SITE_URL");
  });

  it("throws when SITE_URL has no scheme", () => {
    vi.stubEnv("SITE_URL", "lproulx.dev");
    expect(requireSiteUrl).toThrow("not a valid address");
  });

  it("throws when SITE_URL has a path", () => {
    vi.stubEnv("SITE_URL", "https://site.test/portfolio");
    expect(requireSiteUrl).toThrow("no path");
  });

  it("accepts an origin, with or without its final slash", () => {
    vi.stubEnv("SITE_URL", "https://site.test/");
    expect(requireSiteUrl).not.toThrow();
    vi.stubEnv("SITE_URL", "https://site.test");
    expect(requireSiteUrl).not.toThrow();
  });
});
