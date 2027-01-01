import fs from "node:fs";
import path from "node:path";
import { resolveBuildRoot } from "../../releases/publishing/release-assets.mjs";
import { appendGithubSummary } from "../cli/github-files.mjs";
import { workspaceRoot } from "../repository/git.mjs";
import { parseArguments } from "./deploy-widgets-options.mjs";
import {
    deployProjectWidgets,
    findProject,
} from "./deploy-project-widgets.mjs";
import { formatDeployedProjectSummary } from "./deployment-summary.mjs";
import {
    displayPath,
    verifyWidgetBuildOutputs,
} from "./widget-build-verification.mjs";

export function runDeployWidgetsCli(
    argv = process.argv.slice(2),
    env = process.env,
) {
    const options = parseArguments(argv, env);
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
        env,
    });
    if (options.githubSummary) {
        appendGithubSummary(formatDeployedProjectSummary(result), env);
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
