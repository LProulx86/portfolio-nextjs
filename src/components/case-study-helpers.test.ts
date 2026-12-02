import { describe, expect, it } from "vitest";
import { placeInList } from "./case-study-order";
import { splitParagraphs } from "./plain-text";

describe("splitParagraphs", () => {
  it("splits on blank lines and keeps a line break inside a paragraph", () => {
    expect(
      splitParagraphs("First line\nsame paragraph.\n\n  \nSecond.\n"),
    ).toEqual(["First line\nsame paragraph.", "Second."]);
  });

  it("gives no paragraph for an empty text", () => {
    expect(splitParagraphs(" \n\n ")).toEqual([]);
  });
});

describe("placeInList", () => {
  const items = [{ slug: "a" }, { slug: "b" }, { slug: "c" }];

  it("loops from the first case study to the last one", () => {
    expect(placeInList(items, "a")).toEqual({
      index: 0,
      total: 3,
      previous: { slug: "c" },
      next: { slug: "b" },
    });
  });

  it("has no previous or next case study when it is alone", () => {
    expect(placeInList([{ slug: "a" }], "a")).toEqual({
      index: 0,
      total: 1,
      previous: null,
      next: null,
    });
  });

  it("gives null for a case study not in the list", () => {
    expect(placeInList(items, "z")).toBeNull();
  });
});
