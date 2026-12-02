import { describe, expect, it } from "vitest";
import { CASE_STUDIES_TAG, slugOfCaseStudyTag, tagOfCaseStudy } from "./tags";

describe("slugOfCaseStudyTag", () => {
  it("gives the slug of a case study tag", () => {
    expect(slugOfCaseStudyTag(tagOfCaseStudy("brio"))).toEqual(["brio"]);
  });

  it("gives nothing for another tag", () => {
    expect(slugOfCaseStudyTag(CASE_STUDIES_TAG)).toEqual([]);
  });
});
