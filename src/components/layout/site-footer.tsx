import { getTranslations } from "next-intl/server";
import { markPlaceholder, PLACEHOLDERS } from "@/placeholders";
import { PROFILE } from "@/profile";
import { cvLink } from "./cv-link";

/** The attributes of a link that opens in a new tab. */
const NEW_TAB = { target: "_blank", rel: "noopener noreferrer" } as const;

const LINK_CLASSES =
  "touch-target color-change text-footer-link underline underline-offset-4 hover:text-footer-text";

/**
 * Renders the footer of every page.
 * @returns The contact links, the source code and the licence notice.
 */
export async function SiteFooter() {
  const translate = await getTranslations("footer");
  const site = await getTranslations("site");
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
        <ul className="flex flex-wrap gap-x-6">
          {links.map(({ href, label }) => (
            <li key={href}>
              <a
                href={href}
                className={LINK_CLASSES}
                {...(href.startsWith("mailto:") ? {} : NEW_TAB)}
              >
                {label}
                {!href.startsWith("mailto:") && (
                  <span className="sr-only"> ({site("newTab")})</span>
                )}
              </a>
            </li>
          ))}
        </ul>
        <p className="flex flex-wrap items-center gap-x-2 text-footer-muted">
          <a
            href={PLACEHOLDERS.licenceUrl}
            className={LINK_CLASSES}
            {...NEW_TAB}
          >
            {markPlaceholder(translate("code"), PLACEHOLDERS.licenceUrl)}
            <span className="sr-only"> ({site("newTab")})</span>
          </a>
          <span>· {translate("content")}</span>
        </p>
      </div>
    </footer>
  );
}
