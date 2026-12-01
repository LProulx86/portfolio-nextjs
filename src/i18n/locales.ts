export const LOCALES = ["en", "fr"] as const;
export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "en";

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
 * Gives the other language of the site.
 * @param locale The current language.
 * @returns The other one.
 */
export function otherLocale(locale: Locale): Locale {
  return locale === "en" ? "fr" : "en";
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
