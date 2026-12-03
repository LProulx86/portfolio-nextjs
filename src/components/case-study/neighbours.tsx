import { getTranslations } from "next-intl/server";
import Link from "next/link";
import { caseStudyPath, type Locale } from "@/i18n/locales";
import type { CaseStudySummary } from "@/server/content";

/**
 * Renders one link to another case study.
 * @param props The link props.
 * @param props.label "Previous" or "Next", with its arrow.
 * @param props.study The case study it leads to.
 * @param props.href Its path.
 * @param props.className The classes that align it.
 * @returns The link.
 */
function NeighbourLink({
  label,
  study,
  href,
  className,
}: {
  label: string;
  study: CaseStudySummary;
  href: string;
  className: string;
}) {
  return (
    <Link
      href={href}
      prefetch
      className={`group flex flex-col gap-2 py-6 ${className}`}
    >
      <span className="font-mono text-label-sm text-text-muted">{label}</span>
      <span
        lang={study.fallbackFields.includes("title") ? "en" : undefined}
        className="font-display text-link-title text-text color-change group-hover:text-accent"
      >
        {study.title}
      </span>
    </Link>
  );
}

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
      className="grid border-t border-border lg:grid-cols-2 lg:gap-8"
    >
      <NeighbourLink
        label={`← ${translate("previous")}`}
        study={previous}
        href={caseStudyPath(locale, previous.slug)}
        className="border-b border-border lg:border-b-0"
      />
      <NeighbourLink
        label={`${translate("next")} →`}
        study={next}
        href={caseStudyPath(locale, next.slug)}
        className="lg:items-end lg:text-right"
      />
    </nav>
  );
}
