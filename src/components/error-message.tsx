"use client";

import type { Locale } from "@/i18n/locales";
import type { error as errorTexts } from "@/messages/en";

/**
 * Reads the digest Next.js gives a server error.
 * @param error What was thrown.
 * @returns The digest, or undefined.
 */
export function errorReference(error: unknown): string | undefined {
  if (error instanceof Error && "digest" in error) return String(error.digest);
  return undefined;
}

/**
 * Shows a generic message and the error digest, never the error itself.
 * @param props The message props.
 * @param props.error What was thrown.
 * @param props.retry Renders the page again.
 * @param props.texts The texts, in one language.
 * @param props.lang The language of the texts.
 * @returns The message and a retry button.
 */
export function ErrorMessage({
  error,
  retry,
  texts,
  lang,
}: {
  error: unknown;
  retry: () => void;
  texts: typeof errorTexts;
  lang: Locale;
}) {
  const reference = errorReference(error);
  return (
    <section lang={lang} className="page-container py-14 lg:py-24">
      <h1 className="font-display text-title">{texts.title}</h1>
      <p className="mt-6 text-lead">{texts.text}</p>
      {reference && (
        <p className="mt-2 font-mono text-label text-text-muted">
          {texts.reference} {reference}
        </p>
      )}
      <button
        type="button"
        onClick={() => retry()}
        className="mt-6 touch-target bg-accent px-5 text-on-accent"
      >
        {texts.retry}
      </button>
    </section>
  );
}
