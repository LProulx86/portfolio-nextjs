import type { MetadataRoute } from "next";

// Nothing is indexed until the site goes public (issue #35).
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", disallow: "/" } };
}
