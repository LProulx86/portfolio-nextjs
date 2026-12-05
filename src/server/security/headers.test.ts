import { describe, expect, it } from "vitest";
import nextConfig from "../../../next.config";
import {
  contentSecurityPolicy,
  MEDIA_CONTENT_SECURITY_POLICY,
  securityHeaders,
} from "./headers";

/**
 * Finds the value of one header.
 * @param production Whether the site runs in production.
 * @param key The header name.
 * @returns Its value.
 */
function headerValue(production: boolean, key: string) {
  return securityHeaders(production).find((header) => header.key === key)
    ?.value;
}

describe("contentSecurityPolicy", () => {
  it("allows nothing from another origin", () => {
    const policy = contentSecurityPolicy(true);
    expect(policy).not.toMatch(/https?:/);
    expect(policy).toContain("default-src 'self'");
    expect(policy).toContain("object-src 'none'");
    expect(policy).toContain("frame-ancestors 'none'");
    expect(policy).toContain("form-action 'self'");
  });

  it("allows eval in development only", () => {
    expect(contentSecurityPolicy(true)).not.toContain("'unsafe-eval'");
    expect(contentSecurityPolicy(false)).toContain("'unsafe-eval'");
  });

  it("does not upgrade requests, so a production build works over HTTP", () => {
    expect(contentSecurityPolicy(true)).not.toContain(
      "upgrade-insecure-requests",
    );
  });
});

describe("securityHeaders", () => {
  it("sets HSTS for one year", () => {
    expect(headerValue(true, "Strict-Transport-Security")).toBe(
      "max-age=31536000",
    );
  });

  it("forbids framing, sniffing and browser features", () => {
    expect(headerValue(true, "X-Frame-Options")).toBe("DENY");
    expect(headerValue(true, "X-Content-Type-Options")).toBe("nosniff");
    expect(headerValue(true, "Permissions-Policy")).toContain("camera=()");
    expect(headerValue(true, "Cross-Origin-Opener-Policy")).toBe("same-origin");
  });
});

describe("next.config", () => {
  it("applies the headers to every path and hides the framework", async () => {
    const rules = await nextConfig.headers!();
    expect(rules).toHaveLength(2);
    expect(rules[0].source).toBe("/:path*");
    const keys = rules[0].headers.map((header) => header.key);
    expect(keys).toContain("Content-Security-Policy");
    expect(keys).not.toContain("X-Robots-Tag");
    expect(nextConfig.poweredByHeader).toBe(false);
  });

  it("gives the images a policy that runs no script and loads nothing", async () => {
    const [, media] = await nextConfig.headers!();
    expect(media.source).toBe("/media/:path*");
    expect(media.headers).toEqual([
      { key: "Content-Security-Policy", value: MEDIA_CONTENT_SECURITY_POLICY },
    ]);
    expect(MEDIA_CONTENT_SECURITY_POLICY).toContain("default-src 'none'");
    expect(MEDIA_CONTENT_SECURITY_POLICY).toContain("sandbox");
  });
});
