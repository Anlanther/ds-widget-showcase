import path from "node:path";
import { fileURLToPath } from "node:url";
import { runResolveDeploymentCli } from "./plan/deployment-cli.mjs";
import { resolveDeploymentVersion as resolveVersion } from "./plan/deployment-version.mjs";

export { loadDeploymentApps } from "./plan/deployment-apps.mjs";
export { parseArguments } from "./plan/deployment-cli.mjs";
export { loadDeploymentConfiguration } from "./plan/deployment-config.mjs";
export { buildWidgetDeploymentPlan } from "./plan/deployment-plan.mjs";
export {
    deploymentPlanOutputs,
    formatDeploymentPlanSummary,
} from "./plan/deployment-plan-output.mjs";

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
