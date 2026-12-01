"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export type NavigationLink = { href: string; label: string };

/**
 * Tells whether a link leads to the current page or to a page above it.
 * @param path The current path.
 * @param href The address of the link.
 * @returns True for the current section.
 */
function isCurrent(path: string, href: string): boolean {
  return path === href || path.startsWith(`${href}/`);
}

/**
 * Closes the menu a link belongs to, if any.
 * @param link The link.
 */
function closeMenu(link: HTMLElement): void {
  link.closest<HTMLElement>("[popover]")?.hidePopover();
}

/**
 * Lists the links of the navigation.
 * @param props The list props.
 * @param props.links The links.
 * @param props.className The classes of the list.
 * @param props.linkClassName The classes of each link.
 * @returns The list, with the current section marked.
 */
export function NavigationLinks({
  links,
  className,
  linkClassName,
}: {
  links: NavigationLink[];
  className: string;
  linkClassName: string;
}) {
  const path = usePathname();
  return (
    <ul className={className}>
      {links.map(({ href, label }) => (
        <li key={href}>
          <Link
            href={href}
            aria-current={isCurrent(path, href) ? "page" : undefined}
            onClick={(event) => closeMenu(event.currentTarget)}
            className={`touch-target text-text color-change hover:text-accent aria-[current]:text-accent aria-[current]:underline aria-[current]:underline-offset-4 ${linkClassName}`}
          >
            {label}
          </Link>
        </li>
      ))}
    </ul>
  );
}
