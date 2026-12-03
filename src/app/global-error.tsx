"use client";

import { ErrorMessage } from "@/components/ui/error-message";
import { error as english } from "@/messages/en";
import { error as french } from "@/messages/fr";
import { fontVariables } from "./fonts";
import "./globals.css";

/**
 * Replaces the whole document when the root layout fails.
 * @param props The error props from Next.js.
 * @param props.error What was thrown.
 * @param props.retry Renders the page again.
 * @returns The generic error document, in both languages.
 */
export default function GlobalError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <html lang="en" className={fontVariables}>
      <body>
        <title>{english.title}</title>
        <main>
          <ErrorMessage error={error} retry={retry} texts={english} lang="en" />
          <ErrorMessage error={error} retry={retry} texts={french} lang="fr" />
        </main>
      </body>
    </html>
  );
}
