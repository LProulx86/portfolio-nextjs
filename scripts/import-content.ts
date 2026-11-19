import { runImportCli } from "@/server/import/cli";

process.exitCode = await runImportCli(process.argv.slice(2));
