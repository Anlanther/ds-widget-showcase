import path from "node:path";
import { fileURLToPath } from "node:url";
import { runDeployWidgetsCli } from "./widget-deployment/deploy-widgets-cli.mjs";

export { parseArguments } from "./widget-deployment/deploy-widgets-cli.mjs";
export { deployProjectWidgets } from "./widget-deployment/deploy-project-widgets.mjs";
export { formatDeployedProjectSummary } from "./widget-deployment/deployment-manifest.mjs";
export { verifyWidgetBuildOutputs } from "./widget-deployment/widget-build-verification.mjs";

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
