"use client";

import { ErrorMessage } from "@/components/error-message";

/**
 * Replaces the whole document when the root layout fails, so it brings its own
 * html and body.
 * @param props The error props from Next.js.
 * @param props.error What was thrown.
 * @param props.retry Renders the page again.
 * @returns The generic error document.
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
        <title>Something went wrong</title>
        <ErrorMessage error={error} retry={retry} />
      </body>
    </html>
  );
}
