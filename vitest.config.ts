import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

/**
 * Resolves a path from the project root.
 * @param relative The path, relative to this file.
 * @returns The absolute path.
 */
function fromRoot(relative: string): string {
  return fileURLToPath(new URL(relative, import.meta.url));
}

export default defineConfig({
  resolve: {
    alias: {
      "@": fromRoot("./src"),
      "server-only": fromRoot("./node_modules/server-only/empty.js"),
    },
  },
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
  },
});
