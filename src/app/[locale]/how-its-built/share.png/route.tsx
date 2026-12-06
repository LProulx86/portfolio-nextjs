import { isLocale } from "@/i18n/locales";
import { sectionShareImage } from "@/server/og/share-image";

/**
 * Serves the share image of the page that tells how the site is built.
 * @param _request The incoming request.
 * @param context The route context.
 * @param context.params The language from the URL.
 * @returns The PNG, or 404 for an unknown language.
 */
export async function GET(
  _request: Request,
  { params }: RouteContext<"/[locale]/how-its-built/share.png">,
) {
  const { locale } = await params;
  if (!isLocale(locale)) return new Response("Not found.", { status: 404 });
  return sectionShareImage(locale, "building");
}
