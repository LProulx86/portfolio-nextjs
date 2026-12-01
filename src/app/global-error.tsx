"use client";

import { ErrorMessage } from "@/components/error-message";
import { error as english } from "@/messages/en";
import { error as french } from "@/messages/fr";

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
    <html lang="en">
      <body>
        <title>{english.title}</title>
        <main>
          <ErrorMessage error={error} retry={retry} texts={english} />
          <div lang="fr">
            <ErrorMessage error={error} retry={retry} texts={french} />
          </div>
        </main>
      </body>
    </html>
  );
}
