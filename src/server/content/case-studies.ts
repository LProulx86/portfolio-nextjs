import "server-only";
import { and, asc, eq, inArray } from "drizzle-orm";
import type { Db } from "@/server/db/open";
import {
  caseStudy,
  caseStudyTag,
  caseStudyTranslation,
} from "@/server/db/schema";
import { findFigures } from "./assets";
import {
  CASE_STUDY_SUMMARY_FIELDS,
  CASE_STUDY_TEXT_FIELDS,
  caseStudySchema,
  caseStudySummarySchema,
  type CaseStudy,
  type CaseStudySummary,
  type Locale,
} from "./schemas";
import { pickTranslation, splitByLocale } from "./translations";

type CaseStudyRow = typeof caseStudy.$inferSelect;
type CaseStudyText = ReturnType<
  typeof pickTranslation<(typeof CASE_STUDY_TEXT_FIELDS)[number]>
>;

/**
 * Reads the published translations of some case studies.
 * @param db The database to read.
 * @param caseStudyIds The case studies to read the translations of.
 * @returns The English and French translations, keyed by case study id.
 */
function findPublishedTranslations(db: Db, caseStudyIds: number[]) {
  const rows = db
    .select()
    .from(caseStudyTranslation)
    .where(
      and(
        inArray(caseStudyTranslation.caseStudyId, caseStudyIds),
        eq(caseStudyTranslation.status, "published"),
      ),
    )
    .all();
  return splitByLocale(rows, (row) => row.caseStudyId);
}

/**
 * Reads the stack tags of some case studies.
 * @param db The database to read.
 * @param caseStudyIds The case studies to read the tags of.
 * @returns The tag labels in order, keyed by case study id.
 */
function findTags(db: Db, caseStudyIds: number[]): Map<number, string[]> {
  const rows = db
    .select()
    .from(caseStudyTag)
    .where(inArray(caseStudyTag.caseStudyId, caseStudyIds))
    .orderBy(asc(caseStudyTag.position), asc(caseStudyTag.id))
    .all();

  const tags = new Map<number, string[]>();
  for (const row of rows) {
    tags.set(row.caseStudyId, [
      ...(tags.get(row.caseStudyId) ?? []),
      row.label,
    ]);
  }
  return tags;
}

/**
 * Gathers the facts of a case study that do not depend on the language.
 * @param row The case study.
 * @param tags Its stack tags, in order.
 * @returns The slug, disclosure, period, team size and tags.
 */
function toFacts(row: CaseStudyRow, tags: string[]) {
  return {
    slug: row.slug,
    disclosure: row.disclosure,
    periodStart: row.periodStart,
    periodEnd: row.periodEnd,
    teamMin: row.teamMin,
    teamMax: row.teamMax,
    tags,
  };
}

/**
 * Uses the summary as the description when none is written in either
 * language. The description is then English wherever the summary is.
 * @param text The texts picked for the page.
 * @returns The texts, with a description.
 */
function withDescription(text: CaseStudyText): CaseStudyText {
  const { values, fallbackFields } = text;
  if (values.metaDescription !== null) return text;
  return {
    values: { ...values, metaDescription: values.summary },
    fallbackFields: fallbackFields.includes("summary")
      ? [...fallbackFields, "metaDescription" as const]
      : fallbackFields,
  };
}

/**
 * Lists the published case studies in one language, for the home page and
 * the index.
 * @param db The database to read.
 * @param locale The language of the page.
 * @returns The summaries, in their display order.
 */
export function listCaseStudies(db: Db, locale: Locale): CaseStudySummary[] {
  const rows = db
    .select()
    .from(caseStudy)
    .where(eq(caseStudy.status, "published"))
    .orderBy(asc(caseStudy.position), asc(caseStudy.id))
    .all();
  if (rows.length === 0) return [];

  const ids = rows.map((row) => row.id);
  const translations = findPublishedTranslations(db, ids);
  const tags = findTags(db, ids);

  return rows.flatMap((row) => {
    const english = translations.en.get(row.id);
    if (!english) return [];
    const { values, fallbackFields } = pickTranslation(
      CASE_STUDY_SUMMARY_FIELDS,
      locale,
      english,
      translations.fr.get(row.id),
    );
    return [
      caseStudySummarySchema.parse({
        ...toFacts(row, tags.get(row.id) ?? []),
        ...values,
        fallbackFields,
      }),
    ];
  });
}

/**
 * Reads one published case study in one language, with its figures.
 * @param db The database to read.
 * @param slug The slug from the URL.
 * @param locale The language of the page.
 * @returns The case study, or null when the slug is unknown or not
 * published, so the page can answer with notFound().
 */
export function getCaseStudy(
  db: Db,
  slug: string,
  locale: Locale,
): CaseStudy | null {
  const row = db
    .select()
    .from(caseStudy)
    .where(and(eq(caseStudy.slug, slug), eq(caseStudy.status, "published")))
    .get();
  if (!row) return null;

  const translations = findPublishedTranslations(db, [row.id]);
  const english = translations.en.get(row.id);
  if (!english) return null;

  const { values, fallbackFields } = withDescription(
    pickTranslation(
      CASE_STUDY_TEXT_FIELDS,
      locale,
      english,
      translations.fr.get(row.id),
    ),
  );
  return caseStudySchema.parse({
    ...toFacts(row, findTags(db, [row.id]).get(row.id) ?? []),
    ...values,
    figures: findFigures(db, row.id, locale),
    fallbackFields,
  });
}

/**
 * Lists the slugs of the published case studies.
 * @param db The database to read.
 * @returns The slugs, in their display order.
 */
export function publishedSlugs(db: Db): string[] {
  return db
    .select({ slug: caseStudy.slug })
    .from(caseStudy)
    .where(eq(caseStudy.status, "published"))
    .orderBy(asc(caseStudy.position), asc(caseStudy.id))
    .all()
    .map(({ slug }) => slug);
}
