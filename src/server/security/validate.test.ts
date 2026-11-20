import { describe, expect, it } from "vitest";
import { z } from "zod";
import { formDataToObject, parseInput } from "./validate";

const contactSchema = z.strictObject({
  name: z.string().trim().min(1).max(100),
  email: z.email(),
  message: z.string().trim().min(1).max(2000),
});

const SECRET_VALUE = "my-private-words";

describe("parseInput", () => {
  it("gives the parsed data of a valid input", () => {
    const result = parseInput(contactSchema, {
      name: " Ada ",
      email: "ada@example.com",
      message: "Hello",
    });
    expect(result).toEqual({
      ok: true,
      data: { name: "Ada", email: "ada@example.com", message: "Hello" },
    });
  });

  it("names each refused field with its code", () => {
    const result = parseInput(contactSchema, {
      name: "",
      email: "not-an-email",
      message: "x".repeat(2001),
    });
    expect(result).toEqual({
      ok: false,
      issues: [
        { field: "name", code: "too_small" },
        { field: "email", code: "invalid_format" },
        { field: "message", code: "too_big" },
      ],
    });
  });

  it("refuses a missing field, a wrong type and an unknown field", () => {
    const result = parseInput(contactSchema, {
      name: 42,
      email: "ada@example.com",
      role: "admin",
    });
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.issues.map((issue) => issue.code).sort()).toEqual([
      "invalid_type",
      "invalid_type",
      "unrecognized_keys",
    ]);
  });

  it("refuses an input that is not an object", () => {
    expect(parseInput(contactSchema, "text").ok).toBe(false);
    expect(parseInput(contactSchema, null).ok).toBe(false);
  });

  it("never repeats the value received", () => {
    const result = parseInput(contactSchema, {
      name: SECRET_VALUE.repeat(10),
      email: SECRET_VALUE,
      message: 7,
      [SECRET_VALUE]: SECRET_VALUE,
    });
    expect(JSON.stringify(result)).not.toContain(SECRET_VALUE);
  });
});

describe("formDataToObject", () => {
  it("keeps one value as is, and several as a list the schema refuses", () => {
    const formData = new FormData();
    formData.append("name", "Ada");
    formData.append("email", "ada@example.com");
    formData.append("email", "other@example.com");
    formData.append("message", "Hello");

    const fields = formDataToObject(formData);

    expect(fields).toEqual({
      name: "Ada",
      email: ["ada@example.com", "other@example.com"],
      message: "Hello",
    });
    expect(parseInput(contactSchema, fields)).toEqual({
      ok: false,
      issues: [{ field: "email", code: "invalid_type" }],
    });
  });

  it("keeps __proto__ as a field, which a strict schema refuses", () => {
    for (const values of [["x"], ["x", "y"]]) {
      const formData = new FormData();
      formData.append("name", "Ada");
      formData.append("email", "ada@example.com");
      formData.append("message", "Hello");
      for (const value of values) formData.append("__proto__", value);

      const fields = formDataToObject(formData);

      expect(Object.getPrototypeOf(fields)).toBe(Object.prototype);
      expect(Object.keys(fields)).toContain("__proto__");
      expect(parseInput(contactSchema, fields)).toEqual({
        ok: false,
        issues: [{ field: "", code: "unrecognized_keys" }],
      });
    }
  });
});

describe("parseInput, on a record schema", () => {
  it("does not repeat a key that is not a field name", () => {
    const labels = z.record(z.string(), z.string().max(5));
    const result = parseInput(labels, {
      title: "too long",
      [`${SECRET_VALUE} with spaces`]: "too long",
    });
    expect(result).toEqual({
      ok: false,
      issues: [
        { field: "title", code: "too_big" },
        { field: "*", code: "too_big" },
      ],
    });
  });
});
