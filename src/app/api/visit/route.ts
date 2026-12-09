import { countBeacon } from "@/server/stats/beacon";
import { MAX_BEACON_LENGTH } from "@/server/stats/visit";

const NO_CONTENT = { status: 204, headers: { "Cache-Control": "no-store" } };
const TOO_LONG = { status: 413 };

/**
 * Counts a page or a click on the CV that the script of the site sends.
 * @param request The incoming request, with the path, the number of the tab
 * and, for the first page of a tab, the referrer.
 * @returns 204 whether the visit counts or not, or 413 for a body too long.
 */
export async function POST(request: Request): Promise<Response> {
  const length = Number(request.headers.get("content-length") ?? 0);
  if (length > MAX_BEACON_LENGTH) return new Response(null, TOO_LONG);
  const body = await request.text();
  if (body.length > MAX_BEACON_LENGTH) return new Response(null, TOO_LONG);
  countBeacon(body, request.headers);
  return new Response(null, NO_CONTENT);
}
