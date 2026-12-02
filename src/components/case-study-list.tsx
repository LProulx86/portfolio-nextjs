import { getTranslations } from "next-intl/server";
import Link from "next/link";
import { FallbackNotice } from "@/components/fallback-notice";
import { formatListNumber } from "@/i18n/format";
import type { Locale } from "@/i18n/locales";
import { placeholderCaseStudyPath } from "@/placeholders";
import type { CaseStudySummary } from "@/server/content";

type SummaryField = CaseStudySummary["fallbackFields"][number];

/**
 * Gives the language of a field that came from English on a French page.
 * @param study The case study.
 * @param field The field.
 * @returns "en" when the field fell back, otherwise nothing.
 */
function fallbackLang(study: CaseStudySummary, field: SummaryField) {
  return study.fallbackFields.includes(field) ? "en" : undefined;
}

/**
 * Renders one row of the list. The whole row is the link.
 * @param props The row props.
 * @param props.study The case study.
 * @param props.number Its number in the list, such as "01".
 * @param props.team Its team size, written out.
 * @param props.href Where the row leads.
 * @returns The row.
 */
function CaseStudyRow({
  study,
  number,
  team,
  href,
}: {
  study: CaseStudySummary;
  number: string;
  team: string;
  href: string;
}) {
  const tags = study.tags.join(" · ");
  return (
    <Link
      href={href}
      className="group flex flex-col gap-2.5 border-b border-border py-7 lg:grid lg:grid-cols-[4rem_minmax(0,1fr)_21.25rem_1.5rem] lg:items-baseline lg:gap-8 lg:py-9"
    >
      <span className="flex items-center justify-between lg:contents">
        <span className="font-mono text-label text-accent">{number}</span>
        <span
          aria-hidden="true"
          className="text-[1.25rem] text-accent lg:col-start-4 lg:row-start-1"
        >
          →
        </span>
      </span>
      <span className="flex flex-col gap-2.5 lg:col-start-2 lg:row-start-1">
        <h3
          lang={fallbackLang(study, "title")}
          className="font-display text-card color-change group-hover:text-accent"
        >
          {study.title}
        </h3>
        <span lang={fallbackLang(study, "summary")} className="text-small">
          {study.summary}
        </span>
      </span>
      <span className="font-mono text-label-sm text-text-muted lg:col-start-3 lg:row-start-1 lg:text-label lg:leading-[1.7]">
        <span lang={fallbackLang(study, "role")}>{study.role}</span>
        {` · ${team}`}
        {tags && (
          <span className="before:content-['_·_'] lg:block lg:before:content-none">
            {tags}
          </span>
        )}
      </span>
    </Link>
  );
}

/**
 * Renders the list of case studies, or a note while none is published.
 * @param props The list props.
 * @param props.locale The language of the page.
 * @param props.caseStudies The published case studies, in their order.
 * @returns The rows, after the fallback notice when a text is in English.
 */
export async function CaseStudyList({
  locale,
  caseStudies,
}: {
  locale: Locale;
  caseStudies: CaseStudySummary[];
}) {
  const translate = await getTranslations("caseStudies");
  if (caseStudies.length === 0) {
    return (
      <p className="border-b border-border py-7 text-text-muted lg:py-9">
        {translate("empty")}
      </p>
    );
  }
  const anyFallback = caseStudies.some(
    (study) => study.fallbackFields.length > 0,
  );
  return (
    <>
      {anyFallback && <FallbackNotice />}
      <ol>
        {caseStudies.map((study, index) => (
          <li key={study.slug}>
            <CaseStudyRow
              study={study}
              number={formatListNumber(index)}
              team={translate("team", {
                size: study.teamMin === study.teamMax ? "exact" : "range",
                min: study.teamMin,
                max: study.teamMax,
              })}
              href={placeholderCaseStudyPath(locale)}
            />
          </li>
        ))}
      </ol>
    </>
  );
}
