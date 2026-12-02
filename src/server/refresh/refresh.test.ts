import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mayRefresh, refreshAuthorization } from "./authorization";
import { refreshSite } from "./refresh-site";
import { warmUp } from "./warm-up";

const SECRET = "refresh-secret";

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
  vi.stubEnv("BASIC_AUTH_PASSWORD", "");
  vi.stubEnv("PORT", "");
  fetchMock.mockImplementation(async () => new Response("ok"));
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  fetchMock.mockReset();
});

/**
 * Builds the response of a page.
 * @param cache The state of the cache.
 * @param seconds How long the cache keeps the page.
 * @returns The response.
 */
function pageWith(cache: string, seconds = 2592000): Response {
  return new Response("page", {
    headers: {
      "x-nextjs-cache": cache,
      "cache-control": `s-maxage=${seconds}, stale-while-revalidate=1`,
    },
  });
}

/**
 * Sets the next responses of a page. Every other request answers 200.
 * @param path The path of the page.
 * @param responses The responses, in order.
 */
function answerPage(path: string, responses: Response[]): void {
  const otherwise = fetchMock.getMockImplementation()!;
  fetchMock.mockImplementation(async (url, options) =>
    String(url).endsWith(`:3000${path}`)
      ? (responses.shift() ?? new Response("ok"))
      : otherwise(url, options),
  );
}

/**
 * Counts the requests of a page.
 * @param path The path of the page.
 * @returns How many there were.
 */
function visitsOf(path: string): number {
  return fetchMock.mock.calls.filter(([url]) =>
    String(url).endsWith(`:3000${path}`),
  ).length;
}

describe("mayRefresh", () => {
  it("accepts the secret only", () => {
    expect(mayRefresh(refreshAuthorization(SECRET), SECRET)).toBe(true);
    expect(mayRefresh("Bearer wrong", SECRET)).toBe(false);
    expect(mayRefresh(SECRET, SECRET)).toBe(false);
    expect(mayRefresh(null, SECRET)).toBe(false);
  });

  it.each([undefined, ""])(
    "refuses everything when the secret is %j",
    (none) => {
      vi.stubEnv("REFRESH_SECRET", "");
      expect(mayRefresh("Bearer ", none)).toBe(false);
      expect(mayRefresh("Bearer undefined", none)).toBe(false);
    },
  );
});

describe("refreshSite", () => {
  it("sends the tags, then requests the pages in both languages", async () => {
    vi.stubEnv("PORT", "4000");
    await refreshSite(["cv"], SECRET, ["flow"]);

    const [[url, options], ...visits] = fetchMock.mock.calls;
    expect(url).toBe("http://127.0.0.1:4000/api/refresh");
    expect(options).toMatchObject({
      method: "POST",
      headers: { authorization: `Bearer ${SECRET}` },
      body: '{"tags":["cv"]}',
    });
    const pages = visits.map(([page]) => page);
    expect(pages).toContain("http://127.0.0.1:4000/en");
    expect(pages).toContain("http://127.0.0.1:4000/fr/about");
    expect(pages).toContain("http://127.0.0.1:4000/fr/work/flow");
  });

  it("passes the site password to the pages", async () => {
    vi.stubEnv("BASIC_AUTH_USERNAME", "preview");
    vi.stubEnv("BASIC_AUTH_PASSWORD", "open");
    await refreshSite(["cv"], SECRET, []);

    const token = Buffer.from("preview:open").toString("base64");
    expect(fetchMock.mock.calls[1][1]?.headers).toEqual({
      authorization: `Basic ${token}`,
    });
  });

  it("stops when the refresh is refused", async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 401 }));
    await expect(refreshSite(["cv"], SECRET, [])).rejects.toThrow("401");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("waits for the new version of a page", async () => {
    answerPage("/en", [pageWith("STALE"), pageWith("STALE"), pageWith("HIT")]);
    await refreshSite(["cv"], SECRET, [], 0);
    expect(visitsOf("/en")).toBe(3);
  });

  it("accepts a page that no longer exists", async () => {
    answerPage("/en/work/flow", [
      pageWith("STALE"),
      new Response(null, { status: 404 }),
    ]);
    await refreshSite(["case-study:flow"], SECRET, ["flow"], 0);
    expect(visitsOf("/en/work/flow")).toBe(2);
  });

  it("refuses a main page that answers 404", async () => {
    answerPage("/fr/work", [new Response(null, { status: 404 })]);
    await expect(refreshSite(["cv"], SECRET, [], 0)).rejects.toThrow(
      "No new version of /fr/work.",
    );
  });

  it("names every page without a new version", async () => {
    answerPage("/en", [pageWith("STALE"), pageWith("HIT", 30)]);
    answerPage("/fr/about", [new Response(null, { status: 500 })]);
    await expect(refreshSite(["cv"], SECRET, [], 0)).rejects.toThrow(
      "No new version of /en, /fr/about.",
    );
  });

  it("gives up on a page that stays out of date", async () => {
    answerPage(
      "/en",
      Array.from({ length: 100 }, () => pageWith("STALE")),
    );
    await expect(refreshSite(["cv"], SECRET, [], 0)).rejects.toThrow("/en");
  });
});

describe("warmUp", () => {
  it("tries again until the server answers", async () => {
    vi.spyOn(console, "log").mockImplementation(() => {});
    const refresh = vi
      .fn<typeof refreshSite>()
      .mockRejectedValueOnce(new Error("not started"))
      .mockResolvedValue(undefined);

    await warmUp(SECRET, refresh, 0, async () => ["flow"]);

    expect(refresh).toHaveBeenCalledTimes(2);
    expect(refresh).toHaveBeenLastCalledWith(["content"], SECRET, ["flow"]);
  });

  it("logs the error when the server never answers", async () => {
    const consoleError = vi
      .spyOn(console, "error")
      .mockImplementation(() => {});
    await warmUp(
      SECRET,
      async () => Promise.reject(new Error("down")),
      0,
      async () => [],
    );
    expect(consoleError.mock.calls[0][0]).toContain("warm_up_failed");
  });

  it("logs a missing secret and does nothing", async () => {
    vi.stubEnv("REFRESH_SECRET", "");
    const consoleError = vi
      .spyOn(console, "error")
      .mockImplementation(() => {});
    await warmUp();
    expect(consoleError.mock.calls[0][0]).toContain("warm_up_skipped");
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
