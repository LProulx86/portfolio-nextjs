import { DEFAULT_LOCALE, isLocale, type Locale } from "./locales";

type LanguagePreference = { language: string; quality: number };

/**
 * Reads one entry of an Accept-Language header.
 * @param entry The entry, such as "fr-CA;q=0.9".
 * @returns Its language, without the region, and its weight.
 */
function parseEntry(entry: string): LanguagePreference {
  const [tag, ...parameters] = entry
    .toLowerCase()
    .split(";")
    .map((part) => part.trim());
  const weight = parameters.find((part) => part.startsWith("q="));
  return {
    language: tag.split("-")[0],
    quality: weight ? Number.parseFloat(weight.slice(2)) : 1,
  };
}

/**
 * Picks the language of the site a browser prefers.
 * @param acceptLanguage The Accept-Language header, if any.
 * @returns The preferred language, or English when none is supported.
 */
export function preferredLocale(acceptLanguage: string | null): Locale {
  const languages = (acceptLanguage ?? "")
    .split(",")
    .map(parseEntry)
    .filter(({ quality }) => quality > 0)
    .sort((first, second) => second.quality - first.quality)
    .map(({ language }) => language);
  return languages.find(isLocale) ?? DEFAULT_LOCALE;
}
