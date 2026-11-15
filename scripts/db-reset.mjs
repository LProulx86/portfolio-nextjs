// Deletes the local SQLite database. `pnpm db:reset` then recreates it from
// the migrations. It only ever touches the file named by DATABASE_PATH.
import { existsSync, rmSync } from "node:fs";

if (existsSync(".env")) process.loadEnvFile(".env");

if (process.env.NODE_ENV === "production") {
  console.error("db:reset refuses to run with NODE_ENV=production.");
  process.exit(1);
}

const path = process.env.DATABASE_PATH || "data/local.db";

// WAL mode keeps two companion files next to the database.
for (const file of [path, `${path}-wal`, `${path}-shm`]) {
  if (existsSync(file)) {
    rmSync(file);
    console.log(`Deleted ${file}`);
  }
}
