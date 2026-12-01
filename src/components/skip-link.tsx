export const CONTENT_ID = "content";

/**
 * Links to the content of the page, shown when it has the focus.
 * @param props The link props.
 * @param props.label The text of the link.
 * @returns The link.
 */
export function SkipLink({ label }: { label: string }) {
  return (
    <a
      href={`#${CONTENT_ID}`}
      className="sr-only touch-target bg-accent px-4 text-on-accent focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-10 focus:inline-flex focus:px-4"
    >
      {label}
    </a>
  );
}
