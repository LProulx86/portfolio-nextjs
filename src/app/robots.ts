import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { siteUrl } from "@/site-url";

/**
 * Builds robots.txt: every crawler may read the pages, but not the API.
 * @returns The rules and the sitemap address.
 */
export default async function robots(): Promise<MetadataRoute.Robots> {
  await connection();
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/api/" },
    sitemap: new URL("/sitemap.xml", siteUrl()).href,
  };
}
