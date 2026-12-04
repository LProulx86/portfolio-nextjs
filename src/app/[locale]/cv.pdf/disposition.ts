/**
 * Names the PDF for the browser, in plain ASCII and in UTF-8.
 * @param filename The file name of the CV.
 * @returns The Content-Disposition header.
 */
export function inlineDisposition(filename: string): string {
  const ascii = filename.normalize("NFD").replace(/[^\x20-\x7e]|["\\]/g, "");
  return `inline; filename="${ascii}"; filename*=UTF-8''${encodeExtValue(filename)}`;
}

/**
 * Encodes a value for a `filename*` parameter (RFC 5987).
 * @param value The value.
 * @returns The value, with every character outside `attr-char` percent-encoded.
 */
function encodeExtValue(value: string): string {
  return encodeURIComponent(value).replace(
    /['()*]/g,
    (character) => `%${character.charCodeAt(0).toString(16).toUpperCase()}`,
  );
}
