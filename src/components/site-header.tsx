import { getTranslations } from "next-intl/server";
import Link from "next/link";
import { LanguageSwitcher } from "@/components/language-switcher";
import { MobileMenu } from "@/components/mobile-menu";
import { NavigationLinks } from "@/components/navigation-links";
import { currentLocale } from "@/i18n/request";
import { PLACEHOLDERS } from "@/placeholders";
import { getProfile } from "@/server/content";

/**
 * Renders the header of every page.
 * @returns The name, the navigation and the language switcher.
 */
export async function SiteHeader() {
  const locale = await currentLocale();
  const site = await getTranslations("site");
  const navigation = await getTranslations("navigation");
  const profile = await getProfile(locale);
  const { email } = profile ?? PLACEHOLDERS;
  const links = [
    { href: `/${locale}/work`, label: navigation("work") },
    { href: `/${locale}/about`, label: navigation("about") },
    { href: `mailto:${email}`, label: navigation("contact") },
  ];
  return (
    <header className="border-b border-border pt-[env(safe-area-inset-top)]">
      <div className="page-container flex items-center justify-between gap-4 py-4 lg:py-7">
        <Link
          href={`/${locale}`}
          className="touch-target font-medium text-text color-change hover:text-accent"
        >
          {profile?.name ?? site("name")}
        </Link>
        <div className="flex items-center gap-2 lg:gap-6">
          <nav aria-label={navigation("label")} className="hidden lg:block">
            <NavigationLinks
              links={links}
              className="flex gap-6"
              linkClassName="justify-center text-small"
            />
          </nav>
          <div className="lg:border-l lg:border-border lg:pl-3">
            <LanguageSwitcher locale={locale} label={navigation("languages")} />
          </div>
          <MobileMenu
            links={links}
            texts={{
              label: navigation("label"),
              menu: navigation("menu"),
              close: navigation("close"),
            }}
          />
        </div>
      </div>
    </header>
  );
}
