import { resolve } from "node:path";
import { eq } from "drizzle-orm";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createContentReader } from "@/server/content/reader";
import { asset, caseStudy, caseStudyTranslation } from "@/server/db/schema";
import { createTestDb } from "@/server/db/testing";
import { SAMPLE_CONTENT_DIR } from "./cli";
import { ContentError } from "./content-error";
import { importContent } from "./import-content";
import { readContentSource } from "./read-source";
import { changedTags, type ImportReport } from "./report";
import {
  createContentFolder,
  createTestContent,
  writeTestContent,
  type TestContent,
} from "./testing";

type TestDb = ReturnType<typeof createTestDb>;
let testDb: TestDb;
let contentFolder: ReturnType<typeof createContentFolder>;
let content: TestContent;

/**
 * Writes the test content to its folder, reads it and imports it.
 * @param dryRun Whether to roll everything back.
 * @returns What changed.
 */
async function runImport(dryRun = false): Promise<ImportReport> {
  await writeTestContent(contentFolder.folder, content);
  const source = await readContentSource(contentFolder.folder);
  return importContent(testDb.db, source, dryRun);
}

/**
 * Finds the change of one record in a report.
 * @param report The report.
 * @param subject The record, such as "case study named-study".
 * @returns Its change.
 */
function changeFor(report: ImportReport, subject: string) {
  return report.changes.find((change) => change.subject === subject);
}

/**
 * Gives the named case study of the test content, to change it.
 * @returns Its description.
 */
function namedSource() {
  return content.caseStudies["named-study"];
}

/**
 * Reads the stored record of the named case study.
 * @returns Its row.
 */
function namedStudy() {
  return testDb.db
    .select()
    .from(caseStudy)
    .where(eq(caseStudy.slug, "named-study"))
    .get()!;
}

/**
 * Reads the stored record of an image.
 * @param slug The slug of the image.
 * @returns Its row.
 */
function findAsset(slug: string) {
  return testDb.db.select().from(asset).where(eq(asset.slug, slug)).get()!;
}

beforeEach(() => {
  testDb = createTestDb();
  contentFolder = createContentFolder();
  content = createTestContent();
});

afterEach(() => {
  testDb.cleanup();
  contentFolder.cleanup();
});

