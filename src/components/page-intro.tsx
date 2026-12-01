/**
 * Renders the title of a page and a short text.
 * @param props The intro props.
 * @param props.title The title.
 * @param props.text The text.
 * @returns The title and the text, in the page container.
 */
export function PageIntro({ title, text }: { title: string; text: string }) {
  return (
    <section className="page-container py-14 lg:py-24">
      <h1 className="font-display text-title">{title}</h1>
      <p className="mt-6 max-w-reading text-lead">{text}</p>
    </section>
  );
}
