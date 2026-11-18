import { existsSync, rmSync } from "node:fs";

if (existsSync(".env")) process.loadEnvFile(".env");

if (process.env.NODE_ENV === "production") {
  console.error("db:reset refuses to run with NODE_ENV=production.");
  process.exit(1);
}

const path = process.env.DATABASE_PATH || "data/local.db";
const walFiles = [`${path}-wal`, `${path}-shm`];

for (const file of [path, ...walFiles]) {
  if (existsSync(file)) {
    rmSync(file);
    console.log(`Deleted ${file}`);
  }
}
