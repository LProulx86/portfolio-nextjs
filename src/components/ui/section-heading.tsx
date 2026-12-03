/**
 * Renders the heading of a section: a mono label and a count, over an accent
 * rule.
 * @param props The heading props.
 * @param props.id The id of the heading, for the section to name it.
 * @param props.label The label.
 * @param props.count The count, such as "3 projects", when the section has one.
 * @returns The heading.
 */
export function SectionHeading({
  id,
  label,
  count,
}: {
  id: string;
  label: string;
  count?: string;
}) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b-2 border-accent pb-4 font-mono text-label lg:pb-10">
      <h2 id={id} className="tracking-[0.08em] text-accent uppercase">
        {label}
      </h2>
      {count && <p className="text-text-muted">{count}</p>}
    </div>
  );
}
