import "server-only";
import { createTranslator } from "next-intl";
import { ImageResponse } from "next/og";
import type { Locale } from "@/i18n/locales";
import { SHARE_IMAGE_SIZE } from "@/i18n/page-metadata";
import * as english from "@/messages/en";
import * as french from "@/messages/fr";
import { PROFILE } from "@/profile";
import { BRAND_COLOURS, brandFonts } from "./brand";
import { pngResponse } from "./png-response";

const MESSAGES = { en: english, fr: french };

/** The longest title drawn at the large size, in characters. */
const LONG_TITLE = 48;

type ShareCard = {
  eyebrow: string;
  headline: string;
  headlineSize: number;
  byline: string;
  bylineSize: number;
};

/**
 * Gives the texts of a language, for a route that has no request language.
 * @param locale The language.
 * @returns The translator of every message.
 */
export function shareTranslator(locale: Locale) {
  return createTranslator({ locale, messages: MESSAGES[locale] });
}

/**
 * Draws a share image: a small line on top, then a headline and a byline at
 * the bottom, on the white of the site.
 * @param card The texts and their sizes.
 * @returns The PNG image.
 */
async function drawShareCard(card: ShareCard): Promise<ImageResponse> {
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
        {card.eyebrow}
      </div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div
          style={{
            fontFamily: "Instrument Serif",
            fontSize: card.headlineSize,
            lineHeight: 1.02,
            color: BRAND_COLOURS.text,
          }}
        >
          {card.headline}
        </div>
        <div
          style={{
            marginTop: 16,
            fontFamily: "Instrument Serif",
            fontSize: card.bylineSize,
            lineHeight: 1.1,
            color: BRAND_COLOURS.accent,
          }}
        >
          {card.byline}
        </div>
      </div>
    </div>,
    { ...SHARE_IMAGE_SIZE, fonts: await brandFonts() },
  );
}

/**
 * Serves the default share image: my name, what I do and where I am.
 * @param locale The language of the texts.
 * @returns The PNG.
 */
export function defaultShareImage(locale: Locale): Promise<Response> {
  const translate = shareTranslator(locale);
  return pngResponse(`share-${locale}`, () =>
    drawShareCard({
      eyebrow: translate("home.location", { location: PROFILE.location }),
      headline: PROFILE.name,
      headlineSize: 150,
      byline: translate("home.metaTitle"),
      bylineSize: 84,
    }),
  );
}

/** The message that names each page with a share image of its own. */
const SECTION_TITLES = {
  work: "navigation.work",
  about: "navigation.about",
  building: "building.title",
} as const;

/** The pages whose share image is their name. */
export type ShareSection = keyof typeof SECTION_TITLES;

/**
 * Serves the share image of one page: a small line, its title and my name.
 * @param page The texts of the page.
 * @param page.eyebrow The small line on top.
 * @param page.title The title of the page.
 * @returns The PNG.
 */
export function pageShareImage({
  eyebrow,
  title,
}: {
  eyebrow: string;
  title: string;
}): Promise<Response> {
  return pngResponse(JSON.stringify(["page", eyebrow, title]), () =>
    drawShareCard({
      eyebrow,
      headline: title,
      headlineSize: title.length > LONG_TITLE ? 84 : 108,
      byline: PROFILE.name,
      bylineSize: 56,
    }),
  );
}

/**
 * Serves the share image of a page with a name of its own: where I am, its
 * name and my name.
 * @param locale The language of the texts.
 * @param section The page.
 * @returns The PNG.
 */
export function sectionShareImage(
  locale: Locale,
  section: ShareSection,
): Promise<Response> {
  const translate = shareTranslator(locale);
  return pageShareImage({
    eyebrow: translate("home.location", { location: PROFILE.location }),
    title: translate(SECTION_TITLES[section]),
  });
}
