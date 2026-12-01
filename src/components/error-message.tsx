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
    <section lang={lang}>
      <h1>{texts.title}</h1>
      <p>{texts.text}</p>
      {reference && (
        <p>
          {texts.reference} {reference}
        </p>
      )}
      <button type="button" onClick={() => retry()}>
        {texts.retry}
      </button>
    </section>
  );
}
