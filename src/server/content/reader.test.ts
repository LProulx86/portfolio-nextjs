import { createHash } from "node:crypto";
import { eq } from "drizzle-orm";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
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
import { createTestDb } from "@/server/db/testing";
import { createContentReader, type ContentReader } from "./reader";

type TestDb = ReturnType<typeof createTestDb>;
let testDb: TestDb;
let content: ContentReader;

/**
 * Hashes a file the way the import script will.
 * @param data The file.
 * @returns Its SHA-256 hash, in hexadecimal.
 */
function sha256(data: Buffer): string {
  return createHash("sha256").update(data).digest("hex");
}

/**
 * Builds a complete, published English translation of a case study.
 * @param title The title of the case study.
 * @returns The translation values.
 */
function english(title: string) {
  return {
    locale: "en" as const,
    status: "published" as const,
    title,
    summary: `${title}, in one sentence.`,
    role: "Sample role",
    problem: "Lorem ipsum problem.",
    myRole: "Lorem ipsum role.",
    choices: "Lorem ipsum choices.",
    result: "Lorem ipsum result.",
  };
}

/**
 * Adds a draft case study.
 * @param slug Its slug.
 * @param position Its display order.
 * @param disclosure Whether it is named or anonymized.
 * @returns Its id.
 */
function addCaseStudy(
  slug: string,
  position: number,
  disclosure: "named" | "anonymized" = "named",
) {
  const [row] = testDb.db
    .insert(caseStudy)
    .values({
      slug,
      disclosure,
      periodStart: "2023-04",
      periodEnd: null,
      teamMin: 2,
      teamMax: 3,
      position,
    })
    .returning()
    .all();
  return row!.id;
}

/**
 * Publishes a case study.
 * @param id The case study to publish.
 */
function publish(id: number) {
  testDb.db
    .update(caseStudy)
    .set({ status: "published" })
    .where(eq(caseStudy.id, id))
    .run();
}

/**
 * Adds an SVG image to a case study.
 * @param caseStudyId The case study it belongs to.
 * @param slug Its slug.
 * @param kind Diagram or screenshot.
 * @returns Its id.
 */
function addAsset(
  caseStudyId: number,
  slug: string,
  kind: "diagram" | "screenshot",
) {
  const data = Buffer.from(
    `<svg xmlns='http://www.w3.org/2000/svg' id='${slug}'/>`,
  );
  const [row] = testDb.db
    .insert(asset)
    .values({
      slug,
      caseStudyId,
      kind,
      mimeType: "image/svg+xml",
      data,
      width: 800,
      height: 600,
      byteSize: data.length,
      sha256: sha256(data),
    })
    .returning()
    .all();
  return row!.id;
}

/**
 * Adds the profile with a published English translation and a French one.
 * @param frenchStatus The status of the French translation.
 */
function addProfile(frenchStatus: "draft" | "published" = "published") {
  testDb.db
    .insert(profile)
    .values({
      id: 1,
      name: "Sample Person",
      location: "Sample City",
      email: "sample@example.com",
      githubUrl: "https://github.com/example",
      linkedinUrl: "https://www.linkedin.com/in/example",
    })
    .run();
  testDb.db
    .insert(profileTranslation)
    .values([
      {
        profileId: 1,
        locale: "en",
        status: "published",
        headline: "Sample headline",
        intro: "Lorem ipsum intro.",
        about: "Lorem ipsum about.",
        metaDescription: "Sample description.",
      },
      {
        profileId: 1,
        locale: "fr",
        status: frenchStatus,
        headline: "Titre d'exemple",
        intro: "Introduction d'exemple.",
      },
    ])
    .run();
}

beforeEach(() => {
  testDb = createTestDb();
  content = createContentReader(testDb.db);
});
afterEach(() => testDb.cleanup());

describe("getProfile", () => {
  it("returns nothing until the English translation is published", () => {
    expect(content.getProfile("en")).toBeNull();
  });

  it("returns the English profile with no fallback", () => {
    addProfile();
    expect(content.getProfile("en")).toMatchObject({
      name: "Sample Person",
      headline: "Sample headline",
      fallbackFields: [],
    });
  });

  it("falls back to English one field at a time", () => {
    addProfile();
    expect(content.getProfile("fr")).toMatchObject({
      headline: "Titre d'exemple",
      intro: "Introduction d'exemple.",
      about: "Lorem ipsum about.",
      metaDescription: "Sample description.",
      fallbackFields: ["about", "metaDescription"],
    });
  });

  it("falls back entirely while the French translation is a draft", () => {
    addProfile("draft");
    expect(content.getProfile("fr")).toMatchObject({
      headline: "Sample headline",
      fallbackFields: ["headline", "intro", "about", "metaDescription"],
    });
  });
});

