import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

/** The colours of the site, in hex: next/og does not read oklch. */
export const BRAND_COLOURS = {
  background: "#ffffff",
  text: "#0f1115",
  muted: "#596170",
  accent: "#175ee8",
  tint: "#e2efff",
};

const FONTS_FOLDER = join(process.cwd(), "assets", "fonts");

/**
 * Reads the two fonts the generated images use.
 * @returns The fonts, in the shape ImageResponse takes.
 */
export async function brandFonts() {
  const [serif, mono] = await Promise.all([
    readFile(join(FONTS_FOLDER, "InstrumentSerif-Regular.ttf")),
    readFile(join(FONTS_FOLDER, "IBMPlexMono-Medium.ttf")),
  ]);
  return [
    { name: "Instrument Serif", data: serif, weight: 400 as const },
    { name: "IBM Plex Mono", data: mono, weight: 500 as const },
  ];
}
