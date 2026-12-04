import type { ImageResponse } from "next/og";
import { describe, expect, it, vi } from "vitest";
import { pngResponse } from "./png-response";

vi.mock("server-only", () => ({}));

/**
 * Makes a fake drawing of a few bytes.
 * @returns A response that stands for an ImageResponse.
 */
async function drawing(): Promise<ImageResponse> {
  return new Response(new Uint8Array([1, 2, 3])) as ImageResponse;
}

describe("pngResponse", () => {
  it("draws an image once and serves it with its cache header", async () => {
    const draw = vi.fn(drawing);
    await pngResponse("once", draw);
    const response = await pngResponse("once", draw);
    expect(draw).toHaveBeenCalledTimes(1);
    expect(response.headers.get("cache-control")).toBe("public, max-age=86400");
    expect(new Uint8Array(await response.arrayBuffer())).toEqual(
      new Uint8Array([1, 2, 3]),
    );
  });

  it("draws again after a failed drawing", async () => {
    const draw = vi
      .fn<() => Promise<ImageResponse>>()
      .mockRejectedValueOnce(new Error("EMFILE"))
      .mockImplementation(drawing);
    await expect(pngResponse("retry", draw)).rejects.toThrow("EMFILE");
    expect((await pngResponse("retry", draw)).status).toBe(200);
    expect(draw).toHaveBeenCalledTimes(2);
  });
});
