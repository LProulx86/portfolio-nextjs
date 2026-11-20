import { NextResponse, type NextRequest } from "next/server";
import { credentialsFromEnv, isAuthorized } from "@/server/basic-auth";
import { REQUEST_ID_HEADER, requestIdFrom } from "@/server/security/request";

const HEALTH_PATH = "/api/health";

/**
 * Tells whether a request may go through without the site password.
 * @param request The incoming request.
 * @returns True when no password is set, for the health check, or when the
 * request carries the password.
 */
function passesPassword(request: NextRequest): boolean {
  const expected = credentialsFromEnv();
  if (!expected || request.nextUrl.pathname === HEALTH_PATH) return true;
  return isAuthorized(request.headers.get("authorization"), expected);
}

/**
 * Gives every request an ID in the x-request-id header of the request and of
 * the response, then asks for the site password on every page but the health
 * check.
 * @param request The incoming request.
 * @returns The request passed on, or a 401 asking for the password.
 */
export function proxy(request: NextRequest) {
  const requestId = requestIdFrom(request.headers);

  if (passesPassword(request)) {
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
