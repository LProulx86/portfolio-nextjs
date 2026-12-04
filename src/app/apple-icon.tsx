import { monogram } from "@/server/og/monogram";
import { pngResponse } from "@/server/og/png-response";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/**
 * Draws the icon of the site on an iPhone home screen.
 * @returns The LP monogram.
 */
export default function AppleIcon() {
  return pngResponse("apple-icon", () => monogram(size.width));
}
