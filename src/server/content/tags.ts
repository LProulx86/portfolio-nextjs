import "server-only";

/** The tag of every content read. */
export const CONTENT_TAG = "content";
export const PROFILE_TAG = "profile";
export const SKILLS_TAG = "skills";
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
