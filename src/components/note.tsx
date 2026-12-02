/**
 * Renders a note on the accent tint, with a mono label.
 * @param props The note props.
 * @param props.label The label, such as "Anonymized".
 * @param props.text The text of the note.
 * @param props.className The classes that place the note.
 * @returns The note.
 */
export function Note({
  label,
  text,
  className,
}: {
  label: string;
  text: string;
  className?: string;
}) {
  return (
    <aside className={`bg-accent-tint px-5 py-4 ${className ?? ""}`}>
      <p className="font-mono text-eyebrow tracking-[0.08em] text-accent uppercase">
        {label}
      </p>
      <p className="mt-1 text-small">{text}</p>
    </aside>
  );
}
