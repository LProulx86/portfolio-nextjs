import type { Metadata } from "next";
import { PROFILE } from "@/profile";
import { LOCALES, type Locale } from "./locales";

/** The Open Graph locale of each language. */
const OPEN_GRAPH_LOCALES: Record<Locale, string> = {
  en: "en_CA",
  fr: "fr_CA",
};

/** The size of the share image, in pixels. */
export const SHARE_IMAGE_SIZE = { width: 1200, height: 630 };

type PageDetails = {
  locale: Locale;
  path: string;
  title: string;
  description: string;
  ownShareImage?: boolean;
};

/**
 * Gives the addresses of a page in every language, plus x-default, which is
 * the path without a language.
 * @param path The path without its language, such as "/work" or "".
 * @returns The relative address for each hreflang.
 */
export function languageAlternates(path: string): Record<string, string> {
  return {
    ...Object.fromEntries(
      LOCALES.map((locale) => [locale, `/${locale}${path}`]),
    ),
    "x-default": path || "/",
  };
}

/**
 * Builds the metadata of a page: its title, its description, its canonical
 * address, its other languages, and its Open Graph and Twitter tags.
 * @param page The page.
 * @param page.locale The language of the page.
 * @param page.path The path without its language, such as "/work" or "".
 * @param page.title The title.
 * @param page.description The description.
 * @param page.ownShareImage Whether the page has a share image of its own,
 * rather than the default one of its language.
 * @returns The metadata, with the share image of the page.
 */
export function pageMetadata({
  locale,
  path,
  title,
  description,
  ownShareImage = false,
}: PageDetails): Metadata {
  const url = `/${locale}${path}`;
  const image = {
    url: ownShareImage ? `${url}/share.png` : `/${locale}/share.png`,
    ...SHARE_IMAGE_SIZE,
    alt: ownShareImage ? title : PROFILE.name,
  };
  return {
    title,
    description,
    alternates: { canonical: url, languages: languageAlternates(path) },
    openGraph: {
      type: "website",
      siteName: PROFILE.name,
      url,
      title,
      description,
      locale: OPEN_GRAPH_LOCALES[locale],
      alternateLocale: LOCALES.filter((other) => other !== locale).map(
        (other) => OPEN_GRAPH_LOCALES[other],
      ),
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}
