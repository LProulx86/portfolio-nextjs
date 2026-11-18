import { createHash } from "node:crypto";
import { eq, and } from "drizzle-orm";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  asset,
  assetTranslation,
  caseStudy,
  caseStudyTranslation,
  document,
  profile,
  profileTranslation,
  skill,
  skillGroup,
} from "./schema";
import { createTestDb } from "./testing";

type TestDb = ReturnType<typeof createTestDb>;

let testDb: TestDb;
beforeEach(() => {
  testDb = createTestDb();
});
afterEach(() => testDb.cleanup());

/**
 * Hashes a file the way the import script will.
 * @param data The file.
 * @returns Its SHA-256 hash, in hexadecimal.
 */
function sha256(data: Buffer): string {
  return createHash("sha256").update(data).digest("hex");
}

/**
 * Adds a draft case study with valid defaults.
 * @param values The values to change from the defaults.
 * @returns Its id.
 */
function addCaseStudy(
  values: Partial<typeof caseStudy.$inferInsert> = {},
): number {
  const [row] = testDb.db
    .insert(caseStudy)
    .values({
      slug: "sample",
      disclosure: "named",
      periodStart: "2024-01",
      teamMin: 2,
      teamMax: 3,
      ...values,
    })
    .returning({ id: caseStudy.id })
    .all();
  return row!.id;
}

const fullEnglish = {
  locale: "en" as const,
  title: "Sample case study",
  summary: "A sample summary.",
  role: "Developer",
  problem: "Lorem ipsum.",
  myRole: "Lorem ipsum.",
  choices: "Lorem ipsum.",
  result: "Lorem ipsum.",
};

/**
 * Adds a complete English translation to a case study.
 * @param caseStudyId The case study to translate.
 * @param status The status of the translation.
 */
function addEnglish(caseStudyId: number, status: "draft" | "published") {
  testDb.db
    .insert(caseStudyTranslation)
    .values({ caseStudyId, status, ...fullEnglish })
    .run();
}

/**
 * Publishes a case study.
 * @param caseStudyId The case study to publish.
 */
function publish(caseStudyId: number) {
  testDb.db
    .update(caseStudy)
    .set({ status: "published" })
    .where(eq(caseStudy.id, caseStudyId))
    .run();
}

/**
 * Builds a valid SVG image for a case study.
 * @param caseStudyId The case study it belongs to.
 * @param kind Diagram or screenshot.
 * @returns The values to insert.
 */
function assetValues(caseStudyId: number, kind: "diagram" | "screenshot") {
  const data = Buffer.from("<svg xmlns='http://www.w3.org/2000/svg'/>");
  return {
    slug: `${kind}-1`,
    caseStudyId,
    kind,
    mimeType: "image/svg+xml" as const,
    data,
    width: 800,
    height: 600,
    byteSize: data.length,
    sha256: sha256(data),
  };
}

describe("migrations", () => {
  it("create every table and trigger from an empty database", () => {
    const names = testDb.db.$client
      .prepare(
        "select type, name from sqlite_master where type in ('table', 'trigger') and name not like 'sqlite_%' and name not like '__drizzle%' order by type, name",
      )
      .all() as { type: string; name: string }[];

    expect(
      names
        .filter((entry) => entry.type === "table")
        .map((entry) => entry.name),
    ).toEqual([
      "asset",
      "asset_translation",
      "case_study",
      "case_study_tag",
      "case_study_translation",
      "document",
      "profile",
      "profile_translation",
      "skill",
      "skill_group",
      "skill_group_translation",
      "skill_translation",
    ]);
    expect(names.filter((entry) => entry.type === "trigger")).toHaveLength(7);
  });
});

