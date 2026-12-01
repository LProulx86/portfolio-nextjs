"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LANGUAGE_NAMES,
  otherLocale,
  pathInLocale,
  type Locale,
} from "@/i18n/locales";

/**
 * Links to the same page in the other language.
 * @param props The switcher props.
 * @param props.locale The current language.
 * @returns The link, labelled with the name of the other language.
 */
export function LanguageSwitcher({ locale }: { locale: Locale }) {
  const path = usePathname();
  const target = otherLocale(locale);
  return (
    <Link href={pathInLocale(path, target)} lang={target} hrefLang={target}>
      {LANGUAGE_NAMES[target]}
    </Link>
  );
}
