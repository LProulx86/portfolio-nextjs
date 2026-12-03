import { getTranslations } from "next-intl/server";
import { formatMonth } from "@/i18n/format";
import type { Locale } from "@/i18n/locales";
import type { CaseStudy } from "@/server/content";

/**
 * Renders the facts of a case study: period, team, role and stack. Two by two
 * on a phone, four columns on desktop.
 * @param props The details props.
 * @param props.study The case study.
 * @param props.locale The language of the page.
 * @returns The list of facts.
 */
export async function CaseStudyDetails({
  study,
  locale,
}: {
  study: CaseStudy;
  locale: Locale;
}) {
  const translate = await getTranslations("caseStudy");
  const start = formatMonth(study.periodStart, locale);
  const period = study.periodEnd
    ? translate("periodRange", {
        start,
        end: formatMonth(study.periodEnd, locale),
      })
    : translate("periodOngoing", { start });
  const facts = [
    { label: translate("period"), value: period },
    {
      label: translate("team"),
      value: translate("teamSize", {
        size: study.teamMin === study.teamMax ? "exact" : "range",
        min: study.teamMin,
        max: study.teamMax,
      }),
    },
    {
      label: translate("role"),
      value: study.role,
      lang: study.fallbackFields.includes("role") ? "en" : undefined,
    },
    { label: translate("stack"), value: study.tags.join(", ") },
  ].filter(({ value }) => value.length > 0);

  return (
    <dl
      aria-label={translate("details")}
      className="grid grid-cols-2 gap-x-6 gap-y-5 border-y border-border py-6 lg:grid-cols-4 lg:gap-0"
    >
      {facts.map(({ label, value, lang }) => (
        <div
          key={label}
          className="lg:border-l lg:border-border lg:px-6 lg:first:border-l-0 lg:first:pl-0"
        >
          <dt className="font-mono text-eyebrow tracking-[0.08em] text-text-muted uppercase">
            {label}
          </dt>
          <dd lang={lang} className="mt-1 text-small text-text">
            {value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
