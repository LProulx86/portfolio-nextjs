import "server-only";
import { and, asc, eq, notInArray } from "drizzle-orm";
import { CASE_STUDIES_TAG, tagOfCaseStudy } from "@/server/content/tags";
import type { Db } from "@/server/db/open";
import {
  asset,
  assetTranslation,
  caseStudy,
  caseStudyTag,
  caseStudyTranslation,
} from "@/server/db/schema";
import type { AssetContent, CaseStudyContent } from "./read-source";
import { changeOf, type Change, type ImportReport } from "./report";
import { settleRecord, syncRow, syncTranslations } from "./rows";

/**
 * Replaces the tags of a case study when the source lists different ones.
 * @param db The database to write.
 * @param caseStudyId The case study.
 * @param wanted The tags from the source, in order.
 * @returns True when the tags were replaced.
 */
function syncTags(db: Db, caseStudyId: number, wanted: string[]): boolean {
  const stored = db
    .select({ label: caseStudyTag.label })
    .from(caseStudyTag)
    .where(eq(caseStudyTag.caseStudyId, caseStudyId))
    .orderBy(asc(caseStudyTag.position), asc(caseStudyTag.id))
    .all()
    .map(({ label }) => label);
  if (stored.join("\n") === wanted.join("\n")) return false;

  db.delete(caseStudyTag)
    .where(eq(caseStudyTag.caseStudyId, caseStudyId))
    .run();
  if (wanted.length > 0) {
    db.insert(caseStudyTag)
      .values(
        wanted.map((label, position) => ({ caseStudyId, label, position })),
      )
      .run();
  }
  return true;
}

/**
 * Finds the case study an image belongs to.
 * @param db The database to read.
 * @param slug The slug of the image.
 * @returns The slug of the case study, or undefined for a new image.
 */
function findOwnerSlug(db: Db, slug: string): string | undefined {
  return db
    .select({ slug: caseStudy.slug })
    .from(asset)
    .innerJoin(caseStudy, eq(asset.caseStudyId, caseStudy.id))
    .where(eq(asset.slug, slug))
    .get()?.slug;
}

/**
 * Writes one image of a case study and its texts.
 * @param db The database to write.
 * @param caseStudyId The case study it belongs to.
 * @param studySlug The slug of that case study.
 * @param source The image from case-study.yaml, with its prepared file.
 * @returns What changed.
 */
function writeAsset(
  db: Db,
  caseStudyId: number,
  studySlug: string,
  source: AssetContent,
): Change {
  const previousSlug = findOwnerSlug(db, source.slug) ?? studySlug;
  const where = eq(asset.slug, source.slug);
  const row = syncRow(db, asset, where, {
    slug: source.slug,
    caseStudyId,
    kind: source.kind,
    section: source.section,
    position: source.position,
    ...source.image,
  });
  const { id } = db.select({ id: asset.id }).from(asset).where(where).get()!;

  const changedParts = syncTranslations(
    db,
    assetTranslation,
    (locale) =>
      and(
        eq(assetTranslation.assetId, id),
        eq(assetTranslation.locale, locale),
      )!,
    (locale) => {
      const translation = source.translations[locale];
      return translation && { assetId: id, locale, ...translation };
    },
  );
  if (row === "updated") changedParts.unshift("file or details");

  const action = settleRecord(db, asset, where, row, changedParts);
  const tags = [tagOfCaseStudy(studySlug), tagOfCaseStudy(previousSlug)];
  return changeOf(`image ${source.slug}`, action, tags, changedParts);
}

/**
 * Lists the slugs of the images of some case studies.
 * @param studies The case studies.
 * @returns The slugs.
 */
function assetSlugsOf(studies: CaseStudyContent[]): string[] {
  return studies.flatMap((study) => study.assets.map((image) => image.slug));
}

/**
 * Deletes the stored images of a case study that no case study of the source
 * lists. An anonymized case study keeps only the images it lists itself.
 * @param db The database to write.
 * @param source The case study.
 * @param studies Every case study of the source.
 * @returns The slugs of the deleted images.
 */
function removeUnlistedAssets(
  db: Db,
  source: CaseStudyContent,
  studies: CaseStudyContent[],
): string[] {
  const stored = db
    .select({ id: caseStudy.id })
    .from(caseStudy)
    .where(eq(caseStudy.slug, source.slug))
    .get();
  if (!stored) return [];

  const isAnonymized = source.disclosure === "anonymized";
  const listed = assetSlugsOf(isAnonymized ? [source] : studies);
  const unlisted = and(
    eq(asset.caseStudyId, stored.id),
    listed.length > 0 ? notInArray(asset.slug, listed) : undefined,
  );
  return db
    .delete(asset)
    .where(unlisted)
    .returning({ slug: asset.slug })
    .all()
    .map(({ slug }) => slug);
}

