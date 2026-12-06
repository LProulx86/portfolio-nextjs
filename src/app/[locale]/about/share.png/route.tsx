import { isLocale } from "@/i18n/locales";
import { PROFILE } from "@/profile";
import { pageShareImage, shareTranslator } from "@/server/og/share-image";

/**
 * Serves the share image of the about page.
 * @param _request The incoming request.
 * @param context The route context.
 * @param context.params The language from the URL.
 * @returns The PNG, or 404 for an unknown language.
 */
export async function GET(
  _request: Request,
  { params }: RouteContext<"/[locale]/about/share.png">,
) {
  const { locale } = await params;
  if (!isLocale(locale)) return new Response("Not found.", { status: 404 });
  const translate = shareTranslator(locale);
  return pageShareImage({
    eyebrow: translate("home.location", { location: PROFILE.location }),
    title: translate("navigation.about"),
  });
}
