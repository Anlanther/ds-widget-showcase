import path from "node:path";
import { fileURLToPath } from "node:url";
import { runResolveDeploymentCli } from "./deployment-cli.mjs";
import { resolveDeploymentVersion as resolveVersion } from "./deployment-version.mjs";

export { loadDeploymentApps } from "./deployment-apps.mjs";
export { parseArguments } from "./deployment-cli.mjs";
export { loadDeploymentConfiguration } from "./deployment-config.mjs";
export { buildWidgetDeploymentPlan } from "./deployment-plan.mjs";
export {
    deploymentPlanOutputs,
    formatDeploymentPlanSummary,
} from "./deployment-plan-output.mjs";

export function resolveDeploymentVersion({
    environment,
    version,
    env = process.env,
}) {
    return resolveVersion({ environment, version, env });
}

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
