import { createTranslator } from "next-intl";
import { describe, expect, it } from "vitest";
import { PROFILE } from "@/profile";
import * as english from "./en";
import * as french from "./fr";

describe("home texts", () => {
  it.each(["en", "fr"] as const)(
    "keeps the meta description within 160 characters in %s",
    (locale) => {
      const messages = locale === "en" ? english : french;
      const translate = createTranslator({
        locale,
        messages,
        namespace: "home",
      });
      const description = translate("metaDescription", {
        name: PROFILE.name,
        location: PROFILE.location,
      });
      expect(description.length).toBeLessThanOrEqual(160);
    },
  );
});

/**
 * Builds the translator of the case study texts in a language.
 * @param locale The language.
 * @returns The translator.
 */
function caseStudiesIn(locale: "en" | "fr") {
  const messages = locale === "en" ? english : french;
  return createTranslator({ locale, messages, namespace: "caseStudies" });
}

describe("case study texts", () => {
  it.each([
    ["en", 1, "1 project"],
    ["en", 3, "3 projects"],
    ["fr", 1, "1 projet"],
    ["fr", 3, "3 projets"],
  ] as const)("counts the projects in %s: %i", (locale, count, expected) => {
    expect(caseStudiesIn(locale)("count", { count })).toBe(expected);
  });

  it.each([
    ["en", 3, 3, "team of 3"],
    ["en", 2, 3, "team of 2 to 3"],
    ["fr", 3, 3, "équipe de 3"],
    ["fr", 2, 3, "équipe de 2 à 3"],
  ] as const)(
    "writes the team size in %s: %i to %i",
    (locale, min, max, expected) => {
      const size = min === max ? "exact" : "range";
      expect(caseStudiesIn(locale)("team", { size, min, max })).toBe(expected);
    },
  );
});
