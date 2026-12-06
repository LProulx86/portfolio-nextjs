import { describe, expect, it } from "vitest";
import { languageAlternates, pageMetadata } from "./page-metadata";

describe("languageAlternates", () => {
  it("gives each language and x-default for a page", () => {
    expect(languageAlternates("/work")).toEqual({
      en: "/en/work",
      fr: "/fr/work",
      "x-default": "/work",
    });
  });

  it("points x-default of the home page to the root", () => {
    expect(languageAlternates("")["x-default"]).toBe("/");
  });
});

describe("pageMetadata", () => {
  const metadata = pageMetadata({
    locale: "fr",
    path: "/about",
    title: "À propos",
    description: "Une description.",
  });

  it("uses the page in its own language as the canonical address", () => {
    expect(metadata.alternates?.canonical).toBe("/fr/about");
  });

  it("gives the Open Graph locale and the other language", () => {
    expect(metadata.openGraph).toMatchObject({
      url: "/fr/about",
      locale: "fr_CA",
      alternateLocale: ["en_CA"],
      title: "À propos",
    });
  });

  it("asks for a large Twitter card", () => {
    expect(metadata.twitter).toMatchObject({ card: "summary_large_image" });
  });

  it("falls back to the default image of its language", () => {
    expect(metadata.openGraph?.images).toEqual([
      expect.objectContaining({ url: "/fr/share.png", width: 1200 }),
    ]);
  });

  it("shares its own image, described by its title, when it has one", () => {
    const own = pageMetadata({
      locale: "fr",
      path: "/work/brio",
      title: "Brio",
      description: "Une description.",
      ownShareImage: true,
    });
    const image = { url: "/fr/work/brio/share.png", alt: "Brio" };
    expect(own.openGraph?.images).toEqual([expect.objectContaining(image)]);
    expect(own.twitter?.images).toEqual([expect.objectContaining(image)]);
  });
});
