"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLayoutEffect } from "react";
import type { CaseStudySummary } from "@/server/content";

/** The case study opened from Previous or Next, and how far from the bottom the reader was. */
let kept: { path: string; bottomOffset: number } | null = null;

/**
 * Remembers how far the reader is from the bottom of the page, for the case
 * study being opened.
 * @param path The path of that case study.
 */
function rememberBottomOffset(path: string) {
  const root = document.documentElement;
  kept = {
    path,
    bottomOffset: root.scrollHeight - window.scrollY - window.innerHeight,
  };
}

/**
 * Scrolls a case study opened from Previous or Next to the same distance from
 * the bottom as the one the reader left.
 * @returns Nothing visible.
 */
export function KeepBottomOffset() {
  const path = usePathname();

  useLayoutEffect(() => {
    const offset = kept?.path === path ? kept.bottomOffset : null;
    kept = null;
    if (offset === null) return;
    const root = document.documentElement;
    const top = root.scrollHeight - window.innerHeight - offset;
    window.scrollTo({ top, behavior: "instant" });
  }, [path]);
  return null;
}

/**
 * Renders one link to another case study. The page rolls toward it and keeps
 * its distance from the bottom, while the link itself stays still and only its
 * title rolls.
 * @param props The link props.
 * @param props.label "Previous" or "Next", with its arrow.
 * @param props.study The case study it leads to.
 * @param props.href Its path.
 * @param props.className The classes that align it.
 * @param props.transitionType The page transition it plays.
 * @returns The link.
 */
export function NeighbourLink({
  label,
  study,
  href,
  className,
  transitionType,
}: {
  label: string;
  study: CaseStudySummary;
  href: string;
  className: string;
  transitionType: string;
}) {
  return (
    <Link
      href={href}
      prefetch
      scroll={false}
      onNavigate={() => rememberBottomOffset(href)}
      transitionTypes={[transitionType]}
      className={`group flex flex-col gap-2 py-6 ${className}`}
    >
      <span className="font-mono text-label-sm text-text-muted">{label}</span>
      <span
        lang={study.fallbackFields.includes("title") ? "en" : undefined}
        style={{ viewTransitionName: `neighbour-${transitionType}` }}
        className="font-display text-link-title text-text color-change group-hover:text-accent"
      >
        {study.title}
      </span>
    </Link>
  );
}
