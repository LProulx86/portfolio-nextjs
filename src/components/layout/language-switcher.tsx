"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment } from "react";
import {
  LANGUAGE_NAMES,
  LOCALES,
  pathInLocale,
  type Locale,
} from "@/i18n/locales";

/**
 * Links to the same page in each language.
 * @param props The switcher props.
 * @param props.locale The current language.
 * @param props.label What the switcher is, for screen readers.
 * @returns The switcher, with the current language marked.
 */
export function LanguageSwitcher({
  locale,
  label,
}: {
  locale: Locale;
  label: string;
}) {
  const path = usePathname();
  return (
    <nav
      aria-label={label}
      className="flex items-center font-mono text-label-sm text-text-muted"
    >
      {LOCALES.map((language, index) => (
        <Fragment key={language}>
          {index > 0 && <span aria-hidden="true">/</span>}
          <Link
            href={pathInLocale(path, language)}
            lang={language}
            hrefLang={language}
            aria-current={language === locale ? "true" : undefined}
            className="touch-target justify-center uppercase color-change hover:text-accent aria-[current]:font-medium aria-[current]:text-accent aria-[current]:underline aria-[current]:underline-offset-4"
          >
            {language}
            <span className="sr-only"> {LANGUAGE_NAMES[language]}</span>
          </Link>
        </Fragment>
      ))}
    </nav>
  );
}
