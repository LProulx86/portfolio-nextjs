import { describe, expect, it } from "vitest";
import { credentialsFromEnv, isAuthorized } from "./basic-auth";

const expected = { username: "preview", password: "correct horse" };
/**
 * Builds a Basic Authorization header.
 * @param text The "username:password" text to encode.
 * @returns The header value.
 */
function header(text: string): string {
  return `Basic ${Buffer.from(text).toString("base64")}`;
}

describe("credentialsFromEnv", () => {
  it("is off without a password", () => {
    expect(credentialsFromEnv({})).toBeNull();
  });

  it("defaults the username", () => {
    expect(credentialsFromEnv({ BASIC_AUTH_PASSWORD: "x" })).toEqual({
      username: "preview",
      password: "x",
    });
  });
});

describe("isAuthorized", () => {
  it("accepts the right credentials", () => {
    expect(isAuthorized(header("preview:correct horse"), expected)).toBe(true);
  });

  it("accepts a password that contains a colon", () => {
    expect(
      isAuthorized(header("preview:a:b"), {
        username: "preview",
        password: "a:b",
      }),
    ).toBe(true);
  });

  it.each([
    ["no header", null],
    ["another scheme", "Bearer abc"],
    ["a wrong password", header("preview:wrong")],
    ["a wrong username", header("admin:correct horse")],
    ["no colon", header("previewcorrect horse")],
    ["an empty value", "Basic "],
  ])("refuses %s", (_, value) => {
    expect(isAuthorized(value, expected)).toBe(false);
  });
});
