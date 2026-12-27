import fs from "node:fs";
import path from "node:path";
import { parseCliArgs } from "../../shared/cli/cli-args.mjs";
import { buildWidgetDeploymentPlan } from "./deployment-plan.mjs";
import {
    deploymentPlanOutputs,
    formatDeploymentPlanSummary,
} from "./deployment-plan-output.mjs";
import { workspaceRoot } from "../repository/git.mjs";
import { MOCK_ENVIRONMENT } from "../widget-environments.mjs";

const DEPLOY_OPTION_DEFINITIONS = [
    {
        key: "environment",
        flags: ["--environment"],
        type: "string",
        env: "WIDGET_DEPLOY_ENVIRONMENT",
        defaultValue: MOCK_ENVIRONMENT,
    },
    {
        key: "selection.domain",
        flags: ["--domain", "--domains"],
        type: "string",
        env: "WIDGET_DEPLOY_DOMAIN",
        defaultValue: "",
        repeat: "append-comma",
    },
    {
        key: "selection.project",
        flags: ["--project", "--projects"],
        type: "string",
        env: "WIDGET_DEPLOY_PROJECT",
        defaultValue: "",
        repeat: "append-comma",
    },
    {
        key: "selection.app",
        flags: ["--app", "--apps"],
        type: "string",
        env: "WIDGET_DEPLOY_APP",
        defaultValue: "",
        repeat: "append-comma",
    },
    {
        key: "selection.widgetGroup",
        flags: ["--widget-group", "--widget-groups"],
        type: "string",
        env: "WIDGET_DEPLOY_WIDGET_GROUP",
        defaultValue: "",
        repeat: "append-comma",
    },
    {
        key: "selection.widget",
        flags: ["--widget", "--widgets"],
        type: "string",
        env: "WIDGET_DEPLOY_WIDGET",
        defaultValue: "",
        repeat: "append-comma",
    },
    {
        key: "version",
        flags: ["--version"],
        type: "string",
        env: "WIDGET_DEPLOY_VERSION",
        defaultValue: "",
    },
    {
        key: "reason",
        flags: ["--reason"],
        type: "string",
        env: "WIDGET_DEPLOY_REASON",
        defaultValue: "",
    },
    {
        key: "plan",
        flags: ["--plan"],
        type: "string",
        defaultValue: null,
    },
    {
        key: "githubOutput",
        flags: ["--github-output"],
        type: "boolean",
        defaultValue: false,
    },
    {
        key: "githubSummary",
        flags: ["--github-summary"],
        type: "boolean",
        defaultValue: false,
    },
    {
        key: "json",
        flags: ["--json"],
        type: "boolean",
        defaultValue: false,
    },
];

export function parseArguments(argv, env = process.env) {
    return parseCliArgs(argv, DEPLOY_OPTION_DEFINITIONS, { env });
}

function appendGithubOutputs(plan, env) {
    const target = env["GITHUB_OUTPUT"];
    if (!target) {
        throw new Error("--github-output requires GITHUB_OUTPUT.");
    }
    const outputs = deploymentPlanOutputs(plan);
    const lines = Object.entries(outputs)
        .map(([key, value]) => `${key}=${value}`)
        .join("\n");
    fs.appendFileSync(target, `${lines}\n`, "utf8");
}

function appendGithubSummary(plan, env) {
    const target = env["GITHUB_STEP_SUMMARY"];
    if (!target) {
        throw new Error("--github-summary requires GITHUB_STEP_SUMMARY.");
    }
    fs.appendFileSync(target, formatDeploymentPlanSummary(plan), "utf8");
}

export function runResolveDeploymentCli() {
    const options = parseArguments(process.argv.slice(2), process.env);
    const plan = buildWidgetDeploymentPlan({
        environment: options.environment,
        selection: options.selection,
        version: options.version,
        reason: options.reason,
        env: process.env,
    });
    if (options.plan) {
        const planPath = path.resolve(workspaceRoot, options.plan);
        fs.mkdirSync(path.dirname(planPath), { recursive: true });
        fs.writeFileSync(
            planPath,
            `${JSON.stringify(plan, null, 4)}\n`,
            "utf8",
        );
    }
    if (options.githubOutput) {
        appendGithubOutputs(plan, process.env);
    }
    if (options.githubSummary) {
        appendGithubSummary(plan, process.env);
    }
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
