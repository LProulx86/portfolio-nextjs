import { getTranslations } from "next-intl/server";
import { formatMonthOf } from "@/i18n/format";
import { currentLocale } from "@/i18n/request";
import { getCv } from "@/server/content";

export type CvLink = { href: string; label: string };

/**
 * Gives the link to the CV of the page's language, with the month it was last
 * updated. A French page links to the English CV while the French one is
 * missing, and says so.
 * @returns The link, or null when no CV is published.
 */
export async function cvLink(): Promise<CvLink | null> {
  const locale = await currentLocale();
  const cv = await getCv(locale);
  if (!cv) return null;
  const translate = await getTranslations("cv");
  const label = translate(cv.fallback ? "labelInEnglish" : "label");
  const updated = translate("updated", {
    date: formatMonthOf(cv.updatedAt, locale),
  });
  return { href: `/${locale}/cv.pdf`, label: `${label} · ${updated}` };
}
