import { getTranslations } from "next-intl/server";
import { caseStudyPath, type Locale } from "@/i18n/locales";
import { TO_NEXT, TO_PREVIOUS } from "@/components/layout/page-transition";
import type { CaseStudySummary } from "@/server/content";
import { KeepBottomOffset, NeighbourLink } from "./neighbour-link";

/**
 * Renders the links to the previous and the next case studies. Stacked on a
 * phone, side by side on desktop.
 * @param props The navigation props.
 * @param props.previous The previous case study.
 * @param props.next The next case study.
 * @param props.locale The language of the page.
 * @returns The navigation.
 */
export async function CaseStudyNeighbours({
  previous,
  next,
  locale,
}: {
  previous: CaseStudySummary;
  next: CaseStudySummary;
  locale: Locale;
}) {
  const translate = await getTranslations("caseStudy");
  return (
    <nav
      aria-label={translate("otherCaseStudies")}
      className="grid border-t border-border [view-transition-name:case-study-neighbours] lg:grid-cols-2 lg:gap-8"
    >
      <NeighbourLink
        label={`← ${translate("previous")}`}
        study={previous}
        href={caseStudyPath(locale, previous.slug)}
        className="border-b border-border lg:border-b-0"
        transitionType={TO_PREVIOUS}
      />
      <NeighbourLink
        label={`${translate("next")} →`}
        study={next}
        href={caseStudyPath(locale, next.slug)}
        className="lg:items-end lg:text-right"
        transitionType={TO_NEXT}
      />
      <KeepBottomOffset />
    </nav>
  );
}
