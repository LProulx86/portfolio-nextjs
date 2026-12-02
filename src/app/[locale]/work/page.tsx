import { getTranslations } from "next-intl/server";
import { PageIntro } from "@/components/page-intro";
import { currentLocale } from "@/i18n/request";
import { listCaseStudies } from "@/server/content";

/**
 * Renders the work page.
 * @returns The titles of the published case studies, for now.
 */
export default async function Work() {
  const navigation = await getTranslations("navigation");
  const placeholder = await getTranslations("placeholderPage");
  const work = await getTranslations("work");
  const caseStudies = await listCaseStudies(await currentLocale());
  return (
    <>
      <PageIntro title={navigation("work")} text={placeholder("text")} />
      <section className="page-container pb-14 lg:pb-24">
        {caseStudies.length === 0 ? (
          <p className="text-text-muted">{work("empty")}</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {caseStudies.map(({ slug, title }) => (
              <li key={slug}>{title}</li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
