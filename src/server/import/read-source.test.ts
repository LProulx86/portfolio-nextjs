import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { CV_FILE, readContentSource } from "./read-source";
import {
  createContentFolder,
  createTestContent,
  writeTestContent,
  type TestContent,
} from "./testing";

let contentFolder: ReturnType<typeof createContentFolder>;
let content: TestContent;

/**
 * Writes the test content to its folder and reads it.
 * @returns The content source.
 */
async function readTestContent() {
  await writeTestContent(contentFolder.folder, content);
  return readContentSource(contentFolder.folder);
}

/**
 * Gives the named case study of the test content, to change it.
 * @returns Its description.
 */
function namedSource() {
  return content.caseStudies["named-study"];
}

beforeEach(() => {
  contentFolder = createContentFolder();
  content = createTestContent();
});

afterEach(() => {
  contentFolder.cleanup();
});

describe("readContentSource", () => {
  it("reads every section", async () => {
    const source = await readTestContent();
    expect(source.caseStudies?.map((study) => study.slug)).toEqual([
      "anonymized-study",
      "named-study",
    ]);
    expect(source.cvs?.map((cv) => cv.filename)).toEqual(["test-cv-en.pdf"]);
  });

  it("leaves out a section whose file is absent", async () => {
    content.cv = undefined;
    content.caseStudies = {};
    const source = await readTestContent();
    expect(source.cvs).toBeUndefined();
    expect(source.caseStudies).toBeUndefined();
  });

  it("gives the line of a YAML error, without the text", async () => {
    await writeTestContent(contentFolder.folder, content);
    writeFileSync(
      join(contentFolder.folder, CV_FILE),
      "en:\n  file: [Secret text\n",
    );
    const error = await readContentSource(contentFolder.folder).catch(
      (caught) => caught,
    );
    expect(error.message).toMatch(/^cv\.yaml: YAML error \w+ at line \d+\.$/);
    expect(error.message).not.toContain("Secret");
  });

  it("refuses a YAML file it does not read, such as profile.yaml", async () => {
    await writeTestContent(contentFolder.folder, content);
    writeFileSync(join(contentFolder.folder, "profile.yaml"), "name: Test\n");
    await expect(readContentSource(contentFolder.folder)).rejects.toThrow(
      /^profile\.yaml is not a content file\./,
    );
  });

  it("names the field that does not match the schema", async () => {
    namedSource().periodStart = "2023-13";
    await expect(readTestContent()).rejects.toThrow(/at periodStart/);
  });

  it("refuses a field the format does not have", async () => {
    Object.assign(namedSource(), { phone: "555" });
    await expect(readTestContent()).rejects.toThrow(
      /Unrecognized key: "phone"/,
    );
  });

  it("requires the English fields of a published translation", async () => {
    delete namedSource().translations.en.role;
    await expect(readTestContent()).rejects.toThrow(
      /Required to publish\.\n {2}→ at translations\.en\.role/,
    );
  });

  it("refuses a published case study whose English translation is a draft", async () => {
    namedSource().translations.en.status = "draft";
    await expect(readTestContent()).rejects.toThrow(
      "A published case study needs a published English translation.",
    );
  });

  it("refuses a screenshot on an anonymized case study", async () => {
    namedSource().disclosure = "anonymized";
    await expect(readTestContent()).rejects.toThrow(
      "An anonymized case study can only have diagrams.",
    );
  });

  it("refuses a missing file", async () => {
    await writeTestContent(contentFolder.folder, content);
    rmSync(join(contentFolder.folder, "case-studies/named-study/flow.svg"));
    await expect(readContentSource(contentFolder.folder)).rejects.toThrow(
      /"flow\.svg" is missing/,
    );
  });

  it("refuses two images with the same slug", async () => {
    content.caseStudies["anonymized-study"].assets![0].slug = "named-flow";
    await expect(readTestContent()).rejects.toThrow(
      'The image slug "named-flow" is used twice.',
    );
  });

  it("refuses a case study folder without case-study.yaml", async () => {
    await writeTestContent(contentFolder.folder, content);
    mkdirSync(join(contentFolder.folder, "case-studies/typo-study"));
    writeFileSync(
      join(contentFolder.folder, "case-studies/typo-study/case-study.yml"),
      "status: draft\n",
    );
    await expect(readContentSource(contentFolder.folder)).rejects.toThrow(
      "case-studies/typo-study: the folder has no case-study.yaml.",
    );
  });

  it("refuses a CV whose extension is not a lowercase .pdf", async () => {
    content.cv!.en!.file = "cv/test-cv-en.PDF";
    await expect(readTestContent()).rejects.toThrow(
      "The CV must be a .pdf file.",
    );
  });

  it("refuses a case study folder whose name is not a slug", async () => {
    content.caseStudies["Named_Study"] = namedSource();
    delete content.caseStudies["named-study"];
    await expect(readTestContent()).rejects.toThrow(
      /the folder name is the slug/,
    );
  });
});
