/** Wrong on purpose, until the real values are known. */
export const PLACEHOLDERS = {
  mark: "[PLACEHOLDER]",
  linkedinUrl: "https://linkedin.example.invalid/placeholder",
  email: "placeholder@example.invalid",
  sourceUrl: "https://source.example.invalid/placeholder",
  licenceUrl: "https://licence.example.invalid/placeholder",
  cvUrl: "https://cv.example.invalid/placeholder",
};

/**
 * Gives the link of a case study: the work page, until the case study pages
 * exist.
 * @param locale The language of the page.
 * @returns The path.
 */
export function placeholderCaseStudyPath(locale: string): string {
  return `/${locale}/work`;
}

/**
 * Adds the placeholder mark to a label while its value is a placeholder.
 * @param label The label.
 * @param value The value it stands for, such as a URL.
 * @returns The label, marked or not.
 */
export function markPlaceholder(label: string, value: string): string {
  const isPlaceholder = Object.values(PLACEHOLDERS).includes(value);
  return isPlaceholder ? `${label} ${PLACEHOLDERS.mark}` : label;
}
