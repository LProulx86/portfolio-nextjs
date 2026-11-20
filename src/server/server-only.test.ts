import { readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

const SERVER_FOLDER = join(process.cwd(), "src/server");

/** Files that run outside Next.js, or hold nothing but types and schemas. */
const ALLOWED_WITHOUT_SERVER_ONLY = [
  // drizzle-kit loads it outside Next.js.
  "db/schema.ts",
  // Zod schemas and types, which client components may use.
  "content/schemas.ts",
  // next.config.ts loads it outside Next.js.
  "security/headers.ts",
];

/**
 * Lists the source files of a folder and its subfolders, without the tests.
 * @param folder The folder to read.
 * @returns The paths, relative to src/server.
 */
function listSourceFiles(folder: string): string[] {
  return readdirSync(folder, { recursive: true, encoding: "utf8" })
    .filter((path) => path.endsWith(".ts") && !path.endsWith(".test.ts"))
    .map((path) => relative(SERVER_FOLDER, join(folder, path)))
    .map((path) => path.replaceAll("\\", "/"));
}

describe("src/server", () => {
  it('starts every file with import "server-only"', () => {
    const missing = listSourceFiles(SERVER_FOLDER)
      .filter((path) => !ALLOWED_WITHOUT_SERVER_ONLY.includes(path))
      .filter((path) => {
        const source = readFileSync(join(SERVER_FOLDER, path), "utf8");
        return !source.startsWith('import "server-only";');
      });
    expect(missing).toEqual([]);
  });
});
