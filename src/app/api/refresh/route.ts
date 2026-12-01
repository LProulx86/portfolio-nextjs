import { revalidateTag } from "next/cache";
import { z } from "zod";
import { logger } from "@/server/logger";
import { mayRefresh } from "@/server/refresh/authorization";
import { REQUEST_ID_HEADER, safeRequestId } from "@/server/security/request";
import { parseInput } from "@/server/security/validate";

const refreshSchema = z.strictObject({
  tags: z.array(z.string().min(1).max(256)).min(1).max(500),
});

/**
 * Answers a refresh.
 * @param status The HTTP status.
 * @returns The response, never cached.
 */
function answer(status: number): Response {
  return Response.json(
    { ok: status === 200 },
    { status, headers: { "Cache-Control": "no-store" } },
  );
}

/**
 * Marks tagged content as out of date. A page keeps its previous version until
 * the new one is ready.
 * @param request The incoming request, with the shared secret and the tags.
 * @returns 200, 401 without the secret, or 400 for a wrong body.
 */
export async function POST(request: Request): Promise<Response> {
  if (!mayRefresh(request.headers.get("authorization"))) return answer(401);

  const body: unknown = await request.json().catch(() => null);
  const input = parseInput(refreshSchema, body);
  if (!input.ok) return answer(400);

  const { tags } = input.data;
  for (const tag of tags) revalidateTag(tag, "max");
  logger.info("content_refreshed", {
    requestId: safeRequestId(request.headers.get(REQUEST_ID_HEADER)),
    tags,
  });
  return answer(200);
}
