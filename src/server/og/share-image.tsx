import "server-only";
import { createTranslator } from "next-intl";
import { ImageResponse } from "next/og";
import type { Locale } from "@/i18n/locales";
import { SHARE_IMAGE_SIZE } from "@/i18n/page-metadata";
import * as english from "@/messages/en";
import * as french from "@/messages/fr";
import { PROFILE } from "@/profile";
import { BRAND_COLOURS, brandFonts } from "./brand";

const HOME_MESSAGES = { en: english.home, fr: french.home };

/**
 * Draws the image shown when a page of the site is shared: my name, what I do
 * and where I am.
 * @param locale The language of the texts.
 * @returns The PNG image.
 */
export async function shareImage(locale: Locale): Promise<ImageResponse> {
  const translate = createTranslator({
    locale,
    messages: { home: HOME_MESSAGES[locale] },
    namespace: "home",
  });
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "88px 96px",
        background: BRAND_COLOURS.background,
        borderBottom: `24px solid ${BRAND_COLOURS.tint}`,
      }}
    >
      <div
        style={{
          fontFamily: "IBM Plex Mono",
          fontSize: 30,
          letterSpacing: "0.08em",
          textTransform: "uppercase",
          color: BRAND_COLOURS.muted,
        }}
      >
        {translate("location", { location: PROFILE.location })}
      </div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div
          style={{
            fontFamily: "Instrument Serif",
            fontSize: 150,
            lineHeight: 1,
            color: BRAND_COLOURS.text,
          }}
        >
          {PROFILE.name}
        </div>
        <div
          style={{
            fontFamily: "Instrument Serif",
            fontSize: 84,
            lineHeight: 1.1,
            color: BRAND_COLOURS.accent,
          }}
        >
          {translate("metaTitle")}
        </div>
      </div>
    </div>,
    { ...SHARE_IMAGE_SIZE, fonts: await brandFonts() },
  );
}