describe("case studies", () => {
  let named: number;

  beforeEach(() => {
    named = addCaseStudy("sample-named", 2);
    testDb.db
      .insert(caseStudyTranslation)
      .values([
        { caseStudyId: named, ...english("Sample named") },
        {
          caseStudyId: named,
          locale: "fr",
          status: "published",
          title: "Exemple nommé",
          summary: "Exemple nommé, en une phrase.",
          problem: "Problème d'exemple.",
        },
      ])
      .run();
    testDb.db
      .insert(caseStudyTag)
      .values([
        { caseStudyId: named, label: "TypeScript", position: 2 },
        { caseStudyId: named, label: "Vue.js", position: 1 },
      ])
      .run();
    publish(named);

    const anonymized = addCaseStudy("sample-anonymized", 1, "anonymized");
    testDb.db
      .insert(caseStudyTranslation)
      .values({ caseStudyId: anonymized, ...english("Sample anonymized") })
      .run();
    publish(anonymized);

    // A draft, with a published English translation, stays hidden.
    const draft = addCaseStudy("sample-draft", 0);
    testDb.db
      .insert(caseStudyTranslation)
      .values({ caseStudyId: draft, ...english("Sample draft") })
      .run();
  });

  it("lists published case studies only, in order", () => {
    const list = content.listCaseStudies("en");
    expect(list.map((item) => item.slug)).toEqual([
      "sample-anonymized",
      "sample-named",
    ]);
    expect(list[1]).toMatchObject({
      title: "Sample named",
      tags: ["Vue.js", "TypeScript"],
      periodEnd: null,
      fallbackFields: [],
    });
  });

  it("lists French summaries with their fallbacks", () => {
    const [anonymized, named] = content.listCaseStudies("fr");
    expect(named).toMatchObject({
      title: "Exemple nommé",
      role: "Sample role",
      fallbackFields: ["role"],
    });
    expect(anonymized?.fallbackFields).toEqual(["title", "summary", "role"]);
  });

  it("returns nothing for an unknown slug or a draft", () => {
    expect(content.getCaseStudy("unknown", "en")).toBeNull();
    expect(content.getCaseStudy("sample-draft", "en")).toBeNull();
  });

  it("returns a French case study, field by field", () => {
    const study = content.getCaseStudy("sample-named", "fr");
    expect(study).toMatchObject({
      title: "Exemple nommé",
      problem: "Problème d'exemple.",
      myRole: "Lorem ipsum role.",
      // No description in either language: the French summary stands in.
      metaDescription: "Exemple nommé, en une phrase.",
    });
    expect(study?.fallbackFields).toEqual([
      "role",
      "myRole",
      "choices",
      "result",
    ]);
  });

  it("marks the description as English when the summary is", () => {
    const study = content.getCaseStudy("sample-anonymized", "fr");
    expect(study?.metaDescription).toBe("Sample anonymized, in one sentence.");
    expect(study?.fallbackFields).toContain("metaDescription");
  });

  it("returns the figures with their texts, without the files", () => {
    const diagram = addAsset(named, "sample-diagram", "diagram");
    addAsset(named, "sample-undescribed", "diagram");
    testDb.db
      .insert(assetTranslation)
      .values([
        {
          assetId: diagram,
          locale: "en",
          alt: "A placeholder diagram.",
          caption: "Fig. 1 · Sample.",
        },
        { assetId: diagram, locale: "fr", alt: "Un diagramme d'exemple." },
      ])
      .run();

    const [figure, ...others] =
      content.getCaseStudy("sample-named", "fr")?.figures ?? [];
    // The asset with no English alt text is left out.
    expect(others).toHaveLength(0);
    expect(figure).toMatchObject({
      slug: "sample-diagram",
      width: 800,
      alt: "Un diagramme d'exemple.",
      caption: "Fig. 1 · Sample.",
      fallbackFields: ["caption"],
    });
    expect(figure).not.toHaveProperty("data");
  });
});

