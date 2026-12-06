import { isLocale } from "@/i18n/locales";
import { defaultShareImage } from "@/server/og/share-image";

/**
 * Serves the default share image of a language, for the pages that have none
 * of their own.
 * @param _request The incoming request.
 * @param context The route context.
 * @param context.params The language from the URL.
 * @returns The PNG, or 404 for an unknown language.
 */
export async function GET(
  _request: Request,
  { params }: RouteContext<"/[locale]/share.png">,
) {
  const { locale } = await params;
  if (!isLocale(locale)) return new Response("Not found.", { status: 404 });
  return defaultShareImage(locale);
}
