import "server-only";
import { existsSync, readdirSync, readFileSync, realpathSync } from "node:fs";
import {
  basename,
  dirname,
  isAbsolute,
  join,
  relative,
  resolve,
  sep,
} from "node:path";
import { parse, YAMLParseError } from "yaml";
import { z } from "zod";
import type { Locale } from "@/server/content/schemas";
import { ContentError } from "./content-error";
import {
  prepareImage,
  preparePdf,
  type PreparedImage,
  type PreparedPdf,
} from "./files";
import {
  caseStudySource,
  cvsSource,
  findDuplicates,
  profileSource,
  skillGroupsSource,
  SLUG_PATTERN,
  type AssetSource,
  type CaseStudySource,
  type CvSource,
  type ProfileSource,
  type SkillGroupSource,
} from "./source-schemas";

export const PROFILE_FILE = "profile.yaml";
export const SKILLS_FILE = "skills.yaml";
export const CV_FILE = "cv.yaml";
export const CASE_STUDIES_FOLDER = "case-studies";
export const CASE_STUDY_FILE = "case-study.yaml";

export type AssetContent = AssetSource & { image: PreparedImage };

export type CaseStudyContent = Omit<CaseStudySource, "assets"> & {
  slug: string;
  assets: AssetContent[];
};

export type CvContent = CvSource & {
  locale: Locale;
  filename: string;
  pdf: PreparedPdf;
};

/** What the content folder holds. A section is undefined when its file is absent. */
export type ContentSource = {
  profile?: ProfileSource;
  skillGroups?: SkillGroupSource[];
  caseStudies?: CaseStudyContent[];
  cvs?: CvContent[];
};

/**
 * Turns a YAML error into a message that gives the line, not the text.
 * @param error The parse error.
 * @param yamlText The text of the file, to find the line.
 * @param label The file name.
 * @returns The error to throw.
 */
function yamlError(
  error: YAMLParseError,
  yamlText: string,
  label: string,
): ContentError {
  const line = yamlText.slice(0, error.pos[0]).split("\n").length;
  return new ContentError(
    `${label}: YAML error ${error.code} at line ${line}.`,
  );
}

/**
 * Reads and validates one YAML file.
 * @param root The content folder.
 * @param path The file to read.
 * @param schema The schema the file must match.
 * @returns The validated content, or undefined when the file is absent.
 * @throws {ContentError} When the file is not valid YAML or does not match.
 */
function readYaml<Schema extends z.ZodType>(
  root: string,
  path: string,
  schema: Schema,
): z.infer<Schema> | undefined {
  if (!existsSync(path)) return undefined;
  const label = relative(root, path);
  const yamlText = readFileSync(path, "utf8");
  let parsed: unknown;
  try {
    parsed = parse(yamlText, { prettyErrors: false });
  } catch (error) {
    if (error instanceof YAMLParseError)
      throw yamlError(error, yamlText, label);
    throw error;
  }
  const result = schema.safeParse(parsed);
  if (!result.success) {
    throw new ContentError(`${label}:\n${z.prettifyError(result.error)}`);
  }
  return result.data;
}

/**
 * Finds a file referenced from a YAML file, refusing any path that leaves the
 * content folder.
 * @param root The content folder.
 * @param yamlPath The YAML file that references it.
 * @param file The path as written, relative to the YAML file.
 * @returns The absolute path, and the path to show in messages.
 * @throws {ContentError} When the path leaves the folder, through a symbolic
 * link too, or the file is absent.
 */
function resolveFile(root: string, yamlPath: string, file: string) {
  const path = resolve(dirname(yamlPath), file);
  const label = relative(root, path);
  const outside = new ContentError(
    `${relative(root, yamlPath)}: "${file}" is outside the content folder.`,
  );
  if (isOutside(root, path)) throw outside;
  if (!existsSync(path)) {
    throw new ContentError(
      `${relative(root, yamlPath)}: "${file}" is missing.`,
    );
  }
  if (isOutside(realpathSync(root), realpathSync(path))) throw outside;
  return { path, label };
}

/**
 * Tells whether a path is outside a folder.
 * @param folder The folder.
 * @param path The path to check.
 * @returns True when the path leaves the folder.
 */
