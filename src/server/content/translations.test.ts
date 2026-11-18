import { describe, expect, it } from "vitest";
import { pickTranslation } from "./translations";

const fields = ["title", "body", "note"] as const;
const english = { title: "Title", body: "Body", note: null };

describe("pickTranslation", () => {
  it("uses English on English pages, with no fallback", () => {
    expect(
      pickTranslation(fields, "en", english, {
        title: "Titre",
        body: "Corps",
        note: "Note",
      }),
    ).toEqual({ values: english, fallbackFields: [] });
  });

  it("takes each empty French field from English", () => {
    expect(
      pickTranslation(fields, "fr", english, {
        title: "Titre",
        body: "  ",
        note: null,
      }),
    ).toEqual({
      values: { title: "Titre", body: "Body", note: null },
      fallbackFields: ["body"],
    });
  });

  it("falls back on every field without a French translation", () => {
    expect(pickTranslation(fields, "fr", english, undefined)).toEqual({
      values: english,
      fallbackFields: ["title", "body"],
    });
  });

  it("keeps a French text that English does not have", () => {
    expect(
      pickTranslation(fields, "fr", english, {
        title: null,
        body: null,
        note: "Note",
      }).values.note,
    ).toBe("Note");
  });
});
