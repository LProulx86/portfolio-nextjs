import "server-only";
import type { ImageResponse } from "next/og";

const ONE_DAY_IN_SECONDS = 24 * 60 * 60;

const drawn = new Map<string, Promise<ArrayBuffer>>();

/**
 * Draws an image once and keeps it in memory. A failed drawing is forgotten,
 * so the next request draws again.
 * @param key The name of the image, unique among the generated images.
 * @param draw Draws the image.
 * @returns The bytes of the PNG.
 */
function drawOnce(
  key: string,
  draw: () => Promise<ImageResponse>,
): Promise<ArrayBuffer> {
  const existing = drawn.get(key);
  if (existing) return existing;
  const png = draw()
    .then((image) => image.arrayBuffer())
    .catch((error: unknown) => {
      drawn.delete(key);
      throw error;
    });
  drawn.set(key, png);
  return png;
}

/**
 * Serves a generated PNG, drawn once per server and kept in memory.
 * @param key The name of the image, unique among the generated images.
 * @param draw Draws the image.
 * @returns The PNG, cached for a day by the browser.
 */
export async function pngResponse(
  key: string,
  draw: () => Promise<ImageResponse>,
): Promise<Response> {
  return new Response(await drawOnce(key, draw), {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": `public, max-age=${ONE_DAY_IN_SECONDS}`,
    },
  });
}
