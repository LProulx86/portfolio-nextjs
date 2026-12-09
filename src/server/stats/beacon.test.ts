import { describe, expect, it, vi } from "vitest";
import { createMinuteLimit } from "./beacon";

vi.mock("@/server/db/client", () => ({ db: {} }));

describe("createMinuteLimit", () => {
  it("allows the most saves in a minute, then refuses until the next one", () => {
    const allow = createMinuteLimit(2);
    expect([allow(1000), allow(2000), allow(3000)]).toEqual([
      true,
      true,
      false,
    ]);
    expect(allow(61_000)).toBe(true);
  });
});
