import { PageTransition } from "@/components/layout/page-transition";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { CaseStudyList } from "@/components/case-study/list";
import { HomeHero } from "@/components/home/hero";
import { PersonData } from "@/components/home/person-data";
import { SectionHeading } from "@/components/ui/section-heading";
import { pageMetadata } from "@/i18n/page-metadata";
import { currentLocale } from "@/i18n/request";
import { PROFILE } from "@/profile";
import { listCaseStudies } from "@/server/content";

const CASE_STUDIES_ID = "case-studies";

/**
 * Gives the title and the description of the home page.
 * @returns The metadata, in the language of the path.
 */
export async function generateMetadata(): Promise<Metadata> {
  const translate = await getTranslations("home");
  return pageMetadata({
    locale: await currentLocale(),
    path: "",
    title: `${PROFILE.name} · ${translate("metaTitle")}`,
    description: translate("metaDescription", {
      name: PROFILE.name,
      location: PROFILE.location,
    }),
  });
}

/**
 * Renders the home page.
 * @returns Who I am, then the list of case studies, with my Person data.
 */
export default async function Home() {
  const locale = await currentLocale();
  const translate = await getTranslations("caseStudies");
  const caseStudies = await listCaseStudies(locale);
  return (
    <PageTransition>
      <PersonData locale={locale} />
      <HomeHero />
      <section
        aria-labelledby={CASE_STUDIES_ID}
        className="page-container pb-12 lg:pb-18"
      >
        <SectionHeading
          id={CASE_STUDIES_ID}
          label={translate("heading")}
          count={translate("count", { count: caseStudies.length })}
        />
        <CaseStudyList
          locale={locale}
          caseStudies={caseStudies}
          titleTag="h3"
        />
      </section>
    </PageTransition>
  );
}
