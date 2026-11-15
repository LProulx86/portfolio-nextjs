import { existsSync } from "node:fs";
import { sql } from "drizzle-orm";
import { describe, expect, it } from "vitest";
import { createTestDb } from "./testing";

describe("createTestDb", () => {
  it("applies the migrations to a fresh file", () => {
    const { db, path, cleanup } = createTestDb();

    // Drizzle records applied migrations in this table.
    const table = db.get<{ name: string } | undefined>(
      sql`select name from sqlite_master where type = 'table' and name = '__drizzle_migrations'`,
    );
    expect(table?.name).toBe("__drizzle_migrations");

    cleanup();
    expect(existsSync(path)).toBe(false);
  });
});
