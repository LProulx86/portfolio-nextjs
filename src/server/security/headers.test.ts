import { describe, expect, it } from "vitest";
import nextConfig from "../../../next.config";
import { contentSecurityPolicy, securityHeaders } from "./headers";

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

  it("upgrades insecure requests in production only", () => {
    expect(contentSecurityPolicy(true)).toContain("upgrade-insecure-requests");
    expect(contentSecurityPolicy(false)).not.toContain(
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
    expect(rules).toHaveLength(1);
    expect(rules[0].source).toBe("/:path*");
    const keys = rules[0].headers.map((header) => header.key);
    expect(keys).toContain("Content-Security-Policy");
    expect(keys).toContain("X-Robots-Tag");
    expect(nextConfig.poweredByHeader).toBe(false);
  });
});
