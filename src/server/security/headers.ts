export type Header = { key: string; value: string };

const ONE_YEAR_IN_SECONDS = 365 * 24 * 60 * 60;

/**
 * Builds the Content Security Policy. It has no nonce: a nonce makes every page
 * dynamic, which Cache Components cannot prerender. Next.js needs
 * 'unsafe-inline' for its inline scripts, and React needs 'unsafe-eval' in
 * development only.
 * @param production Whether the site runs in production.
 * @returns The policy, on one line.
 */
export function contentSecurityPolicy(production: boolean): string {
  const scriptSources = production
    ? "'self' 'unsafe-inline'"
    : "'self' 'unsafe-inline' 'unsafe-eval'";
  const directives = [
    "default-src 'self'",
    `script-src ${scriptSources}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self'",
    "connect-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ];
  // Local development runs on plain HTTP.
  if (production) directives.push("upgrade-insecure-requests");
  return directives.join("; ");
}

/**
 * Lists the security headers of every response. docs/security.md explains each
 * one.
 * @param production Whether the site runs in production.
 * @returns The headers.
 */
export function securityHeaders(production: boolean): Header[] {
  return [
    {
      key: "Content-Security-Policy",
      value: contentSecurityPolicy(production),
    },
    // includeSubDomains and preload wait for the domain (issue #35).
    {
      key: "Strict-Transport-Security",
      value: `max-age=${ONE_YEAR_IN_SECONDS}`,
    },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    {
      key: "Permissions-Policy",
      value:
        "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()",
    },
    // Older browsers ignore frame-ancestors.
    { key: "X-Frame-Options", value: "DENY" },
    { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  ];
}
