import "server-only";

const FORBIDDEN_SVG_PARTS = [
  { pattern: /<script/i, reason: "a <script> element" },
  { pattern: /<foreignObject/i, reason: "a <foreignObject> element" },
  { pattern: /\son[a-z]+\s*=/i, reason: "an on* event attribute" },
  {
    pattern: /<!(?:DOCTYPE|ENTITY)/i,
    reason: "a DOCTYPE or ENTITY declaration",
  },
  { pattern: /@import/i, reason: "a CSS @import" },
  {
    pattern: /\b(?:href|src)\s*=\s*(?!["']\s*#)/i,
    reason: "a link to something outside the file",
  },
  {
    pattern: /url\(\s*(?!["']?\s*#)/i,
    reason: "a url() pointing outside the file",
  },
] as const;

/**
 * Lists what makes an SVG unsafe to serve (content model, Asset rules). The
 * check is strict on purpose: a diagram needs none of these.
 * @param svg The text of the SVG file.
 * @returns The reasons the file is refused, empty when it is safe.
 */
export function findSvgProblems(svg: string): string[] {
  return FORBIDDEN_SVG_PARTS.filter(({ pattern }) => pattern.test(svg)).map(
    ({ reason }) => reason,
  );
}
