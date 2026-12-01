import { describe, expect, it } from "vitest";
import { findSvgProblems } from "./svg";

/**
 * Wraps markup in an SVG element.
 * @param inner The markup inside the SVG.
 * @returns The SVG text.
 */
function svg(inner: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 10 10">${inner}</svg>`;
}

describe("findSvgProblems", () => {
  it("accepts a plain diagram with internal references", () => {
    const diagram = svg(
      '<defs><marker id="arrow"/></defs><path d="M0 0" marker-end="url(#arrow)"/><use href="#arrow"/><use xlink:href="#arrow"/>',
    );
    expect(findSvgProblems(diagram)).toEqual([]);
  });

  it.each([
    [
      "<script>alert(1)</script>",
      "elements a diagram does not need (<script>)",
    ],
    [
      '<svg:script xmlns:svg="http://www.w3.org/2000/svg">alert(1)</svg:script>',
      "elements a diagram does not need (<script>)",
    ],
    [
      '<a><animate attributeName="href" to="javascript:alert(1)"/></a>',
      "elements a diagram does not need (<a>, <animate>)",
    ],
    [
      "<foreignObject><div/></foreignObject>",
      "elements a diagram does not need (<foreignObject>, <div>)",
    ],
    ['<rect onload="alert(1)"/>', "an on* event attribute"],
    [
      '<image href="https://example.com/a.png"/>',
      "a link to something outside the file",
    ],
    [
      '<a xlink:href="javascript:alert(1)"/>',
      "a link to something outside the file",
    ],
    [
      '<rect fill="url(https://example.com/a.svg#p)"/>',
      "a url() pointing outside the file",
    ],
    ["<style>@import 'https://example.com/a.css';</style>", "a CSS @import"],
  ])("refuses %s", (inner, reason) => {
    expect(findSvgProblems(svg(inner))).toContain(reason);
  });

  it("refuses an encoding other than UTF-8", () => {
    expect(
      findSvgProblems(`<?xml version="1.0" encoding="UTF-16"?>${svg("")}`),
    ).toContain("an encoding other than UTF-8");
    expect(
      findSvgProblems(`<?xml version="1.0" encoding="UTF-8"?>${svg("")}`),
    ).toEqual([]);
  });

  it("refuses a DOCTYPE", () => {
    expect(
      findSvgProblems(`<!DOCTYPE svg [<!ENTITY x "y">]>${svg("")}`),
    ).toContain("a DOCTYPE or ENTITY declaration");
  });
});
