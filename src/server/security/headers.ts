export type Header = { key: string; value: string };

const ONE_YEAR_IN_SECONDS = 365 * 24 * 60 * 60;

/**
 * Builds the Content Security Policy, without a nonce.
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
  return directives.join("; ");
}

/**
 * The Content Security Policy of the images. An SVG opened on its own runs no
 * script and loads nothing.
 */
export const MEDIA_CONTENT_SECURITY_POLICY =
  "default-src 'none'; style-src 'unsafe-inline'; sandbox";

/**
 * Lists the security headers of every response.
 * @param production Whether the site runs in production.
 * @returns The headers.
 */
export function securityHeaders(production: boolean): Header[] {
  return [
    {
      key: "Content-Security-Policy",
      value: contentSecurityPolicy(production),
    },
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
    { key: "X-Frame-Options", value: "DENY" },
    { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  ];
}