describe("shared rules", () => {
  it("starts every item as a draft, with tracking columns", () => {
    const id = addCaseStudy();
    const row = testDb.db
      .select()
      .from(caseStudy)
      .where(eq(caseStudy.id, id))
      .get();

    expect(row?.status).toBe("draft");
    expect(row?.version).toBe(1);
    expect(row?.createdAt).toBeInstanceOf(Date);
    expect(row?.updatedAt).toBeInstanceOf(Date);
  });

  it("rejects an unknown status or locale", () => {
    const id = addCaseStudy();
    expect(() =>
      testDb.db.$client
        .prepare("update case_study set status = 'archived' where id = ?")
        .run(id),
    ).toThrow(/CHECK/);
    expect(() =>
      testDb.db.$client
        .prepare(
          "insert into case_study_translation (case_study_id, locale) values (?, 'de')",
        )
        .run(id),
    ).toThrow(/CHECK/);
  });

  it.each(["Brio", "with space", "-start", "end-", "", "café"])(
    "rejects the slug %j",
    (slug) => {
      expect(() => addCaseStudy({ slug })).toThrow(/case_study_slug/);
    },
  );

  it("keeps slugs unique", () => {
    addCaseStudy({ slug: "brio" });
    expect(() => addCaseStudy({ slug: "brio" })).toThrow(/UNIQUE/);
  });

  it("allows one translation per language", () => {
    const id = addCaseStudy();
    addEnglish(id, "draft");
    expect(() => addEnglish(id, "draft")).toThrow(/UNIQUE|PRIMARY/);
  });

  it("enforces foreign keys and deletes translations with their item", () => {
    expect(() =>
      testDb.db
        .insert(caseStudyTranslation)
        .values({ caseStudyId: 999, locale: "en" })
        .run(),
    ).toThrow(/FOREIGN KEY/);

    const id = addCaseStudy();
    addEnglish(id, "draft");
    testDb.db.delete(caseStudy).where(eq(caseStudy.id, id)).run();
    expect(testDb.db.select().from(caseStudyTranslation).all()).toHaveLength(0);
  });
});

describe("case study", () => {
  it("requires a disclosure, with no default", () => {
    expect(() =>
      testDb.db.$client
        .prepare(
          "insert into case_study (slug, period_start, team_min, team_max) values ('x', '2024-01', 1, 1)",
        )
        .run(),
    ).toThrow(/NOT NULL/);
  });

  it.each([
    [{ periodStart: "2024-13" }],
    [{ periodStart: "2024-1" }],
    [{ periodEnd: "2023-12" }],
    [{ teamMin: 0 }],
    [{ teamMin: 3, teamMax: 2 }],
  ])("rejects %j", (values) => {
    expect(() => addCaseStudy(values)).toThrow(/CHECK/);
  });

  it("accepts an ongoing project", () => {
    expect(() => addCaseStudy({ periodEnd: null })).not.toThrow();
  });
});

