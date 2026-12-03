/**
 * Splits a plain text into its paragraphs, which a blank line separates.
 * @param text The text.
 * @returns The paragraphs, trimmed, without empty ones.
 */
export function splitParagraphs(text: string): string[] {
  return text
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter((paragraph) => paragraph.length > 0);
}
