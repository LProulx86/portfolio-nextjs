import { getTranslations } from "next-intl/server";

/**
 * Renders the footer of every page.
 * @returns The footer.
 */
export async function SiteFooter() {
  const translate = await getTranslations("site");
  return (
    <footer>
      <p>{translate("copyright")}</p>
    </footer>
  );
}
