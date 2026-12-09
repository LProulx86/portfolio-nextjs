import { runStatsCli } from "@/server/stats/cli";

process.exitCode = runStatsCli(process.argv.slice(2));
