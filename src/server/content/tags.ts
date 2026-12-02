import "server-only";

/** The tag of every content read. */
export const CONTENT_TAG = "content";
/** The tag of the CV. */
export const CV_TAG = "cv";
/** The tag of the list of case studies. */
export const CASE_STUDIES_TAG = "case-studies";

/**
 * Gives the tag of one case study.
 * @param slug The slug of the case study.
 * @returns The tag, such as "case-study:brio".
 */
export function tagOfCaseStudy(slug: string): string {
  return `case-study:${slug}`;
}

/**
 * Gives the slug of the case study a tag belongs to.
 * @param tag The tag.
 * @returns The slug, or nothing for a tag of another kind.
 */
export function slugOfCaseStudyTag(tag: string): string[] {
  const prefix = tagOfCaseStudy("");
  return tag.startsWith(prefix) ? [tag.slice(prefix.length)] : [];
}
