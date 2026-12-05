import { afterEach, describe, expect, it, vi } from "vitest";
import robots from "./robots";

vi.mock("next/server", () => ({ connection: vi.fn() }));

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("robots", () => {
  it("lets crawlers read the pages and gives the sitemap address", async () => {
    vi.stubEnv("SITE_URL", "https://site.test");
    expect(await robots()).toEqual({
      rules: { userAgent: "*", allow: "/", disallow: "/api/" },
      sitemap: "https://site.test/sitemap.xml",
    });
  });
});
