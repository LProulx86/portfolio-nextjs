import { afterEach, describe, expect, it, vi } from "vitest";
import { recordVisit } from "@/server/stats/record";
import { POST } from "./route";

vi.mock("@/server/db/client", () => ({ db: {} }));
vi.mock("@/server/stats/record", () => ({ recordVisit: vi.fn() }));

const BROWSER = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/142.0";
const TAB_ID = "0123456789abcdef";

/**
 * Sends a message of the script of the site.
 * @param body The body.
 * @param userAgent The User-Agent header.
 * @returns The response.
 */
function send(body: string, userAgent = BROWSER): Promise<Response> {
  return POST(
    new Request("https://site.test/api/visit", {
      method: "POST",
      headers: { "user-agent": userAgent, "content-type": "text/plain" },
      body,
    }),
  );
}

afterEach(() => {
  vi.mocked(recordVisit).mockReset();
});

describe("POST /api/visit", () => {
  it("counts a page with the tab and the referrer host", async () => {
    const response = await send(
      JSON.stringify({
        path: "/en/work/brio",
        tabId: TAB_ID,
        referrer: "https://www.linkedin.com/feed/",
      }),
    );
    expect(response.status).toBe(204);
    expect(vi.mocked(recordVisit).mock.calls[0][1]).toEqual({
      kind: "page",
      path: "/en/work/brio",
      referrerHost: "www.linkedin.com",
      previewer: null,
      tabId: TAB_ID,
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
});
