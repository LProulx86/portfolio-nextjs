import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier/flat";
import jsdoc from "eslint-plugin-jsdoc";

const jsdocTypescript = jsdoc.configs["flat/recommended-typescript-error"];

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    ...jsdocTypescript,
    files: ["**/*.{ts,tsx,mjs}"],
    rules: {
      ...jsdocTypescript.rules,
      "jsdoc/require-jsdoc": [
        "error",
        {
          require: {
            FunctionDeclaration: true,
            FunctionExpression: true,
            ArrowFunctionExpression: true,
            MethodDefinition: true,
          },
          checkGetters: true,
          checkSetters: true,
        },
      ],
    },
  },
  {
    files: ["src/app/**", "src/components/**"],
    ignores: ["src/app/api/health/route.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["drizzle-orm", "drizzle-orm/*", "better-sqlite3"],
              message: "Read content through @/server/content.",
            },
            {
              group: ["@/server/db", "@/server/db/*", "**/server/db/*"],
              message: "Read content through @/server/content.",
            },
          ],
        },
      ],
    },
  },
  prettier,
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "drizzle/**",
    "data/**",
    "dist/**",
  ]),
]);

export default eslintConfig;
