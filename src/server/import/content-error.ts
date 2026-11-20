import "server-only";

/**
 * A problem in the content folder, with a message that is safe to print: it
 * names files and fields, never their content.
 */
export class ContentError extends Error {
  override name = "ContentError";
}
