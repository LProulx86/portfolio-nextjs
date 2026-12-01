import "server-only";

const FORBIDDEN_SVG_PARTS = [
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
  {
    pattern: /<\?xml[^>]*encoding\s*=\s*["'](?!utf-8["'])/i,
    reason: "an encoding other than UTF-8",
  },
] as const;

/** The SVG elements a diagram may use. Any other element is refused. */
const ALLOWED_ELEMENTS = new Set(
  [
    "svg",
    "g",
    "defs",
    "symbol",
    "use",
    "title",
    "desc",
    "metadata",
    "style",
    "path",
    "rect",
    "circle",
    "ellipse",
    "line",
    "polyline",
    "polygon",
    "text",
    "tspan",
    "textPath",
    "linearGradient",
    "radialGradient",
    "stop",
    "pattern",
    "clipPath",
    "mask",
    "marker",
    "filter",
    "feGaussianBlur",
    "feOffset",
    "feBlend",
    "feFlood",
    "feComposite",
    "feMerge",
    "feMergeNode",
    "feColorMatrix",
    "feDropShadow",
  ].map((name) => name.toLowerCase()),
);

const ELEMENT_NAME = /<\s*([A-Za-z_][\w.:-]*)/g;

/**
 * Lists the elements of an SVG that are not allowed, without their namespace
 * prefix.
 * @param svg The text of the SVG file.
 * @returns The names of the refused elements, each once.
 */
function findForbiddenElements(svg: string): string[] {
  const names = [...svg.matchAll(ELEMENT_NAME)].map(([, name]) =>
    name.split(":").pop()!,
  );
  return [
    ...new Set(
      names.filter((name) => !ALLOWED_ELEMENTS.has(name.toLowerCase())),
    ),
  ];
}

/**
 * Reads an SVG file as UTF-8 text.
 * @param data The file.
 * @returns The text, or null when the file is not valid UTF-8 or holds a null
 * character.
 */
export function decodeSvg(data: Buffer): string | null {
  try {
    const text = new TextDecoder("utf-8", { fatal: true }).decode(data);
    return text.includes("\0") ? null : text;
  } catch {
    return null;
  }
}

/**
 * Tells whether a file may be an SVG document, in any text encoding.
 * @param data The file.
 * @returns True when it starts with a UTF-16 byte order mark, or when an <svg
 * element or an XML declaration appears near its start.
 */
export function looksLikeSvg(data: Buffer): boolean {
  const utf16 =
    (data[0] === 0xff && data[1] === 0xfe) ||
    (data[0] === 0xfe && data[1] === 0xff);
  const start = data.subarray(0, 4096).toString("latin1");
  return utf16 || /<svg[\s>]/i.test(start) || /<\?xml/i.test(start);
}

/**
 * Lists what makes an SVG unsafe to serve (content model, Asset rules).
 * @param svg The text of the SVG file.
 * @returns The reasons the file is refused, empty when it is safe.
 */
export function findSvgProblems(svg: string): string[] {
  const problems: string[] = FORBIDDEN_SVG_PARTS.filter(({ pattern }) =>
    pattern.test(svg),
  ).map(({ reason }) => reason);
  const elements = findForbiddenElements(svg);
  if (elements.length > 0) {
    problems.push(
      `elements a diagram does not need (${elements.map((name) => `<${name}>`).join(", ")})`,
    );
  }
  return problems;
}
