import fs from "node:fs";
import path from "node:path";
import { resolveBuildRoot } from "../../releases/publishing/registry-assets.mjs";
import { parseCliArgs } from "../../shared/cli/cli-args.mjs";
import {
    deployProjectWidgets,
    findProject,
} from "./deploy-project-widgets.mjs";
import { formatDeployedProjectSummary } from "./deployment-manifest.mjs";
import { workspaceRoot } from "../repository/git.mjs";
import {
    displayPath,
    verifyWidgetBuildOutputs,
} from "./widget-build-verification.mjs";

const DEPLOY_PROJECT_OPTION_DEFINITIONS = [
    {
        key: "plan",
        flags: ["--plan"],
        type: "string",
        defaultValue: "deployment-plan.json",
    },
    {
        key: "project",
        flags: ["--project"],
        type: "string",
        env: "DEPLOY_PROJECT_ID",
        defaultValue: null,
    },
    {
        key: "environment",
        flags: ["--environment"],
        type: "string",
        env: "WIDGET_DEPLOY_ENVIRONMENT",
        defaultValue: null,
    },
    {
        key: "verifyBuilds",
        flags: ["--verify-builds"],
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
    {
        key: "buildRoot",
        flags: ["--build-root"],
        type: "string",
        defaultValue: null,
    },
    {
        key: "outputRoot",
        flags: ["--output-root"],
        type: "string",
        defaultValue: null,
    },
];

export function parseArguments(argv, env = process.env) {
    const options = parseCliArgs(argv, DEPLOY_PROJECT_OPTION_DEFINITIONS, {
        env,
    });
    if (!options.project) {
        throw new Error("Provide --project <projectId> or DEPLOY_PROJECT_ID.");
    }
    return options;
}

export function runDeployWidgetsCli() {
    const options = parseArguments(process.argv.slice(2), process.env);
    const planPath = path.resolve(workspaceRoot, options.plan);
    const plan = JSON.parse(fs.readFileSync(planPath, "utf8"));
    const environment = options.environment ?? plan.environment;
    const buildRootPath = options.buildRoot
        ? path.resolve(workspaceRoot, options.buildRoot)
        : undefined;
    const outputRootPath = options.outputRoot
        ? path.resolve(workspaceRoot, options.outputRoot)
        : undefined;

    if (options.verifyBuilds) {
        const project = findProject(plan, options.project);
        const verified = verifyWidgetBuildOutputs({
            project,
            buildRootPath: buildRootPath ?? resolveBuildRoot(workspaceRoot),
            workspaceRoot,
        });
        console.log(
            `[deploy] Verified ${verified.length} widget build output${verified.length === 1 ? "" : "s"} for ${project.projectId}:`,
        );
        for (const item of verified) {
            console.log(
                `  - ${item.widget.widgetType}: ${displayPath(workspaceRoot, item.directory)}`,
            );
        }
        return;
    }

    const result = deployProjectWidgets({
        plan,
        projectId: options.project,
        environment,
        buildRootPath,
        outputRootPath,
        env: process.env,
    });
    if (options.githubSummary) {
        const target = process.env["GITHUB_STEP_SUMMARY"];
        if (!target) {
            throw new Error("--github-summary requires GITHUB_STEP_SUMMARY.");
        }
        fs.appendFileSync(target, formatDeployedProjectSummary(result), "utf8");
    }
    if (options.json) {
        console.log(JSON.stringify(result.manifest, null, 4));
        return;
    }
    console.log(
        `[deploy] Mock deployed ${result.manifest.projectId} ${result.manifest.releaseId} to ${result.manifest.destination.outputDirectory}/`,
    );
    for (const widget of result.manifest.widgets) {
        console.log(
            `  - ${widget.widgetType}@${widget.version} ${widget.digest} -> ${widget.plannedRemoteEntry}`,
        );
    }
    console.log(
        `[deploy] Wrote ${displayPath(workspaceRoot, result.manifestPath)}.`,
    );
    console.log(
        `[deploy] Wrote ${displayPath(workspaceRoot, result.descriptorPath)}.`,
    );
}