/**
 * Writes the main record of a case study. It stays a draft until its
 * translations are written, because the database refuses to publish a case
 * study without a published English translation.
 * @param db The database to write.
 * @param source The case study.
 * @returns What happened to the record, and whether it must be published once
 * its translations are written.
 */
function writeCaseStudyFacts(db: Db, source: CaseStudyContent) {
  const where = eq(caseStudy.slug, source.slug);
  const stored = db
    .select({ status: caseStudy.status })
    .from(caseStudy)
    .where(where)
    .get();
  const staysPublished =
    stored?.status === "published" && source.status === "published";

  const row = syncRow(db, caseStudy, where, {
    slug: source.slug,
    status: staysPublished ? "published" : "draft",
    disclosure: source.disclosure,
    position: source.position,
    periodStart: source.periodStart,
    periodEnd: source.periodEnd,
    teamMin: source.teamMin,
    teamMax: source.teamMax,
  });
  const publishAfter = source.status === "published" && !staysPublished;
  return { where, row, publishAfter };
}

/**
 * Writes one case study, its translations, tags and images, and deletes the
 * images it no longer lists before anything else.
 * @param db The database to write.
 * @param source The case study from its folder.
 * @param studies Every case study of the source.
 * @returns What changed, the case study first and then its images.
 */
function writeCaseStudy(
  db: Db,
  source: CaseStudyContent,
  studies: CaseStudyContent[],
): Change[] {
  const removedSlugs = removeUnlistedAssets(db, source, studies);
  const { where, row, publishAfter } = writeCaseStudyFacts(db, source);
  const { id } = db
    .select({ id: caseStudy.id })
    .from(caseStudy)
    .where(where)
    .get()!;

  const changedParts = syncTranslations(
    db,
    caseStudyTranslation,
    (locale) =>
      and(
        eq(caseStudyTranslation.caseStudyId, id),
        eq(caseStudyTranslation.locale, locale),
      )!,
    (locale) => {
      const translation = source.translations[locale];
      return translation && { caseStudyId: id, locale, ...translation };
    },
  );
  if (row === "updated") changedParts.unshift("details");
  if (syncTags(db, id, source.tags)) changedParts.push("tags");
  if (removedSlugs.length > 0) changedParts.push("images");
  if (publishAfter) {
    db.update(caseStudy).set({ status: "published" }).where(where).run();
    if (row !== "created") changedParts.push("published");
  }

  const action = settleRecord(db, caseStudy, where, row, changedParts);
  const ownTag = tagOfCaseStudy(source.slug);
  const assetChanges = source.assets.map((image) =>
    writeAsset(db, id, source.slug, image),
  );
  const removedChanges = removedSlugs.map((slug) =>
    changeOf(`image ${slug}`, "removed", [ownTag]),
  );
  return [
    changeOf(
      `case study ${source.slug}`,
      action,
      [ownTag, CASE_STUDIES_TAG],
      changedParts,
    ),
    ...removedChanges,
    ...assetChanges,
  ];
}

/**
 * Lists the case studies and images the database has and the source does not.
 * @param db The database to read.
 * @param studies The case studies from the source.
 * @returns Their descriptions, for the report.
 */
function findNotInSource(db: Db, studies: CaseStudyContent[]): string[] {
  const studySlugs = studies.map((study) => study.slug);
  const assetSlugs = assetSlugsOf(studies);
  const missingStudies = db
    .select({ slug: caseStudy.slug })
    .from(caseStudy)
    .where(
      studySlugs.length > 0
        ? notInArray(caseStudy.slug, studySlugs)
        : undefined,
    )
    .all()
    .map(({ slug }) => `case study ${slug}`);
  const missingImages = db
    .select({ slug: asset.slug })
    .from(asset)
    .where(
      assetSlugs.length > 0 ? notInArray(asset.slug, assetSlugs) : undefined,
    )
    .all()
    .map(({ slug }) => `image ${slug}`);
  return [...missingStudies, ...missingImages];
}

/**
 * Writes every case study of the case-studies folder.
 * @param db The database to write.
 * @param studies The case studies.
 * @returns What changed, and what the folder no longer has.
 */
export function writeCaseStudies(
  db: Db,
  studies: CaseStudyContent[],
): ImportReport {
  return {
    changes: studies.flatMap((study) => writeCaseStudy(db, study, studies)),
    notInSource: findNotInSource(db, studies),
  };
}
