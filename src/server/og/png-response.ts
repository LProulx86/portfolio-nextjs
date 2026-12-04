import "server-only";
import type { ImageResponse } from "next/og";

const ONE_DAY_IN_SECONDS = 24 * 60 * 60;

const drawn = new Map<string, Promise<ArrayBuffer>>();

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
  if (!drawn.has(key)) {
    drawn.set(
      key,
      draw().then((image) => image.arrayBuffer()),
    );
  }
  const png = await drawn.get(key)!;
  return new Response(png, {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": `public, max-age=${ONE_DAY_IN_SECONDS}`,
    },
  });
}
