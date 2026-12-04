import "server-only";
import { ImageResponse } from "next/og";
import { BRAND_COLOURS, brandFonts } from "./brand";

/**
 * Draws the LP monogram: white serif letters on the accent colour.
 * @param side The width and height of the square, in pixels.
 * @returns The PNG image.
 */
export async function monogram(side: number): Promise<ImageResponse> {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: BRAND_COLOURS.accent,
        color: BRAND_COLOURS.background,
        fontFamily: "Instrument Serif",
        fontSize: side * 0.62,
        lineHeight: 1,
        letterSpacing: "-0.02em",
        paddingBottom: side * 0.04,
      }}
    >
      LP
    </div>,
    { width: side, height: side, fonts: await brandFonts() },
  );
}
