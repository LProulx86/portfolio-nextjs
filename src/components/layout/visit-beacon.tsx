"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { TAB_ID_LENGTH, VISIT_BEACON_PATH } from "@/visit-beacon";
import { shouldCount } from "./visit-filter";

/** The sessionStorage key of the number of the browser tab. */
const TAB_ID_KEY = "visit-tab";

/** The links the counter follows: the CV in each language. */
const CV_LINK = 'a[href$="/cv.pdf"]';

/** The last path sent, so a page that renders twice counts once. */
let lastSentPath: string | null = null;

/** The number of the tab when sessionStorage is not available. */
let tabIdInMemory: string | null = null;

/** Whether this page load has sent its first visit, with its referrer. */
let firstVisitSent = false;

/** The events that show a person is using the page. */
const INTERACTIONS = ["pointerdown", "keydown", "wheel"] as const;

const LISTENER_OPTIONS = { capture: true, passive: true };

/** The page already marked as engaged, so each page sends it once. */
let engagedPath: string | null = null;

/**
 * Draws a random number for the browser tab.
 * @returns TAB_ID_LENGTH hexadecimal digits.
 */
function newTabId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(TAB_ID_LENGTH / 2));
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join(
    "",
  );
}

/**
 * Reads the number of the browser tab, or draws a new one.
 * @param renew Whether to draw a new number even when the tab has one.
 * @returns The number.
 */
function readTabId(renew: boolean): string {
  try {
    const saved = sessionStorage.getItem(TAB_ID_KEY);
    if (saved && !renew) return saved;
    const tabId = newTabId();
    sessionStorage.setItem(TAB_ID_KEY, tabId);
    return tabId;
  } catch {
    if (!tabIdInMemory || renew) tabIdInMemory = newTabId();
    return tabIdInMemory;
  }
}

/**
 * Gives the other site a page load comes from, when the visitor followed a
 * link to it rather than reloading or going back.
 * @returns The referrer, or undefined for none, the site itself, a reload or
 * a move in the history.
 */
function outsideReferrer(): string | undefined {
  const [navigation] = performance.getEntriesByType("navigation");
  if (
    navigation &&
    (navigation as PerformanceNavigationTiming).type !== "navigate"
  ) {
    return undefined;
  }
  if (!document.referrer) return undefined;
  const host = new URL(document.referrer).host;
  return host === location.host ? undefined : document.referrer;
}

/**
 * Reads the time zone of the browser, which tells roughly where the visitor
 * is.
 * @returns Its name, such as America/Toronto, or undefined when unknown.
 */
function browserTimeZone(): string | undefined {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || undefined;
  } catch {
    return undefined;
  }
}

/**
 * Sends a visit to the counter of the site. The first visit of a page load
 * that comes from another site starts a new journey, with that site.
 * @param path The path of the page or of the CV.
 */
function sendVisit(path: string): void {
  if (!shouldCount()) return;
  const referrer = firstVisitSent ? undefined : outsideReferrer();
  firstVisitSent = true;
  const tabId = readTabId(referrer !== undefined);
  navigator.sendBeacon(
    VISIT_BEACON_PATH,
    JSON.stringify({ path, tabId, referrer, timeZone: browserTimeZone() }),
  );
}

/**
 * Marks the current page as engaged on its first click, touch, key or wheel
 * turn.
 */
function countInteraction(): void {
  if (!lastSentPath || engagedPath === lastSentPath) return;
  engagedPath = lastSentPath;
  if (!shouldCount()) return;
  navigator.sendBeacon(
    VISIT_BEACON_PATH,
    JSON.stringify({
      path: lastSentPath,
      tabId: readTabId(false),
      engaged: true,
    }),
  );
}

/**
 * Sends a visit when the visitor opens the CV from a link of the site.
 * @param event The click, or the middle click.
 */
function countCvClick(event: MouseEvent): void {
  if (event.type === "auxclick" && event.button !== 1) return;
  const link =
    event.target instanceof Element
      ? event.target.closest<HTMLAnchorElement>(CV_LINK)
      : null;
  if (link) sendVisit(new URL(link.href).pathname);
}

/**
 * Counts each page the visitor opens, and each click on the CV, with a random
 * number kept until the tab closes, so the pages of one visit can be read in
 * order, the time zone of the browser, and whether the visitor interacted
 * with each page.
 * @returns Nothing visible.
 */
export function VisitBeacon() {
  const pathname = usePathname();

  useEffect(() => {
    if (pathname === lastSentPath) return;
    lastSentPath = pathname;
    engagedPath = null;
    sendVisit(pathname);
  }, [pathname]);

  useEffect(() => {
    document.addEventListener("click", countCvClick);
    document.addEventListener("auxclick", countCvClick);
    for (const type of INTERACTIONS) {
      document.addEventListener(type, countInteraction, LISTENER_OPTIONS);
    }
    return () => {
      document.removeEventListener("click", countCvClick);
      document.removeEventListener("auxclick", countCvClick);
      for (const type of INTERACTIONS) {
        document.removeEventListener(type, countInteraction, LISTENER_OPTIONS);
      }
    };
  }, []);

  return null;
}
