import "server-only";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import sharp from "sharp";
import { stringify } from "yaml";
import type { z } from "zod";
import {
  CASE_STUDIES_FOLDER,
  CASE_STUDY_FILE,
  CV_FILE,
  PROFILE_FILE,
  SKILLS_FILE,
} from "./read-source";
import type {
  caseStudySource,
  cvsSource,
  profileSource,
  skillGroupsSource,
} from "./source-schemas";

type CaseStudyInput = z.input<typeof caseStudySource>;

/** A content folder described as data, so a test changes fields, not text. */
export type TestContent = {
  profile?: z.input<typeof profileSource>;
  skills?: z.input<typeof skillGroupsSource>;
  cv?: z.input<typeof cvsSource>;
  caseStudies: Record<string, CaseStudyInput>;
};

export const TEST_SVG = Buffer.from(
  '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="100"><rect width="300" height="100"/></svg>',
);
export const TEST_PDF = Buffer.from("%PDF-1.4\n%%EOF\n");

/**
 * Builds a complete, published English translation of a case study.
 * @param title The title of the case study.
 * @returns The translation.
 */
function englishCaseStudy(title: string) {
  return {
    status: "published" as const,
    title,
    summary: `${title} summary.`,
    role: "Developer",
    problem: "Problem text.",
    myRole: "Role text.",
    choices: "Choices text.",
    result: "Result text.",
  };
}

/**
 * Describes a content folder with every section: a profile, two skill
 * groups, a named and an anonymized case study, and an English CV.
 * @returns A new description, that the test can change.
 */
export function createTestContent(): TestContent {
  return {
    profile: {
      name: "Test Person",
      location: "Test City",
      email: "test@example.com",
      githubUrl: "https://example.com/github",
      linkedinUrl: "https://example.com/linkedin",
      translations: {
        en: {
          status: "published",
          headline: "Test headline.",
          intro: "Intro text.",
          about: "About text.",
          metaDescription: "Test description.",
        },
        fr: { status: "published", headline: "Titre de test." },
      },
    },
    skills: [
      {
        slug: "front-end",
        name: { en: "Front end", fr: "Front-end" },
        skills: [
          { en: "TypeScript" },
          { en: "Code review", fr: "Revue de code" },
        ],
      },
      {
        slug: "practices",
        name: { en: "Practices" },
        skills: [{ en: "Testing" }],
      },
    ],
    cv: { en: { status: "published", file: "cv/test-cv-en.pdf" } },
    caseStudies: {
      "named-study": {
        status: "published",
        disclosure: "named",
        position: 1,
        periodStart: "2023-01",
        periodEnd: "2024-06",
        teamMin: 2,
        teamMax: 3,
        tags: ["Vue.js", "Oracle"],
        translations: {
          en: englishCaseStudy("Named study"),
          fr: {
            status: "published",
            title: "Étude nommée",
            summary: "Résumé.",
          },
        },
        assets: [
          {
            slug: "named-screen",
            file: "screen.png",
            kind: "screenshot",
            translations: {
              en: { alt: "Screen alt." },
              fr: { alt: "Texte de la capture." },
            },
          },
          {
            slug: "named-flow",
            file: "flow.svg",
            kind: "diagram",
            translations: { en: { alt: "Flow alt.", caption: "Fig. 1" } },
          },
        ],
      },
      "anonymized-study": {
        status: "published",
        disclosure: "anonymized",
        position: 2,
        periodStart: "2024-09",
        teamMin: 3,
        teamMax: 3,
        translations: { en: englishCaseStudy("Anonymized study") },
        assets: [
          {
            slug: "anonymized-flow",
            file: "flow.svg",
            kind: "diagram",
            translations: { en: { alt: "Architecture alt." } },
          },
        ],
      },
    },
  };
}

/**
 * Creates a small PNG.
 * @returns The file.
 */
export function createTestPng(): Promise<Buffer> {
  return sharp({
    create: { width: 40, height: 20, channels: 3, background: "#336699" },
  })
    .png()
    .toBuffer();
}

/**
 * Writes a file, creating its folder.
 * @param path The file.
 * @param data Its content.
 */
function writeFile(path: string, data: string | Buffer): void {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, data);
}

/**
 * Writes a YAML file when its section is present.
 * @param path The file.
 * @param content The section, or undefined to leave the file out.
 */
function writeYaml(path: string, content: unknown): void {
  if (content !== undefined) writeFile(path, stringify(content));
}

/**
 * Writes a case study folder, with an image for each file its assets name.
 * @param folder The case study folder.
 * @param study The case study.
 */
async function writeCaseStudy(folder: string, study: CaseStudyInput) {
  writeYaml(join(folder, CASE_STUDY_FILE), study);
  for (const { file } of study.assets ?? []) {
    const data = file.endsWith(".png") ? await createTestPng() : TEST_SVG;
    writeFile(join(folder, file), data);
  }
}

/**
 * Writes a content folder from its description, replacing what it held.
 * @param folder The content folder.
 * @param content The description.
 */
export async function writeTestContent(
  folder: string,
  content: TestContent,
): Promise<void> {
  rmSync(folder, { recursive: true, force: true });
  mkdirSync(folder, { recursive: true });
  writeYaml(join(folder, PROFILE_FILE), content.profile);
  writeYaml(join(folder, SKILLS_FILE), content.skills);
  writeYaml(join(folder, CV_FILE), content.cv);
  for (const cv of Object.values(content.cv ?? {})) {
    if (cv) writeFile(join(folder, cv.file), TEST_PDF);
  }
  for (const [slug, study] of Object.entries(content.caseStudies)) {
    await writeCaseStudy(join(folder, CASE_STUDIES_FOLDER, slug), study);
  }
}

/**
 * Creates an empty temporary folder for a test's content.
 * @returns The folder, and cleanup(), to call at the end of the test.
 */
export function createContentFolder(): { folder: string; cleanup: () => void } {
  const folder = mkdtempSync(join(tmpdir(), "portfolio-content-"));

  /** Deletes the folder. */
  function cleanup() {
    rmSync(folder, { recursive: true, force: true });
  }

  return { folder, cleanup };
}
