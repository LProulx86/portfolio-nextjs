import { describe, expect, it, vi } from "vitest";
import { llmsText, type LlmsSection } from "./llms-text";

vi.mock("server-only", () => ({}));

const SECTION: LlmsSection = {
  language: "English",
  pages: [{ title: "Home", url: "https://site.test/en", description: "Who." }],
  caseStudiesHeading: "Case studies",
  caseStudies: [
    {
      title: "Study",
      url: "https://site.test/en/work/a",
      description: "What.",
    },
  ],
};

describe("llmsText", () => {
  it("writes the name, the summary and each language", () => {
    expect(
      llmsText({ name: "Name", summary: "Summary.", sections: [SECTION] }),
    ).toBe(
      [
        "# Name",
        "",
        "> Summary.",
        "",
        "## English",
        "",
        "- [Home](https://site.test/en): Who.",
        "",
        "### Case studies",
        "",
        "- [Study](https://site.test/en/work/a): What.",
        "",
      ].join("\n"),
    );
  });

  it("leaves out the case studies heading when none is published", () => {
    const text = llmsText({
      name: "Name",
      summary: "Summary.",
      sections: [{ ...SECTION, caseStudies: [] }],
    });
    expect(text).not.toContain("### Case studies");
  });
});
