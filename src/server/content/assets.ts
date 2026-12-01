import "server-only";
import { and, asc, eq, exists, inArray } from "drizzle-orm";
import type { Db } from "@/server/db/open";
import { asset, assetTranslation, caseStudy } from "@/server/db/schema";
import {
  FIGURE_TEXT_FIELDS,
  figureSchema,
  fileSchema,
  type ContentFile,
  type Figure,
  type Locale,
} from "./schemas";
import { pickTranslation, splitByLocale } from "./translations";

/**
 * Reads the images of a case study, without their files.
 * @param db The database to read.
 * @param caseStudyId The case study the images belong to.
 * @returns The images, in the order they were added.
 */
function findAssets(db: Db, caseStudyId: number) {
  return db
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
}

/**
 * Reads the alt texts and captions of some images.
 * @param db The database to read.
 * @param assetIds The images to read the texts of.
 * @returns The English and French texts, keyed by image id.
 */
function findTranslations(db: Db, assetIds: number[]) {
  const rows = db
    .select()
    .from(assetTranslation)
    .where(inArray(assetTranslation.assetId, assetIds))
    .all();
  return splitByLocale(rows, (row) => row.assetId);
}

/**
 * Reads the figures of a case study in one language. An image with no
 * English alt text is left out, since it could not be described.
 * @param db The database to read.
 * @param caseStudyId The case study the figures belong to.
 * @param locale The language of the page.
 * @returns The figures, with their texts and dimensions.
 */
export function findFigures(
  db: Db,
  caseStudyId: number,
  locale: Locale,
): Figure[] {
  const assets = findAssets(db, caseStudyId);
  if (assets.length === 0) return [];
  const translations = findTranslations(
    db,
    assets.map((row) => row.id),
  );

  return assets.flatMap(({ id, ...image }) => {
    const english = translations.en.get(id);
    if (!english) return [];
    const { values, fallbackFields } = pickTranslation(
      FIGURE_TEXT_FIELDS,
      locale,
      english,
      translations.fr.get(id),
    );
    return [figureSchema.parse({ ...image, ...values, fallbackFields })];
  });
}

/**
 * Reads the file of an image, for the route that serves it.
 * @param db The database to read.
 * @param slug The slug of the image.
 * @returns The file, or null when the image is unknown, has no English alt
 * text, or its case study is not published.
 */
export function getAssetFile(db: Db, slug: string): ContentFile | null {
  const file = db
    .select({
      mimeType: asset.mimeType,
      data: asset.data,
      byteSize: asset.byteSize,
      sha256: asset.sha256,
    })
    .from(asset)
    .innerJoin(caseStudy, eq(asset.caseStudyId, caseStudy.id))
    .where(
      and(
        eq(asset.slug, slug),
        eq(caseStudy.status, "published"),
        exists(
          db
            .select({ assetId: assetTranslation.assetId })
            .from(assetTranslation)
            .where(
              and(
                eq(assetTranslation.assetId, asset.id),
                eq(assetTranslation.locale, "en"),
              ),
            ),
        ),
      ),
    )
    .get();
  return file ? fileSchema.parse(file) : null;
}
