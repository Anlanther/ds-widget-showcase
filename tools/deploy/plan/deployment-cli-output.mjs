import fs from "node:fs";
import path from "node:path";
import { appendGithubOutputs, appendGithubSummary } from "../cli/github-files.mjs";
import { workspaceRoot } from "../repository/git.mjs";
import {
    deploymentPlanOutputs,
    formatDeploymentPlanSummary,
} from "./deployment-plan-output.mjs";

export function writeDeploymentPlanFile(plan, planFile) {
    const planPath = path.resolve(workspaceRoot, planFile);
    fs.mkdirSync(path.dirname(planPath), { recursive: true });
    fs.writeFileSync(planPath, `${JSON.stringify(plan, null, 4)}\n`, "utf8");
    return planPath;
}

export function writeGithubOutputs(plan, env = process.env) {
    appendGithubOutputs(deploymentPlanOutputs(plan), env);
}

export function writeGithubSummary(plan, env = process.env) {
    appendGithubSummary(formatDeploymentPlanSummary(plan), env);
}

export function printDeploymentPlan(plan, options) {
    if (options.json) {
        console.log(JSON.stringify(plan, null, 4));
        return;
    }
    console.log(
        `[deploy] Resolved ${plan.projects.length} widget project${plan.projects.length === 1 ? "" : "s"} for environment "${plan.environment}" at version ${plan.version}:`,
    );
    for (const project of plan.projects) {
        console.log(
            `  - ${project.projectId} (${project.releaseId}): ${project.widgets.map((widget) => widget.widgetType).join(", ")} -> ${project.destination.outputDirectory}/`,
        );
    }
    if (options.plan) {
        console.log(`[deploy] Wrote ${options.plan}.`);
    }
}
