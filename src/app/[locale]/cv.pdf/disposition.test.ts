import { describe, expect, it } from "vitest";
import { inlineDisposition } from "./disposition";

describe("inlineDisposition", () => {
  it("names an ASCII file as it is", () => {
    expect(inlineDisposition("cv-en.pdf")).toBe(
      `inline; filename="cv-en.pdf"; filename*=UTF-8''cv-en.pdf`,
    );
  });

  it("drops the accents from the plain name and keeps them in the UTF-8 one", () => {
    expect(inlineDisposition("cv-français.pdf")).toBe(
      `inline; filename="cv-francais.pdf"; filename*=UTF-8''cv-fran%C3%A7ais.pdf`,
    );
  });

  it("removes the quotes that would end the plain name", () => {
    expect(inlineDisposition('a"b.pdf')).toContain('filename="ab.pdf"');
  });
});
