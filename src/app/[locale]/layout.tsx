import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { LOCALES } from "@/i18n/locales";
import { currentLocale } from "@/i18n/request";
import "../globals.css";

export const metadata: Metadata = {
  title: "Laurent Proulx",
  robots: { index: false, follow: false },
};

/**
 * Lists the languages to build the pages in.
 * @returns The parameters of each language.
 */
export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

/**
 * Wraps every page in the document, its header and its footer.
 * @param props The layout props.
 * @param props.children The page to render.
 * @returns The HTML document, in the language of the path.
 */
export default async function RootLayout({
  children,
}: LayoutProps<"/[locale]">) {
  const locale = await currentLocale();
  const { error } = await getMessages();
  return (
    <html lang={locale}>
      <body>
        <NextIntlClientProvider messages={{ error }}>
          <SiteHeader />
          {children}
          <SiteFooter />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
