import { ViewTransition, type ReactNode } from "react";

/** The transition to the previous case study: the page slides to the right. */
export const TO_PREVIOUS = "to-previous";

/** The transition to the next case study: the page slides to the left. */
export const TO_NEXT = "to-next";

/** The animation of each kind of change of page. */
const ANIMATIONS = {
  [TO_PREVIOUS]: "slide-previous",
  [TO_NEXT]: "slide-next",
  default: "page-fade",
};

/**
 * Crossfades the content of a page with the next one, or slides it between
 * case studies, where the browser supports view transitions.
 * @param props The transition props.
 * @param props.children The content of the page.
 * @returns The content, ready to fade.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter={ANIMATIONS} exit={ANIMATIONS} default="none">
      <div>{children}</div>
    </ViewTransition>
  );
}
