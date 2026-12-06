import { OutboundLink } from "@/components/layout/outbound-link";
import { PROFILE } from "@/profile";

type SectionLink = { label: string; path: string };

type Section = {
  id: string;
  heading: string;
  paragraphs: string[];
  links: SectionLink[];
};

/**
 * Renders one part of the story of the site: its heading, its paragraphs, then
 * the documents and pull requests it comes from.
 * @param props The section props.
 * @param props.section The part of the story.
 * @param props.readMore The label of the links.
 * @returns The section.
 */
export function BuildingSection({
  section,
  readMore,
}: {
  section: Section;
  readMore: string;
}) {
  const headingId = `${section.id}-title`;
  const linksId = `${section.id}-links`;
  return (
    <section
      id={section.id}
      aria-labelledby={headingId}
      className="flex max-w-reading flex-col gap-4"
    >
      <h2 id={headingId} className="font-display text-heading">
        {section.heading}
      </h2>
      <div className="flex flex-col gap-4 text-body">
        {section.paragraphs.map((paragraph, index) => (
          <p key={index}>{paragraph}</p>
        ))}
      </div>
      <p
        id={linksId}
        className="mt-2 font-mono text-eyebrow tracking-[0.08em] text-text-muted uppercase"
      >
        {readMore}
      </p>
      <ul aria-labelledby={linksId} className="flex flex-col">
        {section.links.map(({ label, path }) => (
          <li key={path}>
            <OutboundLink
              href={`${PROFILE.sourceUrl}/${path}`}
              hrefLang="en"
              className="touch-target font-mono text-label text-accent color-change hover:text-text lg:pointer-fine:min-h-0 lg:pointer-fine:py-1"
            >
              {label}
            </OutboundLink>
          </li>
        ))}
      </ul>
    </section>
  );
}
