import "server-only";
import { and, asc, eq, inArray } from "drizzle-orm";
import type { Db } from "@/server/db/open";
import {
  asset,
  assetTranslation,
  caseStudy,
  caseStudyTag,
  caseStudyTranslation,
  document,
  profile,
  profileTranslation,
  skill,
  skillGroup,
  skillGroupTranslation,
  skillTranslation,
} from "@/server/db/schema";
import { pickTranslation } from "./fallback";
import {
  CASE_STUDY_SUMMARY_FIELDS,
  CASE_STUDY_TEXT_FIELDS,
  FIGURE_TEXT_FIELDS,
  PROFILE_TEXT_FIELDS,
  caseStudySchema,
  caseStudySummarySchema,
  cvSchema,
  figureSchema,
  fileSchema,
  type CaseStudy,
  type CaseStudySummary,
  type ContentFile,
  type Cv,
  type Figure,
  type Locale,
  type Profile,
  profileSchema,
  type SkillGroup,
  skillGroupSchema,
} from "./schemas";

function byLocale<TranslationRow extends { locale: Locale }>(
  rows: TranslationRow[],
  idOf: (row: TranslationRow) => number,
) {
  const en = new Map<number, TranslationRow>();
  const fr = new Map<number, TranslationRow>();
  for (const row of rows) (row.locale === "en" ? en : fr).set(idOf(row), row);
  return { en, fr };
}

