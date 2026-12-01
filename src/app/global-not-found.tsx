import type { Metadata, Viewport } from "next";
import Link from "next/link";
import type { Locale } from "@/i18n/locales";
import { notFound as english } from "@/messages/en";
import { notFound as french } from "@/messages/fr";
import { fontVariables } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: `${english.title} / ${french.title}`,
};

export const viewport: Viewport = { viewportFit: "cover" };

/**
 * Renders the 404 message in one language.
 * @param props The message props.
 * @param props.texts The texts.
 * @param props.lang Their language.
 * @returns The message and a link to the home page.
 */
function NotFoundMessage({
  texts,
  lang,
}: {
  texts: typeof english;
  lang: Locale;
}) {
  return (
    <section lang={lang} className="mt-14">
      <h1 className="font-display text-title">{texts.title}</h1>
      <p className="mt-6 text-lead">{texts.text}</p>
      <Link
        href={`/${lang}`}
        className="mt-2 touch-target text-accent underline underline-offset-4 color-change hover:text-text"
      >
        {texts.home}
      </Link>
    </section>
  );
}

/**
 * Answers every address that does not exist.
 * @returns The 404 document, in both languages.
 */
export default function GlobalNotFound() {
  return (
    <html lang="en" className={fontVariables}>
      <body>
        <main className="page-container pb-14">
          <NotFoundMessage texts={english} lang="en" />
          <NotFoundMessage texts={french} lang="fr" />
        </main>
      </body>
    </html>
  );
}
