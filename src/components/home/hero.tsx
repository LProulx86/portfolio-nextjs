import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { cvLink } from "@/components/layout/cv-link";
import { BUTTON_ON_PHONE } from "@/components/layout/link-styles";
import { OutboundLink } from "@/components/layout/outbound-link";
import { markPlaceholder } from "@/placeholders";
import { PROFILE } from "@/profile";

const LINK_CLASSES = `touch-target color-change text-accent hover:text-text lg:pointer-fine:min-h-0 ${BUTTON_ON_PHONE}`;

/**
 * Renders the accented end of the heading.
 * @param chunks The text inside the accent tag.
 * @returns The text, in italic and in the accent.
 */
function accent(chunks: ReactNode) {
  return <em className="text-accent">{chunks}</em>;
}

/**
 * Renders the top of the home page: who I am, what I build, where I am based,
 * and where to find me.
 * @returns The heading, the intro and the links.
 */
export async function HomeHero() {
  const translate = await getTranslations("home");
  const cv = await cvLink();
  const links = [
    {
      href: PROFILE.githubUrl,
      label: markPlaceholder(translate("github"), PROFILE.githubUrl),
      external: true,
    },
    {
      href: PROFILE.linkedinUrl,
      label: markPlaceholder(translate("linkedin"), PROFILE.linkedinUrl),
      external: true,
    },
    ...(cv ? [{ ...cv, external: false }] : []),
    {
      href: `mailto:${PROFILE.email}`,
      label: markPlaceholder(translate("email"), PROFILE.email),
      external: false,
    },
  ];
  return (
    <section className="page-container flex flex-col gap-7 pt-8 pb-12 lg:grid lg:grid-cols-[minmax(0,1fr)_18.75rem] lg:items-end lg:gap-18 lg:pt-16 lg:pb-24">
      <h1 className="font-display text-display">
        {translate.rich("headline", { accent })}
      </h1>
      <div className="flex flex-col gap-7 lg:gap-5">
        <p className="font-mono text-label text-text-muted">
          {translate("location", { location: PROFILE.location })}
        </p>
        <p>{translate("intro")}</p>
        <ul
          aria-label={translate("links")}
          className="flex flex-wrap gap-3 font-mono text-label lg:gap-x-5 lg:gap-y-2"
        >
          {links.map(({ href, label, external }) => (
            <li key={href}>
              <OutboundLink href={href} className={LINK_CLASSES}>
                {label}
                {external && <span aria-hidden="true">&nbsp;↗</span>}
              </OutboundLink>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
