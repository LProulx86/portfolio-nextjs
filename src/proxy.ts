import { NextResponse, type NextRequest } from "next/server";
import { credentialsFromEnv, isAuthorized } from "@/server/basic-auth";
import { REQUEST_ID_HEADER, requestIdFrom } from "@/server/security/request";

/**
 * Gives every request an ID, which the pages, actions and logs read from the
 * x-request-id header and the response returns. Then it asks for the site
 * password on every page until the site goes public (decision 0007). Without a
 * password set, every request goes through.
 * @param request The incoming request.
 * @returns The request passed on, or a 401 asking for the password.
 */
export function proxy(request: NextRequest) {
  const requestId = requestIdFrom(request.headers);
  const expected = credentialsFromEnv();

  if (
    !expected ||
    isAuthorized(request.headers.get("authorization"), expected)
  ) {
    const headers = new Headers(request.headers);
    headers.set(REQUEST_ID_HEADER, requestId);
    const response = NextResponse.next({ request: { headers } });
    response.headers.set(REQUEST_ID_HEADER, requestId);
    return response;
  }

  return new NextResponse("Authentication required.", {
    status: 401,
    headers: {
      "WWW-Authenticate": 'Basic realm="Portfolio preview", charset="UTF-8"',
      [REQUEST_ID_HEADER]: requestId,
    },
  });
}

export const config = {
  // Fly calls the health check without a password.
  matcher: ["/((?!api/health$).*)"],
};
