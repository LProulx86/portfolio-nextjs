import { revalidateTag } from "next/cache";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "./route";

vi.mock("next/cache", () => ({ revalidateTag: vi.fn() }));

const SECRET = "refresh-secret";

/**
 * Sends a refresh.
 * @param body The body.
 * @param secret The secret to send.
 * @returns The response.
 */
function send(body: string, secret = SECRET): Promise<Response> {
  return POST(
    new Request("https://site.test/api/refresh", {
      method: "POST",
      headers: { authorization: `Bearer ${secret}` },
      body,
    }),
  );
}

beforeEach(() => {
  vi.stubEnv("REFRESH_SECRET", SECRET);
  vi.spyOn(console, "log").mockImplementation(() => {});
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  vi.mocked(revalidateTag).mockReset();
});

describe("POST /api/refresh", () => {
  it("refreshes each tag, keeping the previous version meanwhile", async () => {
    const response = await send('{"tags":["profile","case-study:brio"]}');
    expect(response.status).toBe(200);
    expect(vi.mocked(revalidateTag).mock.calls).toEqual([
      ["profile", "max"],
      ["case-study:brio", "max"],
    ]);
  });

  it("refuses a wrong secret, and every secret when none is set", async () => {
    expect((await send('{"tags":["profile"]}', "wrong")).status).toBe(401);
    vi.stubEnv("REFRESH_SECRET", "");
    expect((await send('{"tags":["profile"]}', "")).status).toBe(401);
    expect(revalidateTag).not.toHaveBeenCalled();
  });

  it.each([
    "",
    "not json",
    "{}",
    '{"tags":[]}',
    '{"tags":[""]}',
    '{"tags":[1]}',
    '{"tags":["profile"],"other":1}',
    JSON.stringify({ tags: ["a".repeat(257)] }),
    JSON.stringify({ tags: Array(501).fill("profile") }),
  ])("refuses a wrong body", async (body) => {
    expect((await send(body)).status).toBe(400);
    expect(revalidateTag).not.toHaveBeenCalled();
  });
});
