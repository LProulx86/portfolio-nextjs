"use client";

import { useLocale, useTranslations } from "next-intl";
import { ErrorMessage } from "@/components/error-message";

/**
 * Replaces a page that failed.
 * @param props The error props from Next.js.
 * @param props.error What was thrown.
 * @param props.retry Renders the page again.
 * @returns The generic error message, in the language of the page.
 */
export default function PageError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  const locale = useLocale();
  const translate = useTranslations("error");
  const texts = {
    title: translate("title"),
    text: translate("text"),
    reference: translate("reference"),
    retry: translate("retry"),
  };
  return (
    <main>
      <ErrorMessage error={error} retry={retry} texts={texts} lang={locale} />
    </main>
  );
}
