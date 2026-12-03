import type { ReactNode } from "react";

/**
 * Renders the title of a page, a short text, and what follows it.
 * @param props The intro props.
 * @param props.title The title.
 * @param props.text The text.
 * @param props.children What follows the text, such as longer paragraphs.
 * @returns The title and the text, in the page container.
 */
export function PageIntro({
  title,
  text,
  children,
}: {
  title: string;
  text: string;
  children?: ReactNode;
}) {
  return (
    <section className="page-container py-14 lg:py-24">
      <h1 className="font-display text-title">{title}</h1>
      <p className="mt-6 max-w-reading text-lead">{text}</p>
      {children && <div className="mt-8 lg:mt-10">{children}</div>}
    </section>
  );
}
