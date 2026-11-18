import type { MetadataRoute } from "next";

/**
 * Builds robots.txt. Nothing is indexed until the site goes public
 * (issue #35).
 * @returns Rules that disallow every path.
 */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", disallow: "/" } };
}
