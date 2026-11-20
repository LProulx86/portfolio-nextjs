import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const SERVER_FOLDER = join(process.cwd(), "src/server");

const SOURCE_FILE = /\.tsx?$/;
const TEST_FILE = /\.test\.tsx?$/;

/** Files allowed without server-only, listed in docs/security.md. */
const ALLOWED_WITHOUT_SERVER_ONLY = [
  "db/schema.ts",
  "content/schemas.ts",
  "security/headers.ts",
];

/**
 * Lists the source files of src/server and its subfolders, without the tests.
 * @returns The paths, relative to src/server.
 */
function listSourceFiles(): string[] {
  return readdirSync(SERVER_FOLDER, { recursive: true, encoding: "utf8" })
    .filter((path) => SOURCE_FILE.test(path) && !TEST_FILE.test(path))
    .map((path) => path.replaceAll("\\", "/"));
}

describe("src/server", () => {
  it('starts every file with import "server-only"', () => {
    const missing = listSourceFiles()
      .filter((path) => !ALLOWED_WITHOUT_SERVER_ONLY.includes(path))
      .filter((path) => {
        const source = readFileSync(join(SERVER_FOLDER, path), "utf8");
        return !source.startsWith('import "server-only";');
      });
    expect(missing).toEqual([]);
  });
});
