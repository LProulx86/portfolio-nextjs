/**
 * Reads the digest Next.js gives a server error, which matches the line the
 * server logged.
 * @param error What was thrown.
 * @returns The digest, or undefined.
 */
export function errorReference(error: unknown): string | undefined {
  if (error instanceof Error && "digest" in error) return String(error.digest);
  return undefined;
}

/**
 * Shows a generic message, never the error itself, so no stack trace or
 * database message reaches the visitor. Styled with the design (issue #18).
 * @param props The message props.
 * @param props.error What was thrown.
 * @param props.retry Renders the page again.
 * @returns The message and a retry button.
 */
export function ErrorMessage({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  const reference = errorReference(error);
  return (
    <main>
      <h1>Something went wrong.</h1>
      <p>Please try again in a moment.</p>
      {reference && <p>Reference: {reference}</p>}
      <button type="button" onClick={() => retry()}>
        Try again
      </button>
    </main>
  );
}
