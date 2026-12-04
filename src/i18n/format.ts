import type { Locale } from "./locales";

const FORMAT_LOCALES: Record<Locale, string> = { en: "en-CA", fr: "fr-CA" };

/** The time zone of Québec. */
const SITE_TIME_ZONE = "America/Toronto";

/**
 * Writes a month in a language.
 * @param yearMonth The month, as YYYY-MM.
 * @param locale The language.
 * @returns For example "January 2023" or "janvier 2023".
 */
export function formatMonth(yearMonth: string, locale: Locale): string {
  return new Intl.DateTimeFormat(FORMAT_LOCALES[locale], {
    year: "numeric",
    month: "long",
    timeZone: "UTC",
  }).format(new Date(`${yearMonth}-01T00:00:00Z`));
}

/**
 * Writes the month of a date in a language, at the time of Québec.
 * @param date The date.
 * @param locale The language.
 * @returns For example "December 2026" or "décembre 2026".
 */
export function formatMonthOf(date: Date, locale: Locale): string {
  return new Intl.DateTimeFormat(FORMAT_LOCALES[locale], {
    year: "numeric",
    month: "long",
    timeZone: SITE_TIME_ZONE,
  }).format(date);
}

/**
 * Writes a count on two digits.
 * @param value The count.
 * @returns For example "03".
 */
export function formatTwoDigits(value: number): string {
  return String(value).padStart(2, "0");
}

/**
 * Writes the number of an item in a list, on two digits.
 * @param index The position of the item, from 0.
 * @returns For example "01" for the first item.
 */
export function formatListNumber(index: number): string {
  return formatTwoDigits(index + 1);
}

/**
 * Writes a number in a language.
 * @param value The number.
 * @param locale The language.
 * @returns For example "1,234.5" or "1 234,5".
 */
export function formatNumber(value: number, locale: Locale): string {
  return new Intl.NumberFormat(FORMAT_LOCALES[locale]).format(value);
}
