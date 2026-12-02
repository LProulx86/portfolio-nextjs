import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/server/db/client";
import { createContentReader } from "./reader";
import type { CaseStudy, CaseStudySummary, Cv, Locale } from "./schemas";
import { CASE_STUDIES_TAG, CONTENT_TAG, CV_TAG, tagOfCaseStudy } from "./tags";

const reader = createContentReader(db);

export const { getCvFile, getAssetFile } = reader;

/**
 * Lists the published case studies, from the cache.
 * @param locale The language of the page.
 * @returns The summaries, in their display order.
 */
export async function listCaseStudies(
  locale: Locale,
): Promise<CaseStudySummary[]> {
  "use cache";
  cacheLife("max");
  cacheTag(CONTENT_TAG, CASE_STUDIES_TAG);
  return reader.listCaseStudies(locale);
}

/**
 * Reads one published case study, from the cache.
 * @param slug The slug from the URL.
 * @param locale The language of the page.
 * @returns The case study, or null when it is unknown or not published.
 */
export async function getCaseStudy(
  slug: string,
  locale: Locale,
): Promise<CaseStudy | null> {
  "use cache";
  cacheLife("max");
  cacheTag(CONTENT_TAG, tagOfCaseStudy(slug));
  return reader.getCaseStudy(slug, locale);
}

/**
 * Reads the CV to link to, from the cache.
 * @param locale The language of the page.
 * @returns The CV details, or null when no CV is published.
 */
export async function getCv(locale: Locale): Promise<Cv | null> {
  "use cache";
  cacheLife("max");
  cacheTag(CONTENT_TAG, CV_TAG);
  return reader.getCv(locale);
}

export type * from "./schemas";
export { localeSchema } from "./schemas";
export { mediaName, mediaPath, slugOfMediaName } from "./media";
export { CASE_STUDY_SECTIONS } from "@/server/db/schema";
