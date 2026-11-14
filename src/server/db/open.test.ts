import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { sql } from "drizzle-orm";
import { afterEach, describe, expect, it } from "vitest";
import { openDatabase } from "./open";

describe("openDatabase", () => {
  let dir: string | undefined;

  afterEach(() => {
    if (dir) rmSync(dir, { recursive: true, force: true });
    dir = undefined;
  });

  it("creates the file and its folder, and answers a query", () => {
    dir = mkdtempSync(join(tmpdir(), "portfolio-db-"));
    const path = join(dir, "nested", "test.db");

    const db = openDatabase(path);
    const row = db.get<{ ok: number }>(sql`select 1 as ok`);

    expect(row.ok).toBe(1);
    expect(existsSync(path)).toBe(true);
    db.$client.close();
  });

  it("turns on WAL and foreign keys", () => {
    dir = mkdtempSync(join(tmpdir(), "portfolio-db-"));
    const db = openDatabase(join(dir, "test.db"));

    expect(db.$client.pragma("journal_mode", { simple: true })).toBe("wal");
    expect(db.$client.pragma("foreign_keys", { simple: true })).toBe(1);
    db.$client.close();
  });
});
