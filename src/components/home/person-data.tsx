import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/locales";
import { PROFILE } from "@/profile";
import { siteUrl } from "@/site-url";

/**
 * Describes me for search engines, as schema.org Person data.
 * @param locale The language of the page.
 * @returns The data, ready for a JSON-LD script.
 */
export async function personData(locale: Locale) {
  const translate = await getTranslations({ locale, namespace: "home" });
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: PROFILE.name,
    jobTitle: translate("metaTitle"),
    url: new URL(`/${locale}`, siteUrl()).href,
    address: {
      "@type": "PostalAddress",
      addressLocality: PROFILE.location,
      addressRegion: "QC",
      addressCountry: "CA",
    },
    knowsLanguage: ["en", "fr"],
    sameAs: [PROFILE.githubUrl, PROFILE.linkedinUrl],
  };
}

/**
 * Renders my Person data in a JSON-LD script.
 * @param props The script props.
 * @param props.locale The language of the page.
 * @returns The script.
 */
export async function PersonData({ locale }: { locale: Locale }) {
  const json = JSON.stringify(await personData(locale)).replace(
    /</g,
    "\\u003c",
  );
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: json }}
    />
  );
}
