import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { stdin, stdout } from "node:process";
import { createInterface } from "node:readline/promises";

if (existsSync(".env")) process.loadEnvFile(".env");

const ARCHIVE_NAME = "content.tgz";
const REMOTE_ARCHIVE = "/data/import.tgz";
const REMOTE_FOLDER = "/data/import";
const REMOTE_IMPORT = `cd /app && DATABASE_PATH=/data/portfolio.db CONTENT_DIR=${REMOTE_FOLDER} node dist/import-content.mjs`;

/**
 * Runs a command, with its output in this terminal.
 * @param command The program.
 * @param args Its arguments.
 * @param options How to run it.
 * @param options.cwd The folder it runs in.
 * @param options.shell Whether the program is a shell script, such as pnpm on Windows.
 * @throws {Error} When the command fails.
 */
function run(command, args, { cwd, shell = false } = {}) {
  console.log(`\n> ${command} ${args.join(" ")}`);
  const result = spawnSync(command, args, { cwd, stdio: "inherit", shell });
  if (result.error) throw result.error;
  if (result.status !== 0) {
    throw new Error(`${command} ended with code ${result.status}.`);
  }
}

/**
 * Runs a shell command on the Fly machine.
 * @param command The command.
 * @param options Who runs it.
 * @param options.asNode Whether it runs as the user the app runs as.
 */
function runOnFly(command, { asNode = false } = {}) {
  const user = asNode ? ["--user", "node"] : [];
  run("fly", ["ssh", "console", ...user, "-C", `sh -c '${command}'`]);
}

/**
 * Asks a yes or no question in the terminal.
 * @param question The question.
 * @returns True when the answer is "y" or "yes".
 */
async function confirm(question) {
  const prompt = createInterface({ input: stdin, output: stdout });
  const answer = await prompt.question(`\n${question} (y/N) `);
  prompt.close();
  return ["y", "yes", "o", "oui"].includes(answer.trim().toLowerCase());
}

/**
 * Finds the content folder named by CONTENT_DIR.
 * @returns The absolute path of the folder.
 */
function contentFolder() {
  const folder = process.env.CONTENT_DIR;
  if (!folder || !existsSync(folder)) {
    console.error("Set CONTENT_DIR to the content folder, in .env.");
    process.exit(1);
  }
  return resolve(folder);
}

/**
 * Checks the content locally, copies it to the Fly volume, imports it after a
 * dry run and a confirmation, then deletes every copy.
 */
async function deployContent() {
  const folder = contentFolder();
  run("pnpm", ["content:import", "--dry-run"], {
    shell: process.platform === "win32",
  });

  const workFolder = mkdtempSync(join(tmpdir(), "deploy-content-"));
  const archive = join(workFolder, ARCHIVE_NAME);
  try {
    run("tar", ["-czf", ARCHIVE_NAME, "-C", folder, "."], { cwd: workFolder });
    runOnFly(`rm -rf ${REMOTE_FOLDER} ${REMOTE_ARCHIVE}`);
    run("fly", ["ssh", "sftp", "put", archive, REMOTE_ARCHIVE]);
    runOnFly(
      `mkdir -p ${REMOTE_FOLDER} && tar -xzf ${REMOTE_ARCHIVE} -C ${REMOTE_FOLDER}`,
    );
    runOnFly(`${REMOTE_IMPORT} --dry-run`, { asNode: true });
    if (await confirm("Import this content into production?")) {
      runOnFly(REMOTE_IMPORT, { asNode: true });
    } else {
      console.log("Nothing was imported.");
    }
  } finally {
    console.log("\nDeleting the copies of the content.");
    rmSync(workFolder, { recursive: true, force: true });
    runOnFly(`rm -rf ${REMOTE_FOLDER} ${REMOTE_ARCHIVE}`);
  }
}

try {
  await deployContent();
} catch (error) {
  console.error(`\n${error.message}`);
  process.exit(1);
}