function isOutside(folder: string, path: string): boolean {
  const fromFolder = relative(folder, path);
  return (
    fromFolder === ".." ||
    fromFolder.startsWith(`..${sep}`) ||
    isAbsolute(fromFolder)
  );
}

/**
 * Reads and prepares the images of a case study.
 * @param root The content folder.
 * @param yamlPath The case study file.
 * @param assets The images it lists.
 * @returns The images with their prepared files.
 */
async function readAssets(
  root: string,
  yamlPath: string,
  assets: AssetSource[],
): Promise<AssetContent[]> {
  const prepared: AssetContent[] = [];
  for (const asset of assets) {
    const { path, label } = resolveFile(root, yamlPath, asset.file);
    prepared.push({
      ...asset,
      image: await prepareImage(readFileSync(path), label),
    });
  }
  return prepared;
}

/**
 * Reads one case study folder.
 * @param root The content folder.
 * @param slug The folder name, which is the slug.
 * @returns The case study.
 * @throws {ContentError} When the folder has no case-study.yaml, or its name is
 * not a valid slug.
 */
async function readCaseStudy(
  root: string,
  slug: string,
): Promise<CaseStudyContent> {
  const yamlPath = join(root, CASE_STUDIES_FOLDER, slug, CASE_STUDY_FILE);
  const study = readYaml(root, yamlPath, caseStudySource);
  if (!study) {
    throw new ContentError(
      `${CASE_STUDIES_FOLDER}/${slug}: the folder has no ${CASE_STUDY_FILE}.`,
    );
  }
  if (!SLUG_PATTERN.test(slug)) {
    throw new ContentError(
      `${CASE_STUDIES_FOLDER}/${slug}: the folder name is the slug, so use lowercase letters, digits and hyphens.`,
    );
  }
  return {
    ...study,
    slug,
    assets: await readAssets(root, yamlPath, study.assets),
  };
}

/**
 * Reads every case study folder.
 * @param root The content folder.
 * @returns The case studies, or undefined when the folder is absent.
 * @throws {ContentError} When two images share a slug.
 */
async function readCaseStudies(
  root: string,
): Promise<CaseStudyContent[] | undefined> {
  const folder = join(root, CASE_STUDIES_FOLDER);
  if (!existsSync(folder)) return undefined;
  const slugs = readdirSync(folder, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith("."))
    .map((entry) => entry.name)
    .sort();

  const studies: CaseStudyContent[] = [];
  for (const slug of slugs) {
    studies.push(await readCaseStudy(root, slug));
  }

  const assetSlugs = studies.flatMap((study) =>
    study.assets.map((asset) => asset.slug),
  );
  const duplicates = findDuplicates(assetSlugs);
  if (duplicates.length > 0) {
    throw new ContentError(`The image slug "${duplicates[0]}" is used twice.`);
  }
  return studies;
}

/**
 * Reads the CV files.
 * @param root The content folder.
 * @returns The CVs, or undefined when cv.yaml is absent.
 */
function readCvs(root: string): CvContent[] | undefined {
  const yamlPath = join(root, CV_FILE);
  const cvs = readYaml(root, yamlPath, cvsSource);
  if (!cvs) return undefined;

  const locales = (["en", "fr"] as const).filter((locale) => cvs[locale]);
  return locales.map((locale) => {
    const cv = cvs[locale] as CvSource;
    const { path, label } = resolveFile(root, yamlPath, cv.file);
    return {
      ...cv,
      locale,
      filename: basename(path),
      pdf: preparePdf(readFileSync(path), label),
    };
  });
}

/**
 * Reads, validates and prepares the whole content folder, before anything is
 * written.
 * @param root The content folder.
 * @returns The content, section by section.
 * @throws {ContentError} When the folder is absent or something is invalid.
 */
export async function readContentSource(root: string): Promise<ContentSource> {
  if (!existsSync(root)) {
    throw new ContentError(`The content folder ${root} does not exist.`);
  }
  return {
    profile: readYaml(root, join(root, PROFILE_FILE), profileSource),
    skillGroups: readYaml(root, join(root, SKILLS_FILE), skillGroupsSource),
    caseStudies: await readCaseStudies(root),
    cvs: readCvs(root),
  };
}
