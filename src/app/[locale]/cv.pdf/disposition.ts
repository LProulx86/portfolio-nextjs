/**
 * Names the PDF for the browser, in plain ASCII and in UTF-8.
 * @param filename The file name of the CV.
 * @returns The Content-Disposition header.
 */
export function inlineDisposition(filename: string): string {
  const ascii = filename.normalize("NFD").replace(/[^\x20-\x7e]|["\\]/g, "");
  return `inline; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(filename)}`;
}
