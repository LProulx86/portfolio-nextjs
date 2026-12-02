import { connection } from "next/server";
import {
  getAssetFile,
  mediaName,
  slugOfMediaName,
  type ContentFile,
} from "@/server/content";

const ONE_YEAR_IN_SECONDS = 365 * 24 * 60 * 60;

/**
 * Finds the image a URL names, when its hash is the current one.
 * @param hash The hash from the URL.
 * @param name The file name from the URL.
 * @returns The file, or null for an unknown image or an old URL.
 */
function findImage(hash: string, name: string): ContentFile | null {
  const slug = slugOfMediaName(name);
  if (slug === null) return null;
  const file = getAssetFile(slug);
  if (!file) return null;
  const isCurrent =
    file.sha256 === hash && mediaName(slug, file.mimeType) === name;
  return isCurrent ? file : null;
}

/**
 * Serves an image of a published case study, cached for a year.
 * @param _request The incoming request.
 * @param context The route context.
 * @param context.params The hash and the file name from the URL.
 * @returns The image, or 404.
 */
export async function GET(
  _request: Request,
  { params }: RouteContext<"/media/[hash]/[name]">,
) {
  await connection();
  const { hash, name } = await params;
  const file = findImage(hash, name);
  if (!file) {
    return new Response("Not found.", {
      status: 404,
      headers: { "Cache-Control": "no-store" },
    });
  }
  return new Response(new Uint8Array(file.data), {
    headers: {
      "Content-Type": file.mimeType,
      "Content-Length": String(file.byteSize),
      "Cache-Control": `public, max-age=${ONE_YEAR_IN_SECONDS}, immutable`,
      ETag: `"${file.sha256}"`,
    },
  });
}
