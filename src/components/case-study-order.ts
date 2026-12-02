/** Where a case study sits in the list, and the ones around it. */
export type CaseStudyPlace<Item> = {
  index: number;
  total: number;
  previous: Item | null;
  next: Item | null;
};

/**
 * Finds where a case study sits in the list. The list loops: the first one
 * follows the last one.
 * @param items The case studies, in their order.
 * @param slug The slug of the case study.
 * @returns Its place, with no previous or next one when it is alone, or null
 * when it is not in the list.
 */
export function placeInList<Item extends { slug: string }>(
  items: Item[],
  slug: string,
): CaseStudyPlace<Item> | null {
  const index = items.findIndex((item) => item.slug === slug);
  if (index === -1) return null;
  const total = items.length;
  if (total < 2) return { index, total, previous: null, next: null };
  return {
    index,
    total,
    previous: items[(index - 1 + total) % total]!,
    next: items[(index + 1) % total]!,
  };
}
