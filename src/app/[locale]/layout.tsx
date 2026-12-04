import type { Metadata, Viewport } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { CONTENT_ID, SkipLink } from "@/components/layout/skip-link";
import { LOCALES } from "@/i18n/locales";
import { currentLocale } from "@/i18n/request";
import { PROFILE } from "@/profile";
import { siteUrl } from "@/site-url";
import { fontVariables } from "../fonts";
import "../globals.css";

export const metadata: Metadata = {
  metadataBase: siteUrl(),
  title: PROFILE.name,
  robots: { index: false, follow: false },
};

export const ensureStatic = "navigation";

export const viewport: Viewport = { viewportFit: "cover" };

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
  const { error, site } = await getMessages();
  return (
    <html lang={locale} className={fontVariables} data-scroll-behavior="smooth">
      <body>
        <NextIntlClientProvider messages={{ error }}>
          <SkipLink label={site.skip} />
          <SiteHeader />
          <main id={CONTENT_ID} tabIndex={-1}>
            {children}
          </main>
          <SiteFooter />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
