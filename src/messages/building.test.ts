import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import * as english from "./en";
import * as french from "./fr";

/** The start of a link to a file or a folder on the main branch. */
const REPOSITORY_FILE = /^(?:blob|tree)\/main\//;

/**
 * Lists the paths of the repository that a language links to from the page
 * that tells how the site is built.
 * @param messages The messages of the language.
 * @returns The paths, from the root of the repository.
 */
function linkedFiles(messages: typeof english): string[] {
  return messages.building.sections
    .flatMap((section) => section.links.map((link) => link.path))
    .filter((path) => REPOSITORY_FILE.test(path))
    .map((path) => path.replace(REPOSITORY_FILE, ""));
}

describe("links of the page that tells how the site is built", () => {
  it.each([
    ["en", english],
    ["fr", french],
  ])("lead to files of the repository in %s", (_locale, messages) => {
    const files = linkedFiles(messages);
    expect(files.length).toBeGreaterThan(0);
    expect(files.filter((file) => !existsSync(file))).toEqual([]);
  });
});
