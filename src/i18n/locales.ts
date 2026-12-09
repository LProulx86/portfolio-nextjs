export const LOCALES = ["en", "fr"] as const;
export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "en";

/** The path of the page that tells how the site is built. */
export const BUILDING_PATH = "/how-its-built";

/** The path of the page that tells what the visit counter keeps. */
export const PRIVACY_PATH = "/privacy";

/** The public pages other than case studies, without their language. */
export const PUBLIC_PAGES = [
  "",
  "/work",
  "/about",
  BUILDING_PATH,
  PRIVACY_PATH,
];

/** The name of each language, in that language. */
export const LANGUAGE_NAMES: Record<Locale, string> = {
  en: "English",
  fr: "Français",
};

/**
 * Tells whether a text is a language of the site.
 * @param value The text, such as a path segment.
 * @returns True for en and fr.
 */
export function isLocale(value: string | undefined): value is Locale {
  return LOCALES.some((locale) => locale === value);
}

/**
 * Gives the path of a case study.
 * @param locale The language of the page.
 * @param slug The slug of the case study.
 * @returns For example /en/work/brio.
 */
export function caseStudyPath(locale: Locale, slug: string): string {
  return `/${locale}/work/${slug}`;
}

/**
 * Gives the same path in another language.
 * @param path The current path, such as /en/about.
 * @param locale The language to switch to.
 * @returns The path in that language, such as /fr/about.
 */
export function pathInLocale(path: string, locale: Locale): string {
  const rest = path.split("/").slice(2);
  return ["", locale, ...rest].join("/");
}
