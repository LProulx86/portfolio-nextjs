"use client";

import { ErrorMessage } from "@/components/error-message";

/**
 * Replaces a page that failed.
 * @param props The error props from Next.js.
 * @param props.error What was thrown.
 * @param props.retry Renders the page again.
 * @returns The generic error message.
 */
export default function PageError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return <ErrorMessage error={error} retry={retry} />;
}
