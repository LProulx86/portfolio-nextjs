import { describe, expect, it } from "vitest";
import packageJson from "../package.json";
import { majorVersion, STACK_VERSIONS } from "./stack-versions";

describe("majorVersion", () => {
  it.each([
    ["16.4.6", "16"],
    ["^19.3.0", "19"],
    ["~5.1.0", "5"],
  ])("reads %s as %s", (range, major) => {
    expect(majorVersion(range)).toBe(major);
  });
});

describe("STACK_VERSIONS", () => {
  it("follows the versions in package.json", () => {
    expect(packageJson.dependencies.next).toMatch(
      new RegExp(`^\\D*${STACK_VERSIONS.next}\\.`),
    );
    expect(packageJson.dependencies.react).toMatch(
      new RegExp(`^\\D*${STACK_VERSIONS.react}\\.`),
    );
  });
});
