import { getTranslations } from "next-intl/server";
import { currentLocale } from "@/i18n/request";
import { PLACEHOLDERS } from "@/placeholders";
import { getProfile } from "@/server/content";

const LINK_CLASSES =
  "touch-target color-change text-footer-link underline underline-offset-4 hover:text-footer-text";

/**
 * Renders the footer of every page.
 * @returns The contact links, the source code and the licence notice.
 */
export async function SiteFooter() {
  const translate = await getTranslations("footer");
  const profile = await getProfile(await currentLocale());
  const { githubUrl, linkedinUrl, email } = profile ?? PLACEHOLDERS;
  const profileMark = profile ? "" : ` ${PLACEHOLDERS.mark}`;
  const links = [
    {
      href: githubUrl,
      label: translate("github") + profileMark,
    },
    {
      href: linkedinUrl,
      label: translate("linkedin") + profileMark,
    },
    {
      href: `mailto:${email}`,
      label: translate("email") + profileMark,
    },
    {
      href: PLACEHOLDERS.sourceUrl,
      label: `${translate("source")} ${PLACEHOLDERS.mark}`,
    },
  ];
  return (
    <footer className="mt-auto bg-footer-bg pb-[env(safe-area-inset-bottom)] font-mono text-label text-footer-text">
      <div className="page-container flex flex-col gap-6 py-8 lg:flex-row lg:items-end lg:justify-between">
        <ul className="flex flex-wrap gap-x-6">
          {links.map(({ href, label }) => (
            <li key={href}>
              <a href={href} className={LINK_CLASSES}>
                {label}
              </a>
            </li>
          ))}
        </ul>
        <p className="flex flex-wrap items-center gap-x-2 text-footer-muted">
          <a href={PLACEHOLDERS.licenceUrl} className={LINK_CLASSES}>
            {translate("code")} {PLACEHOLDERS.mark}
          </a>
          <span>· {translate("content")}</span>
        </p>
      </div>
    </footer>
  );
}
