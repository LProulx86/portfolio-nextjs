import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import { securityHeaders } from "./src/server/security/headers";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  experimental: {
    globalNotFound: true,
    serverActions: {
      bodySizeLimit: "100kb",
    },
    proxyClientMaxBodySize: "200kb",
  },
  /**
   * Sets the security and no-index headers of every path.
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
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

export default withNextIntl(nextConfig);
