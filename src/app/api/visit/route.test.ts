import { afterEach, describe, expect, it, vi } from "vitest";
import { markEngaged, recordVisit } from "@/server/stats/record";
import { POST } from "./route";

vi.mock("@/server/db/client", () => ({ db: {} }));
vi.mock("@/server/stats/record", () => ({
  markEngaged: vi.fn(),
  recordVisit: vi.fn(),
}));

const BROWSER = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/142.0";
const TAB_ID = "0123456789abcdef";

/**
 * Sends a message of the script of the site.
 * @param body The body.
 * @param userAgent The User-Agent header.
 * @param length The Content-Length header, the length of the body by default,
 * or null for none.
 * @returns The response.
 */
function send(
  body: string,
  userAgent = BROWSER,
  length: string | null = String(Buffer.byteLength(body)),
): Promise<Response> {
  const headers = new Headers({
    "user-agent": userAgent,
    "content-type": "text/plain",
  });
  if (length !== null) headers.set("content-length", length);
  return POST(
    new Request("https://site.test/api/visit", {
      method: "POST",
      headers,
      body,
    }),
  );
}

afterEach(() => {
  vi.mocked(recordVisit).mockReset();
  vi.mocked(markEngaged).mockReset();
});

describe("POST /api/visit", () => {
  it("counts a page with the tab, the referrer host and the time zone", async () => {
    const response = await send(
      JSON.stringify({
        path: "/en/work/brio",
        tabId: TAB_ID,
        referrer: "https://www.linkedin.com/feed/",
        timeZone: "Europe/Paris",
      }),
    );
    expect(response.status).toBe(204);
    expect(vi.mocked(recordVisit).mock.calls[0][1]).toEqual({
      kind: "page",
      path: "/en/work/brio",
      referrerHost: "www.linkedin.com",
      previewer: null,
      tabId: TAB_ID,
      timeZone: "Europe/Paris",
    });
  });

  it.each([
    ["broken JSON", "{"],
    ["a wrong tab", JSON.stringify({ path: "/en", tabId: "xyz" })],
    [
      "a path that is no page",
      JSON.stringify({ path: "/en/wp-admin", tabId: TAB_ID }),
    ],
    ["a share image", JSON.stringify({ path: "/en/share.png", tabId: TAB_ID })],
  ])("answers 204 and counts nothing for %s", async (_, body) => {
    expect((await send(body)).status).toBe(204);
    expect(recordVisit).not.toHaveBeenCalled();
  });

  it("marks a page as engaged, without counting a new visit", async () => {
    const body = JSON.stringify({
      path: "/en/about",
      tabId: TAB_ID,
      engaged: true,
    });
    expect((await send(body)).status).toBe(204);
    expect(markEngaged).toHaveBeenCalledWith(
      {},
      { tabId: TAB_ID, path: "/en/about" },
    );
    expect(recordVisit).not.toHaveBeenCalled();
  });

  it("counts nothing for a robot", async () => {
    await send(JSON.stringify({ path: "/en", tabId: TAB_ID }), "Googlebot/2.1");
    expect(recordVisit).not.toHaveBeenCalled();
  });

  it("refuses a body too long", async () => {
    const response = await send(
      JSON.stringify({
        path: "/en",
        tabId: TAB_ID,
        referrer: "x".repeat(2000),
      }),
    );
    expect(response.status).toBe(413);
    expect(recordVisit).not.toHaveBeenCalled();
  });

  it.each([
    ["no length", null],
    ["a length that is no number", "abc"],
    ["an empty body", "0"],
  ])("refuses a body with %s", async (_, length) => {
    const body = JSON.stringify({ path: "/en", tabId: TAB_ID });
    expect((await send(body, BROWSER, length)).status).toBe(413);
    expect(recordVisit).not.toHaveBeenCalled();
  });
});
