/** The localStorage key that stops the counting in this browser. */
export const IGNORE_KEY = "visit-ignore";

/** The query parameters that stop and restart the counting in this browser. */
export const IGNORE_PARAM = "ignore-visits";
export const COUNT_PARAM = "count-visits";

/**
 * Tells whether the owner of the site stopped the counting in this browser,
 * and saves the choice when the address asks for it with ?ignore-visits or
 * ?count-visits.
 * @returns True when this browser is not counted.
 */
export function isIgnored(): boolean {
  try {
    const params = new URLSearchParams(location.search);
    if (params.has(IGNORE_PARAM)) localStorage.setItem(IGNORE_KEY, "1");
    if (params.has(COUNT_PARAM)) localStorage.removeItem(IGNORE_KEY);
    return localStorage.getItem(IGNORE_KEY) === "1";
  } catch {
    return false;
  }
}

/**
 * Tells whether a visit from this browser counts: not one driven by a
 * program, and not one the owner of the site stopped.
 * @returns True when the visit counts.
 */
export function shouldCount(): boolean {
  return !navigator.webdriver && !isIgnored();
}
