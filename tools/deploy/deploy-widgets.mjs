import path from "node:path";
import { fileURLToPath } from "node:url";
import { runDeployWidgetsCli } from "./widget-deployment/deploy-widgets-cli.mjs";

const isMain =
    typeof process.argv[1] === "string" &&
    path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMain) {
    try {
        runDeployWidgetsCli();
    } catch (error) {
        console.error(
            `[deploy] ${error instanceof Error ? error.message : String(error)}`,
        );
        process.exit(1);
    }
}
