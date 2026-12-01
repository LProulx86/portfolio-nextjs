import { getTranslations } from "next-intl/server";
import Link from "next/link";
import { LanguageSwitcher } from "@/components/language-switcher";
import { currentLocale } from "@/i18n/request";

/**
 * Renders the header of every page.
 * @returns The link to the home page and the language switcher.
 */
export async function SiteHeader() {
  const locale = await currentLocale();
  const translate = await getTranslations("site");
  return (
    <header>
      <Link href={`/${locale}`}>{translate("name")}</Link>
      <nav aria-label={translate("languageNav")}>
        <LanguageSwitcher locale={locale} />
      </nav>
    </header>
  );
}
