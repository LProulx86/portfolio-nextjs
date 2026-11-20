import "server-only";
import { z } from "zod";
import { ASSET_KINDS, DISCLOSURES, STATUSES } from "@/server/db/schema";

export const SLUG_PATTERN = /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/;

const text = z.string().trim().min(1);
const slug = z
  .string()
  .regex(SLUG_PATTERN, "Use lowercase letters, digits and hyphens.");
const yearMonth = z
  .string()
  .regex(/^\d{4}-(0[1-9]|1[0-2])$/, "Write the month as YYYY-MM.");
const status = z.enum(STATUSES).default("draft");
const pdfPath = text.regex(/\.pdf$/, "The CV must be a .pdf file.");

/**
 * Builds a check that a published translation has the fields it needs.
 * @param fields The fields required to publish.
 * @returns The check, for superRefine.
 */
function requiredToPublish<Translation extends { status: string }>(
  fields: readonly (keyof Translation & string)[],
) {
  return (translation: Translation, context: z.RefinementCtx) => {
    if (translation.status !== "published") return;
    for (const field of fields) {
      if (translation[field] === undefined) {
        context.addIssue({
          code: "custom",
          path: [field],
          message: "Required to publish.",
        });
      }
    }
  };
}

const profileTranslationSource = z.strictObject({
  status,
  headline: text.optional(),
  intro: text.optional(),
  about: text.optional(),
  metaDescription: text.max(160).optional(),
});

export const profileSource = z.strictObject({
  name: text,
  location: text,
  email: z.email(),
  githubUrl: z.url(),
  linkedinUrl: z.url(),
  translations: z.strictObject({
    en: profileTranslationSource.superRefine(
      requiredToPublish(["headline", "intro", "about", "metaDescription"]),
    ),
    fr: profileTranslationSource
      .superRefine(requiredToPublish(["headline"]))
      .optional(),
  }),
});
export type ProfileSource = z.infer<typeof profileSource>;

const labelSource = z.strictObject({ en: text, fr: text.optional() });
export type LabelSource = z.infer<typeof labelSource>;

const skillGroupSource = z.strictObject({
  slug,
  name: labelSource,
  skills: z.array(labelSource),
});

export const skillGroupsSource = z
  .array(skillGroupSource)
  .superRefine((groups, context) => {
    const slugs = groups.map((group) => group.slug);
    for (const duplicate of findDuplicates(slugs)) {
      context.addIssue({
        code: "custom",
        message: `The skill group slug "${duplicate}" is used twice.`,
      });
    }
  });
export type SkillGroupSource = z.infer<typeof skillGroupSource>;

const assetTranslationSource = z.strictObject({
  alt: text,
  caption: text.optional(),
});

const assetSource = z.strictObject({
  slug,
  file: text,
  kind: z.enum(ASSET_KINDS),
  translations: z.strictObject({
    en: assetTranslationSource,
    fr: assetTranslationSource.optional(),
  }),
});
export type AssetSource = z.infer<typeof assetSource>;

const caseStudyTranslationSource = z.strictObject({
  status,
  title: text.optional(),
  summary: text.max(200).optional(),
  role: text.optional(),
  problem: text.optional(),
  myRole: text.optional(),
  choices: text.optional(),
  result: text.optional(),
  metaDescription: text.optional(),
});
export type CaseStudyTranslationSource = z.infer<
  typeof caseStudyTranslationSource
>;

export const caseStudySource = z
  .strictObject({
    status,
    disclosure: z.enum(DISCLOSURES),
    position: z.int().min(0).default(0),
    periodStart: yearMonth,
    periodEnd: yearMonth.optional(),
    teamMin: z.int().min(1),
    teamMax: z.int().min(1),
    tags: z.array(text).default([]),
    translations: z.strictObject({
      en: caseStudyTranslationSource.superRefine(
        requiredToPublish([
          "title",
          "summary",
          "role",
          "problem",
          "myRole",
          "choices",
          "result",
        ]),
      ),
      fr: caseStudyTranslationSource
        .superRefine(requiredToPublish(["title", "summary"]))
        .optional(),
    }),
    assets: z.array(assetSource).default([]),
  })
  .superRefine((study, context) => {
    if (
      study.status === "published" &&
      study.translations.en.status !== "published"
    ) {
      context.addIssue({
        code: "custom",
        path: ["status"],
        message:
          "A published case study needs a published English translation.",
      });
    }
    if (study.periodEnd !== undefined && study.periodEnd < study.periodStart) {
      context.addIssue({
        code: "custom",
        path: ["periodEnd"],
        message: "The period ends before it starts.",
      });
    }
    if (study.teamMax < study.teamMin) {
      context.addIssue({
        code: "custom",
        path: ["teamMax"],
        message: "teamMax is smaller than teamMin.",
      });
    }
    if (
      study.disclosure === "anonymized" &&
      study.assets.some((asset) => asset.kind !== "diagram")
    ) {
      context.addIssue({
        code: "custom",
        path: ["assets"],
        message: "An anonymized case study can only have diagrams.",
      });
    }
  });
export type CaseStudySource = z.infer<typeof caseStudySource>;

const cvSource = z.strictObject({ status, file: pdfPath });
export type CvSource = z.infer<typeof cvSource>;

export const cvsSource = z.strictObject({
  en: cvSource.optional(),
  fr: cvSource.optional(),
});

/**
 * Lists the values that appear more than once.
 * @param values The values to check.
 * @returns Each repeated value, once.
 */
export function findDuplicates(values: string[]): string[] {
  const seen = new Set<string>();
  const repeated = new Set<string>();
  for (const value of values) {
    if (seen.has(value)) repeated.add(value);
    seen.add(value);
  }
  return [...repeated];
}
