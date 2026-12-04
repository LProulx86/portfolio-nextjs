import { isLocale } from "@/i18n/locales";
import { pngResponse } from "@/server/og/png-response";
import { shareImage } from "@/server/og/share-image";

/**
 * Serves the share image of a language, the one every page links to in its
 * Open Graph and Twitter tags.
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
  return pngResponse(`share-${locale}`, () => shareImage(locale));
}
