import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mayRefresh, refreshAuthorization } from "./authorization";
import { refreshSite } from "./refresh-site";
import { warmUp } from "./warm-up";

const SECRET = "refresh-secret";

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
  vi.stubEnv("BASIC_AUTH_PASSWORD", "");
  fetchMock.mockImplementation(async () => new Response("ok"));
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  fetchMock.mockReset();
});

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
    await refreshSite(["profile"], SECRET);

    const [[url, options], ...visits] = fetchMock.mock.calls;
    expect(url).toBe("http://127.0.0.1:4000/api/refresh");
    expect(options).toMatchObject({
      method: "POST",
      headers: { authorization: `Bearer ${SECRET}` },
      body: '{"tags":["profile"]}',
    });
    const pages = visits.map(([page]) => page);
    expect(pages).toContain("http://127.0.0.1:4000/en");
    expect(pages).toContain("http://127.0.0.1:4000/fr/about");
  });

  it("passes the site password to the pages", async () => {
    vi.stubEnv("BASIC_AUTH_USERNAME", "preview");
    vi.stubEnv("BASIC_AUTH_PASSWORD", "open");
    await refreshSite(["profile"], SECRET);

    const token = Buffer.from("preview:open").toString("base64");
    expect(fetchMock.mock.calls[1][1]?.headers).toEqual({
      authorization: `Basic ${token}`,
    });
  });

  it("stops when the refresh is refused", async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 401 }));
    await expect(refreshSite(["profile"], SECRET)).rejects.toThrow("401");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("fails when a page fails", async () => {
    fetchMock
      .mockResolvedValueOnce(new Response("ok"))
      .mockResolvedValueOnce(new Response(null, { status: 500 }));
    await expect(refreshSite(["profile"], SECRET)).rejects.toThrow("/en");
  });
});

describe("warmUp", () => {
  it("tries again until the server answers", async () => {
    vi.spyOn(console, "log").mockImplementation(() => {});
    const refresh = vi
      .fn<typeof refreshSite>()
      .mockRejectedValueOnce(new Error("not started"))
      .mockResolvedValue(undefined);

    await warmUp(SECRET, refresh, 0);

    expect(refresh).toHaveBeenCalledTimes(2);
    expect(refresh).toHaveBeenLastCalledWith(["content"], SECRET);
  });

  it("logs the error when the server never answers", async () => {
    const consoleError = vi
      .spyOn(console, "error")
      .mockImplementation(() => {});
    await warmUp(SECRET, async () => Promise.reject(new Error("down")), 0);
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
