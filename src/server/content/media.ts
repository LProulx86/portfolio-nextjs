import "server-only";
import type { Figure } from "./schemas";

const EXTENSIONS: Record<string, string | undefined> = {
  "image/svg+xml": "svg",
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
};

const MEDIA_NAME = /^([a-z0-9-]+)\.(svg|png|jpg|webp)$/;

/**
 * Writes the file name of an image in its URL.
 * @param slug The slug of the image.
 * @param mimeType Its type.
 * @returns For example "review-flow.svg".
 */
export function mediaName(slug: string, mimeType: string): string {
  return `${slug}.${EXTENSIONS[mimeType]}`;
}

/**
 * Gives the URL of an image, with the hash of its file.
 * @param figure The image.
 * @returns For example "/media/<sha256>/review-flow.svg".
 */
export function mediaPath(
  figure: Pick<Figure, "slug" | "mimeType" | "sha256">,
): string {
  return `/media/${figure.sha256}/${mediaName(figure.slug, figure.mimeType)}`;
}

/**
 * Reads the slug from the file name of an image URL.
 * @param name The file name, such as "review-flow.svg".
 * @returns The slug, or null when the name is not an image name.
 */
export function slugOfMediaName(name: string): string | null {
  return MEDIA_NAME.exec(name)?.[1] ?? null;
}
