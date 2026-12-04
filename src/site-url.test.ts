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
});
