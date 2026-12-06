import { PageTransition } from "@/components/layout/page-transition";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { CaseStudyList } from "@/components/case-study/list";
import { PageIntro } from "@/components/ui/page-intro";
import { pageMetadata } from "@/i18n/page-metadata";
import { currentLocale } from "@/i18n/request";
import { PROFILE } from "@/profile";
import { listCaseStudies } from "@/server/content";

/**
 * Gives the title and the description of the work page.
 * @returns The metadata, in the language of the path.
 */
export async function generateMetadata(): Promise<Metadata> {
  const navigation = await getTranslations("navigation");
  const work = await getTranslations("work");
  return pageMetadata({
    locale: await currentLocale(),
    path: "/work",
    title: `${navigation("work")} · ${PROFILE.name}`,
    description: work("intro"),
    ownShareImage: true,
  });
}

/**
 * Renders the index of the case studies.
 * @returns Every published case study, in its order.
 */
export default async function Work() {
  const locale = await currentLocale();
  const navigation = await getTranslations("navigation");
  const work = await getTranslations("work");
  const caseStudies = await listCaseStudies(locale);
  return (
    <PageTransition>
      <PageIntro title={navigation("work")} text={work("intro")} />
      <section className="page-container pb-12 lg:pb-18">
        <CaseStudyList
          locale={locale}
          caseStudies={caseStudies}
          titleTag="h2"
        />
      </section>
    </PageTransition>
  );
}
