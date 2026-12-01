import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as wait } from "node:timers/promises";
import Database from "better-sqlite3";

const ORIGIN = `http://127.0.0.1:${process.env.PORT || 3000}`;
const PAGES = ["/en", "/fr/about"];
const ATTEMPTS = 40;

/**
 * Runs the import script against a folder that only holds a profile.
 * @param email The email of the profile.
 */
function importProfile(email) {
  const folder = mkdtempSync(join(tmpdir(), "check-refresh-"));
  const profile = {
    name: "Refresh Check",
    location: "Nowhere",
    email,
    githubUrl: "https://example.com/github",
    linkedinUrl: "https://example.com/linkedin",
    translations: {
      en: {
        status: "published",
        headline: "Headline.",
        intro: "Intro.",
        about: "About.",
        metaDescription: "Description.",
      },
    },
  };
  // JSON is valid YAML.
  writeFileSync(join(folder, "profile.yaml"), JSON.stringify(profile));
  runScript("The site is refreshed.", [], { CONTENT_DIR: folder });
  rmSync(folder, { recursive: true });
}

/**
 * Runs the import script, and stops when it does not print what is expected.
 * @param expected The text.
 * @param args The arguments.
 * @param env The environment variables to add.
 */
function runScript(expected, args, env = {}) {
  const { stdout, stderr } = spawnSync(
    process.execPath,
    ["dist/import-content.mjs", ...args],
    { env: { ...process.env, ...env }, encoding: "utf8" },
  );
  if (!(stdout + stderr).includes(expected)) {
    throw new Error(
      `The script did not print "${expected}"\n${stdout}${stderr}`,
    );
  }
}

/**
 * Runs one statement on the database of the site.
 * @param statement The SQL.
 */
function runSql(statement) {
  const database = new Database(process.env.DATABASE_PATH);
  database.exec(statement);
  database.close();
}

/**
 * Requests a page.
 * @param path The path.
 * @returns Its HTML.
 */
async function readPage(path) {
  const response = await fetch(ORIGIN + path);
  if (!response.ok) throw new Error(`${path} answered ${response.status}.`);
  return response.text();
}

/**
 * Waits until a page shows a text.
 * @param path The path.
 * @param text The text.
 */
async function waitForText(path, text) {
  for (let attempt = 0; attempt < ATTEMPTS; attempt += 1) {
    const html = await readPage(path);
    if (html.includes(text)) return;
    await wait(250);
  }
  throw new Error(`${path} does not show ${text}.`);
}

/**
 * Waits until every checked page shows a text.
 * @param step What the text proves.
 * @param text The text.
 */
async function expectPages(step, text) {
  for (const path of PAGES) await waitForText(path, text);
  console.log(`ok: ${step}`);
}

/** Checks that an import updates the pages, and that a failure keeps them. */
async function checkRefresh() {
  importProfile("first@example.com");
  await expectPages("an import updates the pages", "first@example.com");

  importProfile("second@example.com");
  await expectPages("another import updates them", "second@example.com");

  runSql("alter table profile rename to profile_hidden");
  try {
    runScript("No new version of /en, /en/work", ["--refresh"]);
    console.log("ok: the script reports the failure");
    for (let visit = 0; visit < 3; visit += 1) {
      await wait(500);
      await expectPages("a failure keeps the pages", "second@example.com");
    }
  } finally {
    runSql("alter table profile_hidden rename to profile");
  }
}

if (process.argv.includes("--after-restart")) {
  await expectPages("a restart warms the pages up", "second@example.com");
} else {
  await checkRefresh();
}
