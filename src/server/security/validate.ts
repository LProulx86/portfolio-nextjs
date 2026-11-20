import "server-only";
import type { z } from "zod";

/**
 * One refused field: where it is and why, never what was sent. The field is
 * empty for a problem with the whole input, such as an unknown field.
 */
export type InputIssue = { field: string; code: string };

export type InputResult<Output> =
  { ok: true; data: Output } | { ok: false; issues: InputIssue[] };

/** A field name the schema could have written. Others are replaced by "*". */
const SAFE_PATH_PART = /^[A-Za-z][A-Za-z0-9_-]{0,63}$/;

/**
 * Writes the path of an issue, replacing a part that is not a field name
 * with "*".
 * @param path The zod path of the issue.
 * @returns For example "translations.fr.title" or "links.0".
 */
function fieldOf(path: PropertyKey[]): string {
  return path
    .map((part) => {
      if (typeof part === "number") return String(part);
      if (typeof part === "string" && SAFE_PATH_PART.test(part)) return part;
      return "*";
    })
    .join(".");
}

/**
 * Checks the input of a Server Action or a route handler against its schema.
 * @param schema The schema of the expected input.
 * @param input What the visitor sent.
 * @returns The parsed data, or the field and zod code of each issue, without
 * the values received.
 */
export function parseInput<Schema extends z.ZodType>(
  schema: Schema,
  input: unknown,
): InputResult<z.output<Schema>> {
  const result = schema.safeParse(input);
  if (result.success) return { ok: true, data: result.data };
  return {
    ok: false,
    issues: result.error.issues.map((issue) => ({
      field: fieldOf(issue.path),
      code: issue.code,
    })),
  };
}

/**
 * Turns the fields of a form into an object, to check it with parseInput.
 * @param formData The form a Server Action received.
 * @returns The fields, by name: one value as is, several values as a list.
 * Every name is an own field, "__proto__" included.
 */
export function formDataToObject(formData: FormData): Record<string, unknown> {
  return Object.fromEntries(
    [...new Set(formData.keys())].map((name) => {
      const values = formData.getAll(name);
      return [name, values.length === 1 ? values[0] : values];
    }),
  );
}
