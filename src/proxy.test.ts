import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { proxy } from "./proxy";
import { countVisit } from "./server/stats/count";

vi.mock("./server/stats/count", () => ({ countVisit: vi.fn() }));

const PASSWORD = "correct horse";

/**
 * Sends a request through the proxy.
 * @param path The path.
 * @param headers The request headers.
 * @returns The response of the proxy.
 */
function send(path: string, headers: Record<string, string> = {}) {
  return proxy(
    new NextRequest(new URL(path, "https://site.test"), { headers }),
  );
}

beforeEach(() => {
  vi.stubEnv("BASIC_AUTH_PASSWORD", "");
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("proxy", () => {
  it.each([
    ["/", "/fr"],
    ["/?from=cv", "/fr?from=cv"],
    ["/about", "/fr/about"],
    ["/work/brio?from=cv", "/fr/work/brio?from=cv"],
    ["/de/work", "/fr/de/work"],
    ["//evil.test", "/fr//evil.test"],
  ])("adds the language of the browser to %s", (path, expected) => {
    const response = proxy(
      new NextRequest(`https://site.test${path}`, {
        headers: { "accept-language": "fr-CA,en;q=0.5" },
      }),
    );
    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe(
      `https://site.test${expected}`,
    );
    expect(response.headers.get("vary")).toBe("Accept-Language");
    expect(response.headers.get("x-request-id")).toBeTruthy();
  });

  it("adds English when the browser prefers no language of the site", () => {
    const response = send("/about", { "accept-language": "de" });
    expect(response.headers.get("location")).toBe("https://site.test/en/about");
  });

  it.each([
    "/en",
    "/fr/work/brio",
    "/api/health",
    "/media/0123/flow.svg",
    "/_next/static/a.js",
    "/robots.txt",
    "/sitemap.xml",
    "/llms.txt",
    "/icon",
    "/apple-icon",
  ])("passes %s on", (path) => {
    const response = send(path);
    expect(response.headers.get("x-middleware-next")).toBe("1");
    expect(response.headers.get("x-request-id")).toBeTruthy();
  });

  it("asks for the password before anything else", () => {
    vi.stubEnv("BASIC_AUTH_PASSWORD", PASSWORD);
    expect(send("/").status).toBe(401);
    expect(send("/xyz").status).toBe(401);
    expect(send("/api/health").status).toBe(200);
    expect(send("/api/refresh").status).toBe(200);
    expect(send("/media/abc/figure.webp").status).toBe(200);
    expect(send("/mediax").status).toBe(401);

    const token = Buffer.from(`preview:${PASSWORD}`).toString("base64");
    expect(send("/", { authorization: `Basic ${token}` }).status).toBe(307);
  });

  it("counts a request it passes on, and nothing it redirects or refuses", () => {
    vi.mocked(countVisit).mockClear();
    send("/about", { "accept-language": "en" });
    vi.stubEnv("BASIC_AUTH_PASSWORD", PASSWORD);
    send("/en");
    expect(countVisit).not.toHaveBeenCalled();

    vi.stubEnv("BASIC_AUTH_PASSWORD", "");
    send("/en/about");
    expect(countVisit).toHaveBeenCalledOnce();
  });
});
