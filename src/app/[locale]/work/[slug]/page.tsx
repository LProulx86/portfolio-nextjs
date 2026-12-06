import { PageTransition } from "@/components/layout/page-transition";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CaseStudyContents } from "@/components/case-study/contents";
import { CaseStudyDetails } from "@/components/case-study/details";
import { FallbackNotice } from "@/components/case-study/fallback-notice";
import { Figure } from "@/components/case-study/figure";
import { CaseStudyNeighbours } from "@/components/case-study/neighbours";
import { placeInList } from "@/components/case-study/order";
import { splitParagraphs } from "@/components/case-study/plain-text";
import { Note } from "@/components/ui/note";
import { formatListNumber, formatTwoDigits } from "@/i18n/format";
import { DEFAULT_LOCALE } from "@/i18n/locales";
import { pageMetadata } from "@/i18n/page-metadata";
import { currentLocale } from "@/i18n/request";
import { PROFILE } from "@/profile";
import {
  CASE_STUDY_SECTIONS,
  getCaseStudy,
  listCaseStudies,
  type CaseStudy,
} from "@/server/content";

type SectionKey = (typeof CASE_STUDY_SECTIONS)[number];

/** The slug built while no case study is published. It is never a real one. */
const NO_CASE_STUDY = "_none";

/** The id of each section, in the URL of the contents links. */
const SECTION_IDS: Record<SectionKey, string> = {
  problem: "problem",
  myRole: "role",
  choices: "choices",
  result: "result",
};

/**
 * Lists the case studies to build. A slug is the same in both languages.
 * @returns The slugs, or a slug that answers 404 while none is published.
 */
export async function generateStaticParams() {
  const caseStudies = await listCaseStudies(DEFAULT_LOCALE);
  if (caseStudies.length === 0) return [{ slug: NO_CASE_STUDY }];
  return caseStudies.map(({ slug }) => ({ slug }));
}

/**
 * Gives the title and the description of a case study.
 * @param props The page props.
 * @param props.params The slug.
 * @returns The metadata, in the language of the path.
 */
export async function generateMetadata({
  params,
}: PageProps<"/[locale]/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const locale = await currentLocale();
  const study = await getCaseStudy(slug, locale);
  if (!study) return {};
  return pageMetadata({
    locale,
    path: `/work/${slug}`,
    title: `${study.title} · ${PROFILE.name}`,
    description: study.metaDescription,
    ownShareImage: true,
  });
}

/**
 * Gives the language of a text that came from English.
 * @param study The case study.
 * @param field The text.
 * @returns "en" when the text fell back, otherwise nothing.
 */
function fallbackLang(
  study: CaseStudy,
  field: CaseStudy["fallbackFields"][number],
) {
  return study.fallbackFields.includes(field) ? "en" : undefined;
}

/**
 * Renders one section of a case study: its heading, its paragraphs, then its
 * figures.
 * @param props The section props.
 * @param props.study The case study.
 * @param props.section The section.
 * @param props.title The heading.
 * @param props.openLabel The text that names the link of a figure.
 * @returns The section.
 */
function CaseStudySection({
  study,
  section,
  title,
  openLabel,
}: {
  study: CaseStudy;
  section: SectionKey;
  title: string;
  openLabel: string;
}) {
  const id = SECTION_IDS[section];
  const figures = study.figures.filter((figure) => figure.section === section);
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="flex scroll-mt-6 flex-col gap-4"
    >
      <h2 id={`${id}-title`} className="font-display text-heading">
        {title}
      </h2>
      <div
        lang={fallbackLang(study, section)}
        className="flex flex-col gap-4 text-body"
      >
        {splitParagraphs(study[section]).map((paragraph, index) => (
          <p key={index}>{paragraph}</p>
        ))}
      </div>
      {figures.map((figure) => (
        <Figure key={figure.slug} figure={figure} openLabel={openLabel} />
      ))}
    </section>
  );
}

/**
 * Renders a case study, outside the shell shared by every case study.
 * @param props The page props.
 * @param props.params The slug.
 * @returns The case study.
 */
export default function CaseStudyPage({
  params,
}: PageProps<"/[locale]/work/[slug]">) {
  return (
    <PageTransition>
      <Suspense>
        <CaseStudyArticle params={params} />
      </Suspense>
    </PageTransition>
  );
}

/**
 * Renders the case study of the slug.
 * @param props The article props.
 * @param props.params The slug.
 * @returns The case study, or the 404 page.
 */
async function CaseStudyArticle({
  params,
}: Pick<PageProps<"/[locale]/work/[slug]">, "params">) {
  const { slug } = await params;
  const locale = await currentLocale();
  const [study, caseStudies] = await Promise.all([
    getCaseStudy(slug, locale),
    listCaseStudies(locale),
  ]);
  const place = placeInList(caseStudies, slug);
  if (!study || !place) notFound();

  const translate = await getTranslations("caseStudy");
  const sections = CASE_STUDY_SECTIONS.map((section) => ({
    section,
    id: SECTION_IDS[section],
    title: translate(section),
  }));
  const hasFallback =
    study.fallbackFields.length > 0 ||
    study.figures.some((figure) => figure.fallbackFields.length > 0);

  return (
    <article>
      <header className="page-container pt-10 pb-9 lg:pt-18 lg:pb-14">
        <Link
          href={`/${locale}/work`}
          className="touch-target font-mono text-label text-accent color-change hover:text-text lg:pointer-fine:min-h-0"
        >
          <span aria-hidden="true" className="lg:hidden">
            ←&nbsp;
          </span>
          {translate("position", {
            number: formatListNumber(place.index),
            total: formatTwoDigits(place.total),
          })}
        </Link>
        <h1
          lang={fallbackLang(study, "title")}
          className="mt-4 max-w-[60rem] font-display text-title"
        >
          {study.title}
        </h1>
        <p
          lang={fallbackLang(study, "summary")}
          className="mt-6 max-w-[40rem] text-lead"
        >
          {study.summary}
        </p>
      </header>
      <div className="page-container">
        <CaseStudyDetails study={study} locale={locale} />
      </div>
      <div className="page-container grid grid-cols-[minmax(0,1fr)] gap-8 pt-8 pb-12 lg:grid-cols-[12.5rem_minmax(0,1fr)] lg:gap-16 lg:pt-14 lg:pb-18">
        <div className="lg:sticky lg:top-8 lg:self-start">
          <CaseStudyContents
            label={translate("contents")}
            sections={sections.map(({ id, title }) => ({ id, title }))}
          />
        </div>
        <div className="flex max-w-reading min-w-0 flex-col gap-8 lg:gap-10">
          {study.disclosure === "anonymized" && (
            <Note
              label={translate("anonymizedLabel")}
              text={translate("anonymizedText")}
            />
          )}
          {hasFallback && <FallbackNotice />}
          {sections.map(({ section, title }) => (
            <CaseStudySection
              key={section}
              study={study}
              section={section}
              title={title}
              openLabel={translate("openFigure")}
            />
          ))}
        </div>
      </div>
      {place.previous && place.next && (
        <div className="page-container pb-12 lg:pb-18">
          <CaseStudyNeighbours
            previous={place.previous}
            next={place.next}
            locale={locale}
          />
        </div>
      )}
    </article>
  );
}
