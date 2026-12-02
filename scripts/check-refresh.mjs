import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as wait } from "node:timers/promises";
import Database from "better-sqlite3";

const ORIGIN = `http://127.0.0.1:${process.env.PORT || 3000}`;
const PAGES = [
  "/en",
  "/en/work",
  "/en/work/refresh-check",
  "/fr",
  "/fr/work",
  "/fr/work/refresh-check",
];
const ATTEMPTS = 40;

/**
 * Runs the import script against a folder that only holds one case study.
 * @param title The English title of the case study.
 */
function importCaseStudy(title) {
  const folder = mkdtempSync(join(tmpdir(), "check-refresh-"));
  const studyFolder = join(folder, "case-studies", "refresh-check");
  const caseStudy = {
    status: "published",
    disclosure: "anonymized",
    periodStart: "2024-01",
    teamMin: 1,
    teamMax: 1,
    translations: {
      en: {
        status: "published",
        title,
        summary: "Summary.",
        role: "Role.",
        problem: "Problem.",
        myRole: "My role.",
        choices: "Choices.",
        result: "Result.",
      },
    },
  };
  mkdirSync(studyFolder, { recursive: true });
  // JSON is valid YAML.
  writeFileSync(
    join(studyFolder, "case-study.yaml"),
    JSON.stringify(caseStudy),
  );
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
  importCaseStudy("First title");
  await expectPages("an import updates the pages", "First title");

  importCaseStudy("Second title");
  await expectPages("another import updates them", "Second title");

  runSql("alter table case_study_translation rename to hidden");
  try {
    runScript(`No new version of ${PAGES.join(", ")}`, ["--refresh"]);
    console.log("ok: the script reports the failure");
    for (let visit = 0; visit < 3; visit += 1) {
      await wait(500);
      await expectPages("a failure keeps the pages", "Second title");
    }
  } finally {
    runSql("alter table hidden rename to case_study_translation");
  }
}

if (process.argv.includes("--after-restart")) {
  await expectPages("a restart warms the pages up", "Second title");
} else {
  await checkRefresh();
}
