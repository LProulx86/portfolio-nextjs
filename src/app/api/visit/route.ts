import { countBeacon } from "@/server/stats/beacon";
import { MAX_BEACON_LENGTH } from "@/server/stats/visit";

const NO_CONTENT = { status: 204, headers: { "Cache-Control": "no-store" } };

/**
 * Tells whether a request announces a body short enough to read.
 * @param request The incoming request.
 * @returns True when Content-Length is a number from 1 to MAX_BEACON_LENGTH.
 */
function hasShortBody(request: Request): boolean {
  const header = request.headers.get("content-length");
  if (header === null || !/^\d+$/.test(header)) return false;
  const length = Number(header);
  return length >= 1 && length <= MAX_BEACON_LENGTH;
}

/**
 * Counts a page or a click on the CV that the script of the site sends.
 * @param request The incoming request, with the path, the number of the tab
 * and, for the first page loaded from another site, the referrer.
 * @returns 204 whether the visit counts or not, or 413 for a body with no
 * length or too long.
 */
export async function POST(request: Request): Promise<Response> {
  if (!hasShortBody(request)) return new Response(null, { status: 413 });
  countBeacon(await request.text(), request.headers);
  return new Response(null, NO_CONTENT);
}
