import { describe, expect, it } from "vitest";
import { markPlaceholder, PLACEHOLDERS } from "./placeholders";

describe("markPlaceholder", () => {
  it("marks a label while its value is a placeholder", () => {
    expect(markPlaceholder("Source code", PLACEHOLDERS.sourceUrl)).toBe(
      "Source code [PLACEHOLDER]",
    );
  });

  it("leaves a label alone once its value is real", () => {
    expect(markPlaceholder("GitHub", "https://github.com/LProulx86")).toBe(
      "GitHub",
    );
  });
});
