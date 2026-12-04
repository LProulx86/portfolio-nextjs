import { afterEach, describe, expect, it, vi } from "vitest";
import { personData } from "./person-data";

/**
 * Gives a translator that returns the key of each text.
 * @returns The translator.
 */
async function keyTranslator() {
  return (key: string) => `home.${key}`;
}

vi.mock("next-intl/server", () => ({ getTranslations: keyTranslator }));

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("personData", () => {
  it("describes me with the address of the page and my profiles", async () => {
    vi.stubEnv("SITE_URL", "https://site.test");
    const data = await personData("fr");
    expect(data).toMatchObject({
      "@type": "Person",
      jobTitle: "home.metaTitle",
      url: "https://site.test/fr",
    });
    expect(data.sameAs).toHaveLength(2);
  });
});
