import { placeInList } from "@/components/case-study/order";
import { formatListNumber, formatTwoDigits } from "@/i18n/format";
import { isLocale } from "@/i18n/locales";
import { getCaseStudy, listCaseStudies } from "@/server/content";
import { pageShareImage, shareTranslator } from "@/server/og/share-image";

/**
 * Serves the share image of a case study: its place in the list and its title.
 * @param _request The incoming request.
 * @param context The route context.
 * @param context.params The language and the slug from the URL.
 * @returns The PNG, or 404 for an unknown language or case study.
 */
export async function GET(
  _request: Request,
  { params }: RouteContext<"/[locale]/work/[slug]/share.png">,
) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return new Response("Not found.", { status: 404 });
  const [study, caseStudies] = await Promise.all([
    getCaseStudy(slug, locale),
    listCaseStudies(locale),
  ]);
  const place = placeInList(caseStudies, slug);
  if (!study || !place) return new Response("Not found.", { status: 404 });
  const translate = shareTranslator(locale);
  return pageShareImage({
    eyebrow: translate("caseStudy.position", {
      number: formatListNumber(place.index),
      total: formatTwoDigits(place.total),
    }),
    title: study.title,
  });
}
