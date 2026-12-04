import { connection } from "next/server";
import { isLocale } from "@/i18n/locales";
import { getCvFile, type CvFile } from "@/server/content";
import { inlineDisposition } from "./disposition";

const ONE_HOUR_IN_SECONDS = 60 * 60;

/**
 * Answers that there is no CV to serve.
 * @returns A 404 response, never cached.
 */
function notFound(): Response {
  return new Response("Not found.", {
    status: 404,
    headers: { "Cache-Control": "no-store" },
  });
}

/**
 * Gives the headers every answer for a CV carries.
 * @param file The CV.
 * @returns The cache headers and the validators.
 */
function cacheHeaders(file: CvFile): Record<string, string> {
  return {
    "Cache-Control": `public, max-age=${ONE_HOUR_IN_SECONDS}, must-revalidate`,
    ETag: `"${file.sha256}"`,
    "Last-Modified": file.updatedAt.toUTCString(),
  };
}

/**
 * Tells whether the browser already has this version of the CV.
 * @param request The incoming request.
 * @param file The CV.
 * @returns True when `If-None-Match` lists its ETag, weak or not, or is `*`.
 */
function browserHasVersion(request: Request, file: CvFile): boolean {
  const header = request.headers.get("if-none-match");
  if (!header) return false;
  return header
    .split(",")
    .map((tag) => tag.trim().replace(/^W\//, ""))
    .some((tag) => tag === "*" || tag === `"${file.sha256}"`);
}

/**
 * Serves the CV of a language, or the English one while the French one is
 * missing.
 * @param request The incoming request.
 * @param context The route context.
 * @param context.params The language from the URL.
 * @returns The PDF, 304 when the browser has it already, or 404.
 */
export async function GET(
  request: Request,
  { params }: RouteContext<"/[locale]/cv.pdf">,
) {
  await connection();
  const { locale } = await params;
  if (!isLocale(locale)) return notFound();
  const file = getCvFile(locale);
  if (!file) return notFound();
  if (browserHasVersion(request, file)) {
    return new Response(null, { status: 304, headers: cacheHeaders(file) });
  }
  return new Response(new Uint8Array(file.data), {
    headers: {
      ...cacheHeaders(file),
      "Content-Type": file.mimeType,
      "Content-Length": String(file.byteSize),
      "Content-Disposition": inlineDisposition(file.filename),
    },
  });
}
