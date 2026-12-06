import { createTranslator } from "next-intl";
import { connection } from "next/server";
import { formatMonthOf } from "@/i18n/format";
import {
  BUILDING_PATH,
  caseStudyPath,
  DEFAULT_LOCALE,
  LANGUAGE_NAMES,
  LOCALES,
  type Locale,
} from "@/i18n/locales";
import * as english from "@/messages/en";
import * as french from "@/messages/fr";
import { PROFILE } from "@/profile";
import { getCv, listCaseStudies } from "@/server/content";
import {
  llmsText,
  type LlmsLink,
  type LlmsSection,
} from "@/server/llms/llms-text";
import { siteUrl } from "@/site-url";

const MESSAGES = { en: english, fr: french };

/**
 * Builds the translator of a language.
 * @param locale The language.
 * @returns The translator of every text.
 */
function translatorOf(locale: Locale) {
  return createTranslator({ locale, messages: MESSAGES[locale] });
}

/**
 * Gives the full address of a path of the site.
 * @param path The path, such as "/en/work".
 * @returns The address, on SITE_URL.
 */
function absoluteUrl(path: string): string {
  return new URL(path, siteUrl()).href;
}

/**
 * Writes the description of the home page in a language.
 * @param locale The language.
 * @returns The description, with my name and where I am.
 */
function homeDescription(locale: Locale): string {
  return translatorOf(locale)("home.metaDescription", {
    name: PROFILE.name,
    location: PROFILE.location,
  });
}

/**
 * Gives the link to the CV of a language.
 * @param locale The language.
 * @returns The link, or null when no CV is published.
 */
async function cvLink(locale: Locale): Promise<LlmsLink | null> {
  const cv = await getCv(locale);
  if (!cv) return null;
  const translate = translatorOf(locale);
  return {
    title: translate(cv.fallback ? "cv.labelInEnglish" : "cv.label"),
    url: absoluteUrl(`/${locale}/cv.pdf`),
    description: translate("cv.updated", {
      date: formatMonthOf(cv.updatedAt, locale),
    }),
  };
}

/**
 * Lists the pages, the CV and the published case studies of a language.
 * @param locale The language.
 * @returns The part of llms.txt for that language.
 */
async function sectionOf(locale: Locale): Promise<LlmsSection> {
  const translate = translatorOf(locale);
  const cv = await cvLink(locale);
  const caseStudies = await listCaseStudies(locale);
  return {
    language: LANGUAGE_NAMES[locale],
    pages: [
      {
        title: translate("navigation.home"),
        url: absoluteUrl(`/${locale}`),
        description: homeDescription(locale),
      },
      {
        title: translate("navigation.work"),
        url: absoluteUrl(`/${locale}/work`),
        description: translate("work.intro"),
      },
      {
        title: translate("navigation.about"),
        url: absoluteUrl(`/${locale}/about`),
        description: translate("about.lead"),
      },
      {
        title: translate("building.title"),
        url: absoluteUrl(`/${locale}${BUILDING_PATH}`),
        description: translate("building.lead"),
      },
      ...(cv ? [cv] : []),
    ],
    caseStudiesHeading: translate("caseStudies.heading"),
    caseStudies: caseStudies.map((study) => ({
      title: study.title,
      url: absoluteUrl(caseStudyPath(locale, study.slug)),
      description: study.summary,
    })),
  };
}

/**
 * Serves llms.txt: a Markdown summary of the site for AI tools, in both
 * languages.
 * @returns The Markdown text.
 */
export async function GET() {
  await connection();
  const sections = await Promise.all(LOCALES.map(sectionOf));
  const text = llmsText({
    name: PROFILE.name,
    summary: homeDescription(DEFAULT_LOCALE),
    sections,
  });
  return new Response(text, {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  });
}
