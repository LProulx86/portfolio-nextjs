import { NextResponse, type NextRequest } from "next/server";
import { credentialsFromEnv, isAuthorized } from "@/server/basic-auth";

/**
 * Asks for the site password on every page until the site goes public
 * (decision 0007). Without a password set, every request goes through.
 * @param request The incoming request.
 * @returns The request passed on, or a 401 asking for the password.
 */
export function proxy(request: NextRequest) {
  const expected = credentialsFromEnv();
  if (!expected) return NextResponse.next();

  if (isAuthorized(request.headers.get("authorization"), expected)) {
    return NextResponse.next();
  }

  return new NextResponse("Authentication required.", {
    status: 401,
    headers: {
      "WWW-Authenticate": 'Basic realm="Portfolio preview", charset="UTF-8"',
    },
  });
}

export const config = {
  // Fly calls the health check without a password.
  matcher: ["/((?!api/health$).*)"],
};
