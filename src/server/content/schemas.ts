import { z } from "zod";
import {
  ASSET_KINDS,
  ASSET_MIME_TYPES,
  CASE_STUDY_SECTIONS,
  DISCLOSURES,
  LOCALES,
} from "@/server/db/schema";

export const localeSchema = z.enum(LOCALES);
export type Locale = z.infer<typeof localeSchema>;

const text = z.string().trim().min(1);
const yearMonth = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/);

/**
 * Builds the schema of the fields that came from English on a French page.
 * @param fields The fields that can fall back.
 * @returns A list of those field names.
 */
function fallbackFields<
  const FieldNames extends readonly [string, ...string[]],
>(fields: FieldNames) {
  return z.array(z.enum(fields));
}

export const CASE_STUDY_SUMMARY_FIELDS = ["title", "summary", "role"] as const;
export const CASE_STUDY_TEXT_FIELDS = [
  ...CASE_STUDY_SUMMARY_FIELDS,
  "problem",
  "myRole",
  "choices",
  "result",
  "metaDescription",
] as const;

export const caseStudySummarySchema = z.object({
  slug: text,
  disclosure: z.enum(DISCLOSURES),
  periodStart: yearMonth,
  periodEnd: yearMonth.nullable(),
  teamMin: z.int().min(1),
  teamMax: z.int().min(1),
  tags: z.array(text),
  title: text,
  summary: text.max(200),
  role: text,
  fallbackFields: fallbackFields(CASE_STUDY_SUMMARY_FIELDS),
});
export type CaseStudySummary = z.infer<typeof caseStudySummarySchema>;

export const FIGURE_TEXT_FIELDS = ["alt", "caption"] as const;

export const figureSchema = z.object({
  slug: text,
  kind: z.enum(ASSET_KINDS),
  section: z.enum(CASE_STUDY_SECTIONS),
  mimeType: z.enum(ASSET_MIME_TYPES),
  width: z.int().positive(),
  height: z.int().positive(),
  sha256: z.string().regex(/^[0-9a-f]{64}$/),
  alt: text,
  caption: text.nullable(),
  fallbackFields: fallbackFields(FIGURE_TEXT_FIELDS),
});
export type Figure = z.infer<typeof figureSchema>;

export const caseStudySchema = caseStudySummarySchema.extend({
  problem: text,
  myRole: text,
  choices: text,
  result: text,
  metaDescription: text,
  figures: z.array(figureSchema),
  fallbackFields: fallbackFields(CASE_STUDY_TEXT_FIELDS),
});
export type CaseStudy = z.infer<typeof caseStudySchema>;

export const cvSchema = z.object({
  locale: localeSchema,
  fallback: z.boolean(),
  filename: z.string().regex(/^[^/\\]+\.pdf$/),
  byteSize: z.int().positive(),
  sha256: z.string().regex(/^[0-9a-f]{64}$/),
  updatedAt: z.date(),
});
export type Cv = z.infer<typeof cvSchema>;

export const fileSchema = z.object({
  mimeType: z.string(),
  data: z.instanceof(Uint8Array),
  byteSize: z.int().positive(),
  sha256: z.string().regex(/^[0-9a-f]{64}$/),
});
export type ContentFile = z.infer<typeof fileSchema>;

export const cvFileSchema = fileSchema.extend({
  filename: cvSchema.shape.filename,
  updatedAt: z.date(),
});
export type CvFile = z.infer<typeof cvFileSchema>;