describe("English required to publish", () => {
  it("refuses to create a case study already published", () => {
    expect(() => addCaseStudy({ status: "published" })).toThrow(
      /case_study_requires_published_english/,
    );
  });

  it("refuses to publish without an English translation", () => {
    const id = addCaseStudy();
    expect(() => publish(id)).toThrow(/case_study_requires_published_english/);
  });

  it("refuses to publish while the English translation is a draft", () => {
    const id = addCaseStudy();
    addEnglish(id, "draft");
    expect(() => publish(id)).toThrow(/case_study_requires_published_english/);
  });

  it("refuses a French translation in place of the English one", () => {
    const id = addCaseStudy();
    testDb.db
      .insert(caseStudyTranslation)
      .values({
        caseStudyId: id,
        locale: "fr",
        status: "published",
        title: "Étude de cas",
        summary: "Résumé.",
      })
      .run();
    expect(() => publish(id)).toThrow(/case_study_requires_published_english/);
  });

  it("publishes once the English translation is published", () => {
    const id = addCaseStudy();
    addEnglish(id, "published");
    publish(id);
    const row = testDb.db
      .select()
      .from(caseStudy)
      .where(eq(caseStudy.id, id))
      .get();
    expect(row?.status).toBe("published");
  });

  it("keeps the English translation of a published case study published", () => {
    const id = addCaseStudy();
    addEnglish(id, "published");
    publish(id);
    const english = and(
      eq(caseStudyTranslation.caseStudyId, id),
      eq(caseStudyTranslation.locale, "en"),
    );

    expect(() =>
      testDb.db
        .update(caseStudyTranslation)
        .set({ status: "draft" })
        .where(english)
        .run(),
    ).toThrow(/case_study_requires_published_english/);
    expect(() =>
      testDb.db.delete(caseStudyTranslation).where(english).run(),
    ).toThrow(/case_study_requires_published_english/);

    // Deleting the case study itself still removes everything.
    testDb.db.delete(caseStudy).where(eq(caseStudy.id, id)).run();
    expect(testDb.db.select().from(caseStudyTranslation).all()).toHaveLength(0);
  });

  it("requires every English field to publish the translation", () => {
    const id = addCaseStudy();
    expect(() =>
      testDb.db
        .insert(caseStudyTranslation)
        .values({
          caseStudyId: id,
          status: "published",
          ...fullEnglish,
          result: "  ",
        })
        .run(),
    ).toThrow(/case_study_translation_required_to_publish/);
  });

  it("lets an English draft be incomplete", () => {
    const id = addCaseStudy();
    expect(() =>
      testDb.db
        .insert(caseStudyTranslation)
        .values({ caseStudyId: id, locale: "en", title: "Draft" })
        .run(),
    ).not.toThrow();
  });

  it("publishes a partial French translation, but not without its title and summary", () => {
    const id = addCaseStudy();
    expect(() =>
      testDb.db
        .insert(caseStudyTranslation)
        .values({
          caseStudyId: id,
          locale: "fr",
          status: "published",
          title: "Étude de cas",
        })
        .run(),
    ).toThrow(/case_study_translation_required_to_publish/);

    testDb.db
      .insert(caseStudyTranslation)
      .values({
        caseStudyId: id,
        locale: "fr",
        status: "published",
        title: "Étude de cas",
        summary: "Résumé.",
      })
      .run();
  });

  it("limits the summary to 200 characters", () => {
    const id = addCaseStudy();
    expect(() =>
      testDb.db
        .insert(caseStudyTranslation)
        .values({ caseStudyId: id, locale: "en", summary: "a".repeat(201) })
        .run(),
    ).toThrow(/case_study_translation_summary_length/);
  });
});

describe("profile", () => {
  const me = {
    id: 1,
    name: "Sample Person",
    location: "Québec",
    email: "sample@example.com",
    githubUrl: "https://github.com/example",
    linkedinUrl: "https://www.linkedin.com/in/example",
  };

  it("has a single row", () => {
    testDb.db.insert(profile).values(me).run();
    expect(() =>
      testDb.db
        .insert(profile)
        .values({ ...me, id: 2 })
        .run(),
    ).toThrow(/profile_single_row/);
  });

  it("requires the English texts to publish, and only the headline in French", () => {
    testDb.db.insert(profile).values(me).run();
    expect(() =>
      testDb.db
        .insert(profileTranslation)
        .values({
          profileId: 1,
          locale: "en",
          status: "published",
          headline: "Sample headline",
        })
        .run(),
    ).toThrow(/profile_translation_required_to_publish/);

    testDb.db
      .insert(profileTranslation)
      .values({
        profileId: 1,
        locale: "fr",
        status: "published",
        headline: "Titre",
      })
      .run();
  });

  it("limits the meta description to 160 characters", () => {
    testDb.db.insert(profile).values(me).run();
    expect(() =>
      testDb.db
        .insert(profileTranslation)
        .values({
          profileId: 1,
          locale: "en",
          metaDescription: "a".repeat(161),
        })
        .run(),
    ).toThrow(/meta_description_length/);
  });
});