describe("getAssetFile", () => {
  it("serves an image once its case study is published and it has an English alt text", () => {
    const id = addCaseStudy("sample", 0);
    const diagram = addAsset(id, "sample-diagram", "diagram");
    expect(content.getAssetFile("sample-diagram")).toBeNull();

    testDb.db
      .insert(caseStudyTranslation)
      .values({ caseStudyId: id, ...english("Sample") })
      .run();
    publish(id);

    expect(content.getAssetFile("sample-diagram")).toBeNull();

    testDb.db
      .insert(assetTranslation)
      .values({ assetId: diagram, locale: "en", alt: "A sample diagram." })
      .run();

    const file = content.getAssetFile("sample-diagram");
    expect(file?.mimeType).toBe("image/svg+xml");
    expect(file?.byteSize).toBe(file?.data.length);
    expect(content.getAssetFile("unknown")).toBeNull();
  });

  it("does not serve an image with only a French alt text", () => {
    const id = addCaseStudy("sample", 0);
    const diagram = addAsset(id, "sample-diagram", "diagram");
    testDb.db
      .insert(caseStudyTranslation)
      .values({ caseStudyId: id, ...english("Sample") })
      .run();
    publish(id);
    testDb.db
      .insert(assetTranslation)
      .values({ assetId: diagram, locale: "fr", alt: "Un diagramme." })
      .run();

    expect(content.getAssetFile("sample-diagram")).toBeNull();
  });
});

describe("getSkills", () => {
  beforeEach(() => {
    const [front] = testDb.db
      .insert(skillGroup)
      .values([
        { slug: "ways-of-working", position: 2 },
        { slug: "front-end", position: 1 },
        { slug: "untitled", position: 3 },
      ])
      .returning()
      .all();
    // Group ids follow insertion: 1 ways-of-working, 2 front-end, 3 untitled.
    expect(front?.slug).toBe("ways-of-working");
    testDb.db
      .insert(skillGroupTranslation)
      .values([
        { skillGroupId: 1, locale: "en", name: "Ways of working" },
        { skillGroupId: 1, locale: "fr", name: "Façons de travailler" },
        { skillGroupId: 2, locale: "en", name: "Front end" },
        // Group 3 has a French name only, so it is left out.
        { skillGroupId: 3, locale: "fr", name: "Sans titre" },
      ])
      .run();
    testDb.db
      .insert(skill)
      .values([
        { skillGroupId: 1, position: 1 },
        { skillGroupId: 2, position: 2 },
        { skillGroupId: 2, position: 1 },
      ])
      .run();
    testDb.db
      .insert(skillTranslation)
      .values([
        { skillId: 1, locale: "en", label: "Code review" },
        { skillId: 1, locale: "fr", label: "Revue de code" },
        { skillId: 2, locale: "en", label: "TypeScript" },
        { skillId: 3, locale: "en", label: "Vue.js" },
      ])
      .run();
  });

  it("stays hidden until the profile is published", () => {
    expect(content.getSkills("en")).toEqual([]);
  });

  it("returns groups and skills in order, with French fallbacks", () => {
    addProfile();
    expect(content.getSkills("fr")).toEqual([
      {
        slug: "front-end",
        name: "Front end",
        fallbackFields: ["name"],
        skills: [
          { label: "Vue.js", fallbackFields: ["label"] },
          { label: "TypeScript", fallbackFields: ["label"] },
        ],
      },
      {
        slug: "ways-of-working",
        name: "Façons de travailler",
        fallbackFields: [],
        skills: [{ label: "Revue de code", fallbackFields: [] }],
      },
    ]);
  });
});

describe("CV", () => {
  /**
   * Builds a fake PDF file.
   * @param text The text inside it.
   * @returns The file.
   */
  function pdf(text: string): Buffer {
    return Buffer.from(`%PDF-1.7 ${text}`);
  }

  /**
   * Adds a CV in one language.
   * @param locale Its language.
   * @param status Its status.
   */
  function addCv(locale: "en" | "fr", status: "draft" | "published") {
    const data = pdf(locale);
    testDb.db
      .insert(document)
      .values({
        kind: "cv",
        locale,
        status,
        filename: `sample-cv-${locale}.pdf`,
        data,
        byteSize: data.length,
        sha256: sha256(data),
      })
      .run();
  }

  it("returns nothing without a published CV", () => {
    addCv("en", "draft");
    expect(content.getCv("en")).toBeNull();
    expect(content.getCv("fr")).toBeNull();
  });

  it("falls back to the English CV while the French one is missing", () => {
    addCv("en", "published");
    addCv("fr", "draft");
    expect(content.getCv("fr")).toMatchObject({
      locale: "en",
      fallback: true,
      filename: "sample-cv-en.pdf",
    });
    expect(content.getCv("en")?.updatedAt).toBeInstanceOf(Date);
  });

  it("returns the French CV and its file once published", () => {
    addCv("en", "published");
    addCv("fr", "published");
    expect(content.getCv("fr")).toMatchObject({
      locale: "fr",
      fallback: false,
    });

    const file = content.getCvFile("fr");
    expect(file?.mimeType).toBe("application/pdf");
    expect(Buffer.from(file!.data).toString()).toBe("%PDF-1.7 fr");
  });
});
