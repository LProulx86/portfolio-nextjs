import { getTranslations } from "next-intl/server";
import { CaseStudyList } from "@/components/case-study-list";
import { PageIntro } from "@/components/page-intro";
import { currentLocale } from "@/i18n/request";
import { listCaseStudies } from "@/server/content";

/**
 * Renders the work page.
 * @returns The list of the published case studies, for now.
 */
export default async function Work() {
  const locale = await currentLocale();
  const navigation = await getTranslations("navigation");
  const placeholder = await getTranslations("placeholderPage");
  const caseStudies = await listCaseStudies(locale);
  return (
    <>
      <PageIntro title={navigation("work")} text={placeholder("text")} />
      <section className="page-container pb-12 lg:pb-18">
        <CaseStudyList locale={locale} caseStudies={caseStudies} />
      </section>
    </>
  );
}
