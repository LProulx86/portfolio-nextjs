import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import {
  MEDIA_CONTENT_SECURITY_POLICY,
  securityHeaders,
} from "./src/server/security/headers";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  images: {
    localPatterns: [{ pathname: "/media/**", search: "" }],
    qualities: [75],
  },
  experimental: {
    globalNotFound: true,
    isrFlushToDisk: false,
    serverActions: {
      bodySizeLimit: "100kb",
    },
    proxyClientMaxBodySize: "200kb",
  },
  /**
   * Sets the security and no-index headers of every path, and a stricter
   * policy for the images.
   * @returns The header rules.
   */
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          ...securityHeaders(process.env.NODE_ENV === "production"),
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
        ],
      },
      {
        source: "/media/:path*",
        headers: [
          {
            key: "Content-Security-Policy",
            value: MEDIA_CONTENT_SECURITY_POLICY,
          },
        ],
      },
    ];
  },
};

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

export default withNextIntl(nextConfig);
