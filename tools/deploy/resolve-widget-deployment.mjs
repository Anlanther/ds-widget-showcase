import path from "node:path";
import { fileURLToPath } from "node:url";
import { runResolveDeploymentCli } from "./plan/deployment-cli.mjs";

const isMain =
    typeof process.argv[1] === "string" &&
    path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMain) {
    try {
        runResolveDeploymentCli();
    } catch (error) {
        console.error(
            `[deploy] ${error instanceof Error ? error.message : String(error)}`,
        );
        process.exit(1);
    }
}
