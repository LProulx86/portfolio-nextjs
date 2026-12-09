"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { TAB_ID_LENGTH, VISIT_BEACON_PATH } from "@/visit-beacon";

/** The sessionStorage key of the number of the browser tab. */
const TAB_ID_KEY = "visit-tab";

/** The links the counter follows: the CV in each language. */
const CV_LINK = 'a[href$="/cv.pdf"]';

/** The last path sent, so a page that renders twice counts once. */
let lastSentPath: string | null = null;

/** The number of the tab when sessionStorage is not available. */
let tabIdInMemory: string | null = null;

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
 * Reads the number of the browser tab, or draws one for a new tab.
 * @returns The number, and whether it was just drawn.
 */
function readTabId(): { tabId: string; isNew: boolean } {
  try {
    const saved = sessionStorage.getItem(TAB_ID_KEY);
    if (saved) return { tabId: saved, isNew: false };
    const tabId = newTabId();
    sessionStorage.setItem(TAB_ID_KEY, tabId);
    return { tabId, isNew: true };
  } catch {
    const isNew = tabIdInMemory === null;
    tabIdInMemory ??= newTabId();
    return { tabId: tabIdInMemory, isNew };
  }
}

/**
 * Sends a visit to the counter of the site, with the site the visitor came
 * from on the first page of the tab.
 * @param path The path of the page or of the CV.
 */
function sendVisit(path: string): void {
  const { tabId, isNew } = readTabId();
  const referrer = isNew && document.referrer ? document.referrer : undefined;
  navigator.sendBeacon(
    VISIT_BEACON_PATH,
    JSON.stringify({ path, tabId, referrer }),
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
 * order.
 * @returns Nothing visible.
 */
export function VisitBeacon() {
  const pathname = usePathname();

  useEffect(() => {
    if (pathname === lastSentPath) return;
    lastSentPath = pathname;
    sendVisit(pathname);
  }, [pathname]);

  useEffect(() => {
    document.addEventListener("click", countCvClick);
    document.addEventListener("auxclick", countCvClick);
    return () => {
      document.removeEventListener("click", countCvClick);
      document.removeEventListener("auxclick", countCvClick);
    };
  }, []);

  return null;
}
