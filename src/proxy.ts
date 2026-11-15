import { NextResponse, type NextRequest } from "next/server";
import { credentialsFromEnv, isAuthorized } from "@/server/basic-auth";

// Until the site goes public, every page asks for a password (decision 0006).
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
  // Everything except the health check, which Fly calls without a password.
  matcher: ["/((?!api/health$).*)"],
};
