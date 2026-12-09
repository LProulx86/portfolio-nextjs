import { getTranslations } from "next-intl/server";
import Link from "next/link";
import { BUILDING_PATH, PRIVACY_PATH } from "@/i18n/locales";
import { currentLocale } from "@/i18n/request";
import { PROFILE } from "@/profile";
import { cvLink } from "./cv-link";
import { BUTTON_ON_PHONE } from "./link-styles";
import { OutboundLink } from "./outbound-link";

const LINK_CLASSES = `touch-target color-change text-footer-link hover:text-footer-text ${BUTTON_ON_PHONE}`;

/**
 * Renders the footer of every page.
 * @returns The contact links, the source code, how the site is built, the
 * privacy page and the licence notice.
 */
export async function SiteFooter() {
  const translate = await getTranslations("footer");
  const { githubUrl, linkedinUrl, email, sourceUrl, licenceUrl } = PROFILE;
  const cv = await cvLink();
  const locale = await currentLocale();
  const links = [
    {
      href: githubUrl,
      label: translate("github"),
    },
    {
      href: linkedinUrl,
      label: translate("linkedin"),
    },
    ...(cv ? [cv] : []),
    {
      href: `mailto:${email}`,
      label: translate("email"),
    },
    {
      href: sourceUrl,
      label: translate("source"),
    },
  ];
  return (
    <footer className="mt-auto bg-footer-bg pb-[env(safe-area-inset-bottom)] font-mono text-label text-footer-text">
      <div className="page-container flex flex-col gap-6 py-8 lg:flex-row lg:items-end lg:justify-between">
        <ul className="flex flex-wrap gap-3 lg:gap-x-6 lg:gap-y-0">
          {links.map(({ href, label }) => (
            <li key={href}>
              <OutboundLink href={href} className={LINK_CLASSES}>
                {label}
              </OutboundLink>
            </li>
          ))}
          {[
            { path: BUILDING_PATH, label: translate("building") },
            { path: PRIVACY_PATH, label: translate("privacy") },
          ].map(({ path, label }) => (
            <li key={path}>
              <Link href={`/${locale}${path}`} className={LINK_CLASSES}>
                {label}
              </Link>
            </li>
          ))}
        </ul>
        <p className="flex flex-wrap items-center gap-3 text-footer-muted lg:gap-x-2 lg:gap-y-0">
          <OutboundLink href={licenceUrl} className={LINK_CLASSES}>
            {translate("code")}
          </OutboundLink>
          <span>
            <span aria-hidden="true" className="hidden lg:inline">
              ·{" "}
            </span>
            {translate("content")}
          </span>
        </p>
      </div>
    </footer>
  );
}
