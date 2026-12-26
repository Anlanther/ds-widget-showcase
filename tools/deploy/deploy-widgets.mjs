import path from "node:path";
import { fileURLToPath } from "node:url";
import { runDeployWidgetsCli } from "./deploy-widgets-cli.mjs";

export { parseArguments } from "./deploy-widgets-cli.mjs";
export { deployProjectWidgets } from "./deploy-project-widgets.mjs";
export { formatDeployedProjectSummary } from "./deployment-manifest.mjs";
export { verifyWidgetBuildOutputs } from "./widget-build-verification.mjs";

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
