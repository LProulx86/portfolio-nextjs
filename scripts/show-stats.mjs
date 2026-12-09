import { spawnSync } from "node:child_process";
import { existsSync, writeFileSync } from "node:fs";

if (existsSync(".env")) process.loadEnvFile(".env");

const USAGE = `Usage: pnpm stats [--days N] [--csv FILE] [--local]

  --days N    Read the last N days, from 1 to 90. 30 by default.
  --csv FILE  Save every visit in FILE, as CSV, instead of the report.
  --local     Read the local database instead of production on Fly.`;

const REMOTE_STATS =
  "cd /app && DATABASE_PATH=/data/portfolio.db node dist/stats.mjs";

/**
 * Reads the command line options.
 * @param args The arguments after the script name.
 * @returns The options, or null when they are wrong.
 */
function parseOptions(args) {
  const options = { days: null, csvFile: null, local: false };
  for (let index = 0; index < args.length; index++) {
    const arg = args[index];
    if (arg === "--local") options.local = true;
    else if (arg === "--days" && /^\d+$/.test(args[index + 1] ?? "")) {
      options.days = args[++index];
    } else if (arg === "--csv" && args[index + 1]) {
      options.csvFile = args[++index];
    } else return null;
  }
  return options;
}

/**
 * Gives the arguments of the stats script.
 * @param options The command line options.
 * @returns Its arguments, such as --days 7 --csv.
 */
function statsArgs(options) {
  return [
    ...(options.days ? ["--days", options.days] : []),
    ...(options.csvFile ? ["--csv"] : []),
  ];
}

/**
 * Runs a command and gives its result.
 * @param command The program, or a whole shell command when there are no
 * arguments.
 * @param args Its arguments.
 * @param capture Whether to keep the output instead of printing it.
 * @returns The result of the command.
 * @throws {Error} When the command fails.
 */
function run(command, args, capture) {
  const result = spawnSync(command, args, {
    stdio: ["inherit", capture ? "pipe" : "inherit", "inherit"],
    encoding: "utf8",
    shell: args.length === 0,
  });
  if (result.error) throw result.error;
  if (result.status !== 0) {
    throw new Error(`${command} ended with code ${result.status}.`);
  }
  return result;
}

/**
 * Runs the stats script on this machine or on Fly.
 * @param options The command line options.
 * @returns What the script printed, when it is kept for the CSV file.
 */
function runStats(options) {
  const args = statsArgs(options);
  const capture = options.csvFile !== null;
  if (options.local) {
    run("pnpm --silent stats:build", [], false);
    return run("node", ["dist/stats.mjs", ...args], capture).stdout;
  }
  const command = `sh -c '${REMOTE_STATS} ${args.join(" ")}'`;
  return run(
    "fly",
    ["ssh", "console", "--user", "node", "-C", command],
    capture,
  ).stdout;
}

const options = parseOptions(process.argv.slice(2));
if (!options) {
  console.error(USAGE);
  process.exit(1);
}
try {
  const output = runStats(options);
  if (options.csvFile) {
    writeFileSync(options.csvFile, output.replaceAll("\r\n", "\n"));
    console.log(`Saved ${options.csvFile}.`);
  }
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
