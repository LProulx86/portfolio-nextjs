import { getTranslations } from "next-intl/server";
import { markPlaceholder, PLACEHOLDERS } from "@/placeholders";
import { PROFILE } from "@/profile";
import { cvLink } from "./cv-link";
import { BUTTON_ON_PHONE } from "./link-styles";
import { OutboundLink } from "./outbound-link";

const LINK_CLASSES = `touch-target color-change text-footer-link hover:text-footer-text ${BUTTON_ON_PHONE}`;

/**
 * Renders the footer of every page.
 * @returns The contact links, the source code and the licence notice.
 */
export async function SiteFooter() {
  const translate = await getTranslations("footer");
  const { githubUrl, linkedinUrl, email } = PROFILE;
  const cv = await cvLink();
  const links = [
    {
      href: githubUrl,
      label: markPlaceholder(translate("github"), githubUrl),
    },
    {
      href: linkedinUrl,
      label: markPlaceholder(translate("linkedin"), linkedinUrl),
    },
    ...(cv ? [cv] : []),
    {
      href: `mailto:${email}`,
      label: markPlaceholder(translate("email"), email),
    },
    {
      href: PLACEHOLDERS.sourceUrl,
      label: markPlaceholder(translate("source"), PLACEHOLDERS.sourceUrl),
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
        </ul>
        <p className="flex flex-wrap items-center gap-3 text-footer-muted lg:gap-x-2 lg:gap-y-0">
          <OutboundLink href={PLACEHOLDERS.licenceUrl} className={LINK_CLASSES}>
            {markPlaceholder(translate("code"), PLACEHOLDERS.licenceUrl)}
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