describe("skills", () => {
  it("requires a label in every translation", () => {
    const [group] = testDb.db
      .insert(skillGroup)
      .values({ slug: "front-end" })
      .returning()
      .all();
    const [row] = testDb.db
      .insert(skill)
      .values({ skillGroupId: group!.id })
      .returning()
      .all();

    expect(() =>
      testDb.db.$client
        .prepare(
          "insert into skill_translation (skill_id, locale, label) values (?, 'en', ' ')",
        )
        .run(row!.id),
    ).toThrow(/skill_translation_label/);
  });
});

describe("asset", () => {
  it("stores the file with its size and hash", () => {
    const id = addCaseStudy();
    const [row] = testDb.db
      .insert(asset)
      .values(assetValues(id, "diagram"))
      .returning()
      .all();
    expect(Buffer.isBuffer(row?.data)).toBe(true);

    testDb.db
      .insert(assetTranslation)
      .values({ assetId: row!.id, locale: "en", alt: "A placeholder diagram." })
      .run();
  });

  it("rejects a size that does not match the file, or a bad hash", () => {
    const id = addCaseStudy();
    expect(() =>
      testDb.db
        .insert(asset)
        .values({ ...assetValues(id, "diagram"), byteSize: 1 })
        .run(),
    ).toThrow(/asset_byte_size/);
    expect(() =>
      testDb.db
        .insert(asset)
        .values({ ...assetValues(id, "diagram"), sha256: "abc" })
        .run(),
    ).toThrow(/asset_sha256/);
  });

  it("rejects images over 4000 pixels on a side", () => {
    const id = addCaseStudy();
    expect(() =>
      testDb.db
        .insert(asset)
        .values({ ...assetValues(id, "diagram"), width: 4001 })
        .run(),
    ).toThrow(/asset_dimensions/);
  });

  it("allows diagrams only on an anonymized case study", () => {
    const id = addCaseStudy({ disclosure: "anonymized" });
    expect(() =>
      testDb.db.insert(asset).values(assetValues(id, "screenshot")).run(),
    ).toThrow(/anonymized_case_study_diagrams_only/);

    const [diagram] = testDb.db
      .insert(asset)
      .values(assetValues(id, "diagram"))
      .returning()
      .all();
    expect(() =>
      testDb.db
        .update(asset)
        .set({ kind: "screenshot" })
        .where(eq(asset.id, diagram!.id))
        .run(),
    ).toThrow(/anonymized_case_study_diagrams_only/);
  });

  it("refuses to anonymize a case study that has screenshots", () => {
    const id = addCaseStudy();
    testDb.db.insert(asset).values(assetValues(id, "screenshot")).run();
    expect(() =>
      testDb.db
        .update(caseStudy)
        .set({ disclosure: "anonymized" })
        .where(eq(caseStudy.id, id))
        .run(),
    ).toThrow(/anonymized_case_study_diagrams_only/);
  });
});

describe("document", () => {
  const pdf = Buffer.from("%PDF-1.7 sample");
  const cv = {
    kind: "cv" as const,
    locale: "en" as const,
    filename: "sample-cv-en.pdf",
    data: pdf,
    byteSize: pdf.length,
    sha256: sha256(pdf),
  };

  it("keeps one CV per language", () => {
    testDb.db.insert(document).values(cv).run();
    testDb.db
      .insert(document)
      .values({ ...cv, locale: "fr", filename: "sample-cv-fr.pdf" })
      .run();
    expect(() => testDb.db.insert(document).values(cv).run()).toThrow(/UNIQUE/);
  });

  it.each(["cv.docx", ".pdf", "folder/cv.pdf"])(
    "rejects the filename %j",
    (filename) => {
      expect(() =>
        testDb.db
          .insert(document)
          .values({ ...cv, filename })
          .run(),
      ).toThrow(/document_filename/);
    },
  );
});
