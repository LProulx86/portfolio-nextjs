import type { NextConfig } from "next";
import { securityHeaders } from "./src/server/security/headers";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  experimental: {
    serverActions: {
      // Nothing uploads through a Server Action yet. Raise it for the admin
      // uploads (v0.2).
      bodySizeLimit: "100kb",
    },
  },
  /**
   * Sets the response headers of every page. Nothing is indexed until the
   * site goes public (issue #35).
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

export default nextConfig;
