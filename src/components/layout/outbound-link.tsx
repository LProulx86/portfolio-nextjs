import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";

type OutboundLinkProps = {
  href: string;
  className: string;
  hrefLang?: string;
  children: ReactNode;
};

/**
 * Renders a link that leaves the page. An email link stays in the tab; any
 * other link opens a new tab and tells screen readers so.
 * @param props The link.
 * @param props.href The address.
 * @param props.className The classes of the link.
 * @param props.hrefLang The language of the page it leads to, when it differs.
 * @param props.children The visible label.
 * @returns The link.
 */
export async function OutboundLink({
  href,
  className,
  hrefLang,
  children,
}: OutboundLinkProps) {
  if (href.startsWith("mailto:")) {
    return (
      <a href={href} className={className}>
        {children}
      </a>
    );
  }
  const translate = await getTranslations("site");
  return (
    <a
      href={href}
      hrefLang={hrefLang}
      className={className}
      target="_blank"
      rel="noopener noreferrer"
    >
      {children}
      <span className="sr-only"> ({translate("newTab")})</span>
    </a>
  );
}
