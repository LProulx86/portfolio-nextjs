import { monogram } from "@/server/og/monogram";
import { pngResponse } from "@/server/og/png-response";

export const size = { width: 48, height: 48 };
export const contentType = "image/png";

/**
 * Draws the favicon.
 * @returns The LP monogram.
 */
export default function Icon() {
  return pngResponse("icon", () => monogram(size.width));
}
