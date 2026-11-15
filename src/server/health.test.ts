import { describe, expect, it } from "vitest";
import { createTestDb } from "./db/testing";
import { checkDatabase } from "./health";

describe("checkDatabase", () => {
  it("is ok when the database answers", () => {
    const { db, cleanup } = createTestDb();
    expect(checkDatabase(db)).toEqual({ ok: true });
    cleanup();
  });

  it("reports an error, without throwing, when the database is closed", () => {
    const { db, cleanup } = createTestDb();
    db.$client.close();

    const result = checkDatabase(db);

    expect(result.ok).toBe(false);
    cleanup();
  });
});
