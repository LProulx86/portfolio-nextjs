import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { DEFAULT_LOCALE, LOCALES, PUBLIC_PAGES } from "@/i18n/locales";
import { languageAlternates } from "@/i18n/page-metadata";
import { listCaseStudies } from "@/server/content";
import { siteUrl } from "@/site-url";

/**
 * Builds sitemap.xml: every public page in each language, with its other
 * languages.
 * @returns One entry per page and language.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const base = siteUrl();
  const caseStudies = await listCaseStudies(DEFAULT_LOCALE);
  const paths = [
    ...PUBLIC_PAGES,
    ...caseStudies.map(({ slug }) => `/work/${slug}`),
  ];
  return paths.flatMap((path) => {
    const alternates = Object.fromEntries(
      Object.entries(languageAlternates(path)).map(([language, href]) => [
        language,
        new URL(href, base).href,
      ]),
    );
    return LOCALES.map((locale) => ({
      url: new URL(`/${locale}${path}`, base).href,
      alternates: { languages: alternates },
    }));
  });
}
