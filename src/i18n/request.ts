import { getRequestConfig } from "next-intl/server";
import { notFound } from "next/navigation";
import { locale as rootLocale } from "next/root-params";
import * as english from "@/messages/en";
import * as french from "@/messages/fr";
import { isLocale, type Locale } from "./locales";

export type Messages = typeof english;

const MESSAGES: Record<Locale, Messages> = { en: english, fr: french };

/**
 * Gives the language of the current page.
 * @returns The language of its path.
 */
export async function currentLocale(): Promise<Locale> {
  const locale = await rootLocale();
  if (!isLocale(locale)) notFound();
  return locale;
}

export default getRequestConfig(async () => {
  const locale = await currentLocale();
  return { locale, messages: MESSAGES[locale] };
});
