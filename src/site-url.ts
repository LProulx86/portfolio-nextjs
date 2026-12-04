/** The address of the site in local development. */
const LOCAL_SITE_URL = "http://localhost:3000";

/**
 * Gives the public address of the site, from SITE_URL.
 * @returns The address, or localhost when SITE_URL is not set.
 */
export function siteUrl(): URL {
  return new URL(process.env.SITE_URL || LOCAL_SITE_URL);
}

/**
 * Stops a production server that does not know its public address, or whose
 * address is not an origin such as https://example.com.
 * @throws {Error} When SITE_URL is missing, invalid, or has a path.
 */
export function requireSiteUrl(): void {
  if (!process.env.SITE_URL) {
    throw new Error("SITE_URL is not set (docs/seo.md).");
  }
  if (!URL.canParse(process.env.SITE_URL)) {
    throw new Error("SITE_URL is not a valid address (docs/seo.md).");
  }
  if (siteUrl().pathname !== "/") {
    throw new Error("SITE_URL must have no path (docs/seo.md).");
  }
}
