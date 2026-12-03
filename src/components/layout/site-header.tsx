import { getTranslations } from "next-intl/server";
import Link from "next/link";
import { LanguageSwitcher } from "@/components/layout/language-switcher";
import { MobileMenu } from "@/components/layout/mobile-menu";
import { NavigationLinks } from "@/components/layout/navigation-links";
import { currentLocale } from "@/i18n/request";
import { PROFILE } from "@/profile";

/**
 * Renders the header of every page.
 * @returns The name, the navigation and the language switcher.
 */
export async function SiteHeader() {
  const locale = await currentLocale();
  const navigation = await getTranslations("navigation");
  const links = [
    { href: `/${locale}/work`, label: navigation("work") },
    { href: `/${locale}/about`, label: navigation("about") },
    { href: `mailto:${PROFILE.email}`, label: navigation("contact") },
  ];
  return (
    <header className="border-b border-border pt-[env(safe-area-inset-top)]">
      <div className="page-container flex items-center justify-between gap-4 py-4 lg:py-7">
        <Link
          href={`/${locale}`}
          className="touch-target font-medium text-text color-change hover:text-accent"
        >
          {PROFILE.name}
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
