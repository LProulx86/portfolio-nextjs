import "server-only";

export type LlmsLink = { title: string; url: string; description: string };

export type LlmsSection = {
  language: string;
  pages: LlmsLink[];
  caseStudiesHeading: string;
  caseStudies: LlmsLink[];
};

/**
 * Writes one link of a list.
 * @param link The link.
 * @returns The Markdown line.
 */
function linkLine(link: LlmsLink): string {
  return `- [${link.title}](${link.url}): ${link.description}`;
}

/**
 * Writes the part of one language: its pages, then its case studies.
 * @param section The language and its links.
 * @returns The Markdown lines.
 */
function sectionLines(section: LlmsSection): string[] {
  const lines = [`## ${section.language}`, "", ...section.pages.map(linkLine)];
  if (section.caseStudies.length > 0) {
    lines.push(
      "",
      `### ${section.caseStudiesHeading}`,
      "",
      ...section.caseStudies.map(linkLine),
    );
  }
  return lines;
}

/**
 * Writes llms.txt: a Markdown summary of the site for AI tools, in the format
 * of llmstxt.org.
 * @param props The summary.
 * @param props.name The name of the site.
 * @param props.summary One sentence on who I am.
 * @param props.sections One part per language.
 * @returns The Markdown text.
 */
export function llmsText({
  name,
  summary,
  sections,
}: {
  name: string;
  summary: string;
  sections: LlmsSection[];
}): string {
  const parts = sections.map((section) => sectionLines(section).join("\n"));
  return [`# ${name}`, `> ${summary}`, ...parts].join("\n\n") + "\n";
}
