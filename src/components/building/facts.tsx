type Fact = { label: string; value: string };

/**
 * Renders the facts of the site at a glance: one column on a phone, two on a
 * tablet, three on desktop.
 * @param props The facts props.
 * @param props.label The name of the list, for screen readers.
 * @param props.facts The facts.
 * @returns The list of facts.
 */
export function BuildingFacts({
  label,
  facts,
}: {
  label: string;
  facts: Fact[];
}) {
  return (
    <dl
      aria-label={label}
      className="grid grid-cols-1 gap-x-8 border-t border-border sm:grid-cols-2 lg:grid-cols-3"
    >
      {facts.map(({ label: name, value }) => (
        <div key={name} className="border-b border-border py-4">
          <dt className="font-mono text-eyebrow tracking-[0.08em] text-text-muted uppercase">
            {name}
          </dt>
          <dd className="mt-1 text-small text-text">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