export function createContentReader(db: Db) {
  function publishedCaseStudyTranslations(ids: number[]) {
    if (ids.length === 0) return { en: new Map(), fr: new Map() };
    const rows = db
      .select()
      .from(caseStudyTranslation)
      .where(
        and(
          inArray(caseStudyTranslation.caseStudyId, ids),
          eq(caseStudyTranslation.status, "published"),
        ),
      )
      .all();
    return byLocale(rows, (row) => row.caseStudyId);
  }

  function tagsOf(ids: number[]) {
    const tags = new Map<number, string[]>();
    if (ids.length === 0) return tags;
    const rows = db
      .select()
      .from(caseStudyTag)
      .where(inArray(caseStudyTag.caseStudyId, ids))
      .orderBy(asc(caseStudyTag.position), asc(caseStudyTag.id))
      .all();
    for (const row of rows) {
      tags.set(row.caseStudyId, [
        ...(tags.get(row.caseStudyId) ?? []),
        row.label,
      ]);
    }
    return tags;
  }

  function figuresOf(caseStudyId: number, locale: Locale): Figure[] {
    const rows = db
      .select({
        id: asset.id,
        slug: asset.slug,
        kind: asset.kind,
        mimeType: asset.mimeType,
        width: asset.width,
        height: asset.height,
        sha256: asset.sha256,
      })
      .from(asset)
      .where(eq(asset.caseStudyId, caseStudyId))
      .orderBy(asc(asset.id))
      .all();
    if (rows.length === 0) return [];

    const translations = byLocale(
      db
        .select()
        .from(assetTranslation)
        .where(
          inArray(
            assetTranslation.assetId,
            rows.map((row) => row.id),
          ),
        )
        .all(),
      (row) => row.assetId,
    );

    return rows.flatMap(({ id, ...row }) => {
      const english = translations.en.get(id);
      if (!english) return [];
      const { values, fallbackFields } = pickTranslation(
        FIGURE_TEXT_FIELDS,
        locale,
        english,
        translations.fr.get(id),
      );
      return [figureSchema.parse({ ...row, ...values, fallbackFields })];
    });
  }

  function getProfile(locale: Locale): Profile | null {
    const me = db.select().from(profile).where(eq(profile.id, 1)).get();
    if (!me) return null;

    const translations = byLocale(
      db
        .select()
        .from(profileTranslation)
        .where(
          and(
            eq(profileTranslation.profileId, me.id),
            eq(profileTranslation.status, "published"),
          ),
        )
        .all(),
      (row) => row.profileId,
    );
    const english = translations.en.get(me.id);
    if (!english) return null;

    const { values, fallbackFields } = pickTranslation(
      PROFILE_TEXT_FIELDS,
      locale,
      english,
      translations.fr.get(me.id),
    );
    return profileSchema.parse({
      name: me.name,
      location: me.location,
      email: me.email,
      githubUrl: me.githubUrl,
      linkedinUrl: me.linkedinUrl,
      ...values,
      fallbackFields,
    });
  }

  function listCaseStudies(locale: Locale): CaseStudySummary[] {
    const rows = db
      .select()
      .from(caseStudy)
      .where(eq(caseStudy.status, "published"))
      .orderBy(asc(caseStudy.position), asc(caseStudy.id))
      .all();
    const ids = rows.map((row) => row.id);
    const translations = publishedCaseStudyTranslations(ids);
    const tags = tagsOf(ids);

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
          slug: row.slug,
          disclosure: row.disclosure,
          periodStart: row.periodStart,
          periodEnd: row.periodEnd,
          teamMin: row.teamMin,
          teamMax: row.teamMax,
          tags: tags.get(row.id) ?? [],
          ...values,
          fallbackFields,
        }),
      ];
    });
  }

  function getCaseStudy(slug: string, locale: Locale): CaseStudy | null {
    const row = db
      .select()
      .from(caseStudy)
      .where(and(eq(caseStudy.slug, slug), eq(caseStudy.status, "published")))
      .get();
    if (!row) return null;

    const translations = publishedCaseStudyTranslations([row.id]);
    const english = translations.en.get(row.id);
    if (!english) return null;

    const { values, fallbackFields } = pickTranslation(
      CASE_STUDY_TEXT_FIELDS,
      locale,
      english,
      translations.fr.get(row.id),
    );
    if (values.metaDescription === null) {
      values.metaDescription = values.summary;
      if (fallbackFields.includes("summary")) {
        fallbackFields.push("metaDescription");
      }
    }

    return caseStudySchema.parse({
      slug: row.slug,
      disclosure: row.disclosure,
      periodStart: row.periodStart,
      periodEnd: row.periodEnd,
      teamMin: row.teamMin,
      teamMax: row.teamMax,
      tags: tagsOf([row.id]).get(row.id) ?? [],
      ...values,
      figures: figuresOf(row.id, locale),
      fallbackFields,
    });
  }

  function getSkills(locale: Locale): SkillGroup[] {
    if (!getProfile("en")) return [];

    const groups = db
      .select()
      .from(skillGroup)
      .orderBy(asc(skillGroup.position), asc(skillGroup.id))
      .all();
    if (groups.length === 0) return [];

    const groupNames = byLocale(
      db.select().from(skillGroupTranslation).all(),
      (row) => row.skillGroupId,
    );
    const skills = db
      .select()
      .from(skill)
      .orderBy(asc(skill.position), asc(skill.id))
      .all();
    const labels = byLocale(
      db.select().from(skillTranslation).all(),
      (row) => row.skillId,
    );

    return groups.flatMap((group) => {
      const english = groupNames.en.get(group.id);
      if (!english) return [];
      const name = pickTranslation(
        ["name"],
        locale,
        english,
        groupNames.fr.get(group.id),
      );

      const items = skills
        .filter((item) => item.skillGroupId === group.id)
        .flatMap((item) => {
          const label = labels.en.get(item.id);
          if (!label) return [];
          const picked = pickTranslation(
            ["label"],
            locale,
            label,
            labels.fr.get(item.id),
          );
          return [{ ...picked.values, fallbackFields: picked.fallbackFields }];
        });

      return [
        skillGroupSchema.parse({
          slug: group.slug,
          ...name.values,
          skills: items,
          fallbackFields: name.fallbackFields,
        }),
      ];
    });
  }

  function publishedCv(locale: Locale) {
    return db
      .select()
      .from(document)
      .where(
        and(
          eq(document.kind, "cv"),
          eq(document.locale, locale),
          eq(document.status, "published"),
        ),
      )
      .get();
  }

  function findCv(locale: Locale) {
    const own = publishedCv(locale);
    if (own) return { row: own, fallback: false };
    if (locale === "en") return null;
    const english = publishedCv("en");
    return english ? { row: english, fallback: true } : null;
  }

  function getCv(locale: Locale): Cv | null {
    const found = findCv(locale);
    if (!found) return null;
    const { row, fallback } = found;
    return cvSchema.parse({
      locale: row.locale,
      fallback,
      filename: row.filename,
      byteSize: row.byteSize,
      sha256: row.sha256,
      updatedAt: row.updatedAt,
    });
  }

  function getCvFile(locale: Locale): ContentFile | null {
    const found = findCv(locale);
    if (!found) return null;
    return fileSchema.parse({
      mimeType: "application/pdf",
      data: found.row.data,
      byteSize: found.row.byteSize,
      sha256: found.row.sha256,
    });
  }

  function getAssetFile(slug: string): ContentFile | null {
    const row = db
      .select({
        mimeType: asset.mimeType,
        data: asset.data,
        byteSize: asset.byteSize,
        sha256: asset.sha256,
      })
      .from(asset)
      .innerJoin(caseStudy, eq(asset.caseStudyId, caseStudy.id))
      .where(and(eq(asset.slug, slug), eq(caseStudy.status, "published")))
      .get();
    return row ? fileSchema.parse(row) : null;
  }

  return {
    getProfile,
    listCaseStudies,
    getCaseStudy,
    getSkills,
    getCv,
    getCvFile,
    getAssetFile,
  };
}

export type ContentReader = ReturnType<typeof createContentReader>;
