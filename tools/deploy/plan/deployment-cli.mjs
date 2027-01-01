import { parseArguments } from "./deployment-cli-options.mjs";
import {
    printDeploymentPlan,
    writeDeploymentPlanFile,
    writeGithubOutputs,
    writeGithubSummary,
} from "./deployment-cli-output.mjs";
import { buildWidgetDeploymentPlan } from "./deployment-plan.mjs";

export function runResolveDeploymentCli(
    argv = process.argv.slice(2),
    env = process.env,
) {
    const options = parseArguments(argv, env);
    const plan = buildWidgetDeploymentPlan({
        environment: options.environment,
        selection: options.selection,
        version: options.version,
        reason: options.reason,
        env,
    });
    if (options.plan) {
        writeDeploymentPlanFile(plan, options.plan);
    }
    if (options.githubOutput) {
        writeGithubOutputs(plan, env);
    }
    if (options.githubSummary) {
        writeGithubSummary(plan, env);
    }
    printDeploymentPlan(plan, options);
    return plan;
}
