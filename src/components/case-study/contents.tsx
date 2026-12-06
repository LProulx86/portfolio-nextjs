"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";

type ContentsSection = { id: string; title: string };

/** How far from the top of the screen a section becomes the current one, in pixels. */
const READING_LINE = 96;

/** How long the page stays still before a scroll counts as over, in milliseconds. */
const SCROLL_IDLE_MS = 150;

/**
 * Finds the section being read: the last one whose top passed the reading
 * line, or the last section once the page is scrolled to its end.
 * @param ids The ids of the sections, in their order.
 * @returns The id of the section.
 */
function findCurrentSection(ids: string[]): string | undefined {
  const root = document.documentElement;
  if (window.innerHeight + window.scrollY >= root.scrollHeight - 2) {
    return ids.at(-1);
  }
  let current = ids[0];
  for (const id of ids) {
    const top = document.getElementById(id)?.getBoundingClientRect().top;
    if (top !== undefined && top <= READING_LINE) current = id;
  }
  return current;
}

/** A section chosen in the contents, held until the scroll stops. */
type ChosenSection = {
  id: string | null;
  timer: ReturnType<typeof setTimeout> | undefined;
};

/**
 * Releases a chosen section once the page stays still.
 * @param chosen The chosen section.
 */
function releaseWhenIdle(chosen: ChosenSection) {
  /** Lets the scroll mark the current section again. */
  function release() {
    chosen.id = null;
  }
  clearTimeout(chosen.timer);
  chosen.timer = setTimeout(release, SCROLL_IDLE_MS);
}

/**
 * Follows which section of the page is being read. A section chosen in the
 * contents stays the current one until the scroll it starts is over.
 * @param ids The ids of the sections, in their order.
 * @returns The id of the current section, and the function that marks a
 * chosen section.
 */
function useCurrentSection(ids: string[]) {
  const [current, setCurrent] = useState<string | undefined>(ids[0]);
  const chosen = useRef<ChosenSection>({ id: null, timer: undefined });
  const key = ids.join(" ");

  /**
   * Marks a section chosen in the contents as the current one.
   * @param id The id of the section.
   */
  function choose(id: string) {
    chosen.current.id = id;
    setCurrent(id);
    releaseWhenIdle(chosen.current);
  }

  useEffect(() => {
    const sectionIds = key.split(" ");
    const section = chosen.current;

    /** Marks the section being read, unless one was just chosen. */
    function markCurrent() {
      if (section.id) releaseWhenIdle(section);
      else setCurrent(findCurrentSection(sectionIds));
    }

    markCurrent();
    window.addEventListener("scroll", markCurrent, { passive: true });
    return () => window.removeEventListener("scroll", markCurrent);
  }, [key]);

  return { current, choose };
}

/** Where the current link sits in the contents, in pixels. */
type IndicatorPlace = { top: number; height: number };

/**
 * Follows where the link of the current section sits, so a bar can move to it.
 * @param current The id of the current section.
 * @returns The ref of the navigation, and the place of the current link, or
 * null before it is measured.
 */
function useIndicatorPlace(current: string | undefined) {
  const navigation = useRef<HTMLElement>(null);
  const [place, setPlace] = useState<IndicatorPlace | null>(null);

  useEffect(() => {
    /** Measures the link of the current section. */
    function measure() {
      const link =
        navigation.current?.querySelector<HTMLElement>("[aria-current]");
      setPlace(
        link ? { top: link.offsetTop, height: link.offsetHeight } : null,
      );
    }

    measure();
    document.fonts.ready.then(measure);
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [current]);

  return { navigation, place };
}

/**
 * Renders the contents of a case study: a column on desktop, a row of pills
 * that scrolls sideways on a phone. The links work without JavaScript, which
 * only marks the current section.
 * @param props The contents props.
 * @param props.label The name of the navigation.
 * @param props.sections The sections, in their order.
 * @returns The navigation.
 */
export function CaseStudyContents({
  label,
  sections,
}: {
  label: string;
  sections: ContentsSection[];
}) {
  const { current, choose } = useCurrentSection(sections.map(({ id }) => id));
  const { navigation, place } = useIndicatorPlace(current);

  /**
   * Marks the section of a clicked link as the current one.
   * @param event The click.
   */
  function chooseLinkSection(event: MouseEvent<HTMLAnchorElement>) {
    choose(event.currentTarget.hash.slice(1));
  }

  return (
    <nav ref={navigation} aria-label={label} className="relative">
      <ul className="flex gap-2 overflow-x-auto pb-1 font-mono text-label-sm lg:flex-col lg:gap-1 lg:overflow-visible lg:text-label">
        {sections.map(({ id, title }) => {
          const isCurrent = id === current;
          return (
            <li key={id} className="shrink-0">
              <a
                href={`#${id}`}
                onClick={chooseLinkSection}
                aria-current={isCurrent ? "location" : undefined}
                className={`touch-target rounded-full border px-3 whitespace-nowrap color-change hover:text-accent lg:rounded-none lg:border-0 lg:px-0 lg:pl-4 lg:pointer-fine:min-h-8 ${
                  isCurrent
                    ? "border-accent text-accent"
                    : "border-border text-text-muted"
                }`}
              >
                {title}
              </a>
            </li>
          );
        })}
      </ul>
      {place && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 hidden w-0.5 bg-accent transition-[translate] duration-(--duration-base) ease-out motion-reduce:transition-none lg:block"
          style={{ translate: `0 ${place.top}px`, height: place.height }}
        />
      )}
    </nav>
  );
}
