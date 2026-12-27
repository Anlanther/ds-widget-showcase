import fs from "node:fs";
import path from "node:path";
import { builtWidgetDirectory } from "../../releases/publishing/registry-assets.mjs";
import { toPosixPath } from "../../shared/text/text.mjs";
import { workspaceRoot } from "../repository/git.mjs";

export function displayPath(workspaceRootPath, targetPath) {
    const relative = toPosixPath(path.relative(workspaceRootPath, targetPath));
    return relative.startsWith("..") ? targetPath : relative;
}

export function verifyWidgetBuildOutputs({
    project,
    buildRootPath,
    workspaceRoot: workspaceRootPath = workspaceRoot,
}) {
    const errors = [];
    const verified = [];
    for (const widget of project.widgets ?? []) {
        const directory = builtWidgetDirectory(
            buildRootPath,
            widget.widgetType,
        );
        if (
            !fs.existsSync(directory) ||
            !fs.statSync(directory).isDirectory()
        ) {
            errors.push(
                `Built widget assets for "${widget.widgetType}" are missing at ${displayPath(workspaceRootPath, directory)}. Build the widget project with Nx before deploying.`,
            );
            continue;
        }
        verified.push({ widget, directory });
    }
    if (errors.length > 0) {
        throw new Error(
            `Widget build output verification failed:\n- ${errors.join("\n- ")}`,
        );
    }
    return verified;
}
