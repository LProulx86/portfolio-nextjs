import "server-only";
import type { z } from "zod";

/** One refused field: where it is and why, never what was sent. */
export type InputIssue = { field: string; code: string };

export type InputResult<Output> =
  { ok: true; data: Output } | { ok: false; issues: InputIssue[] };

/**
 * Checks the input of a Server Action or a route handler against its schema.
 * The issues name the field and the zod code, which the page translates, and
 * never repeat the value received, so they are safe to return and to log.
 * @param schema The schema of the expected input.
 * @param input What the visitor sent.
 * @returns The parsed data, or the refused fields.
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
      field: issue.path.map(String).join("."),
      code: issue.code,
    })),
  };
}

/**
 * Turns the fields of a form into an object, to check it with parseInput. A
 * field sent several times keeps all its values, so a schema expecting one
 * value refuses it.
 * @param formData The form a Server Action received.
 * @returns The fields, by name.
 */
export function formDataToObject(formData: FormData): Record<string, unknown> {
  const fields: Record<string, unknown> = {};
  for (const name of new Set(formData.keys())) {
    const values = formData.getAll(name);
    fields[name] = values.length === 1 ? values[0] : values;
  }
  return fields;
}