describe("importContent", () => {
  it("creates every record, readable from the site", async () => {
    const report = await runImport();

    expect(report.changes.every((change) => change.action === "created")).toBe(
      true,
    );
    const reader = createContentReader(testDb.db);
    expect(reader.listCaseStudies("en").map((study) => study.slug)).toEqual([
      "named-study",
      "anonymized-study",
    ]);
    const french = reader.getCaseStudy("named-study", "fr");
    expect(french?.title).toBe("Étude nommée");
    expect(french?.fallbackFields).toContain("problem");
    expect(french?.figures.map((figure) => figure.slug)).toEqual([
      "named-screen",
      "named-flow",
    ]);
    expect(reader.getCv("fr")).toMatchObject({ locale: "en", fallback: true });
  });

  it("changes nothing and creates no duplicate on a second run", async () => {
    await runImport();

    const report = await runImport();

    expect(
      report.changes.every((change) => change.action === "unchanged"),
    ).toBe(true);
    expect(testDb.db.select().from(asset).all()).toHaveLength(3);
    expect(testDb.db.select().from(caseStudy).all()).toHaveLength(2);
    expect(namedStudy().version).toBe(1);
  });

  it("keeps the section of each figure, in the order of the file", async () => {
    await runImport();
    namedSource().assets!.reverse();
    await runImport();

    const figures = createContentReader(testDb.db).getCaseStudy(
      "named-study",
      "en",
    )?.figures;
    expect(figures?.map(({ slug, section }) => [slug, section])).toEqual([
      ["named-flow", "choices"],
      ["named-screen", "problem"],
    ]);
  });

  it("updates what changed and counts a new version", async () => {
    await runImport();
    namedSource().tags = ["Vue.js", "Oracle", "Docker"];
    namedSource().translations.fr!.role = "Développeur";

    const report = await runImport();

    expect(changeFor(report, "case study named-study")).toMatchObject({
      subject: "case study named-study",
      action: "updated",
      parts: ["fr translation", "tags"],
    });
    expect(namedStudy().version).toBe(2);
  });

  it("lists the cache tags of what changed only", async () => {
    await runImport();
    expect(changedTags(await runImport())).toEqual([]);

    namedSource().tags = ["Docker"];
    content.cv!.en!.status = "draft";
    expect(changedTags(await runImport()).sort()).toEqual([
      "case-studies",
      "case-study:named-study",
      "cv",
    ]);
  });

  it("writes nothing on a dry run, and reports the same changes", async () => {
    const report = await runImport(true);

    expect(changeFor(report, "case study named-study")?.action).toBe("created");
    expect(testDb.db.select().from(caseStudy).all()).toEqual([]);
  });

  it("deletes a French translation the source no longer has", async () => {
    await runImport();
    delete namedSource().translations.fr;

    const report = await runImport();

    expect(changeFor(report, "case study named-study")).toMatchObject({
      action: "updated",
      parts: ["fr translation"],
    });
    const locales = testDb.db
      .select({ locale: caseStudyTranslation.locale })
      .from(caseStudyTranslation)
      .where(eq(caseStudyTranslation.caseStudyId, namedStudy().id))
      .all();
    expect(locales).toEqual([{ locale: "en" }]);
  });

  it("keeps and reports a case study the folder no longer has", async () => {
    await runImport();
    delete content.caseStudies["anonymized-study"];

    const report = await runImport();

    expect(report.notInSource).toEqual([
      "case study anonymized-study",
      "image anonymized-flow",
    ]);
    expect(testDb.db.select().from(caseStudy).all()).toHaveLength(2);
  });

  it("leaves a section alone when its file is absent", async () => {
    await runImport();
    content.cv = undefined;

    const report = await runImport();

    expect(changeFor(report, "CV en")).toBeUndefined();
    expect(report.notInSource).toEqual([]);
    expect(createContentReader(testDb.db).getCv("en")).not.toBeNull();
  });

  it("unpublishes a case study, then publishes it again", async () => {
    await runImport();
    namedSource().status = "draft";
    namedSource().translations.en.status = "draft";
    await runImport();
    expect(namedStudy().status).toBe("draft");

    namedSource().status = "published";
    namedSource().translations.en.status = "published";
    const report = await runImport();

    expect(namedStudy().status).toBe("published");
    expect(changeFor(report, "case study named-study")?.parts).toEqual([
      "en translation",
      "published",
    ]);
  });

  it("removes the images a case study no longer lists, so it can be anonymized", async () => {
    await runImport();
    namedSource().disclosure = "anonymized";
    namedSource().assets = namedSource().assets!.filter(
      (image) => image.kind === "diagram",
    );

    const report = await runImport();

    expect(changeFor(report, "image named-screen")?.action).toBe("removed");
    expect(changeFor(report, "case study named-study")?.parts).toContain(
      "images",
    );
    expect(namedStudy().disclosure).toBe("anonymized");
    expect(
      testDb.db
        .select({ slug: asset.slug })
        .from(asset)
        .all()
        .map((row) => row.slug)
        .sort(),
    ).toEqual(["anonymized-flow", "named-flow"]);
  });

  it("keeps an image that moves to another case study", async () => {
    const firstStudy = content.caseStudies["anonymized-study"];
    firstStudy.disclosure = "named";
    await runImport();
    const before = findAsset("anonymized-flow");

    namedSource().assets!.push(...firstStudy.assets!);
    firstStudy.assets = [];
    const report = await runImport();

    const changes = report.changes.filter(
      (change) => change.subject === "image anonymized-flow",
    );
    expect(changes.map((change) => change.action)).toEqual(["updated"]);
    expect(changedTags(report).sort()).toEqual([
      "case-study:anonymized-study",
      "case-study:named-study",
    ]);
    expect(findAsset("anonymized-flow")).toMatchObject({
      id: before.id,
      caseStudyId: namedStudy().id,
    });
  });

  it("explains a refusal of the database and writes nothing", async () => {
    await runImport();
    namedSource().translations.en.title = "Changed title";
    await writeTestContent(contentFolder.folder, content);
    const source = await readContentSource(contentFolder.folder);
    const named = source.caseStudies!.find(
      (study) => study.slug === "named-study",
    )!;
    named.disclosure = "anonymized";

    expect(() => importContent(testDb.db, source, false)).toThrow(
      new ContentError(
        "An anonymized case study can only have diagrams, and the database still has a screenshot for it.",
      ),
    );
    const titles = testDb.db
      .select({ title: caseStudyTranslation.title })
      .from(caseStudyTranslation)
      .where(eq(caseStudyTranslation.caseStudyId, namedStudy().id))
      .all()
      .map((row) => row.title);
    expect(titles).toContain("Named study");
    expect(testDb.db.select().from(asset).all()).toHaveLength(3);
  });
});

describe("the committed sample content", () => {
  it("stays valid and imports without errors", async () => {
    const source = await readContentSource(resolve(SAMPLE_CONTENT_DIR));
    const report = importContent(testDb.db, source, false);
    expect(report.changes.length).toBeGreaterThan(0);
  });
});
