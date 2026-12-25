import fs from "node:fs";
import path from "node:path";

const SKIP_DIRECTORIES = new Set([
    "node_modules",
    "dist",
    "tmp",
    ".nx",
    ".git",
    "out-tsc",
]);

export function toPosixPath(value) {
    return value.split(path.sep).join("/");
}

function collectProjectFiles(currentDirectory, results) {
    if (!fs.existsSync(currentDirectory)) {
        return;
    }
    const projectFile = path.join(currentDirectory, "project.json");
    if (fs.existsSync(projectFile)) {
        results.push(projectFile);
        return;
    }
    let entries;
    try {
        entries = fs.readdirSync(currentDirectory, { withFileTypes: true });
    } catch {
        return;
    }
    for (const entry of entries
        .filter(
            (candidate) =>
                candidate.isDirectory() &&
                !SKIP_DIRECTORIES.has(candidate.name),
        )
        .sort((first, second) => first.name.localeCompare(second.name))) {
        collectProjectFiles(
            path.join(currentDirectory, entry.name),
            results,
        );
    }
}

function widgetLayoutFor(relativeDirectory) {
    const prefix = "apps/widgets/";
    if (!relativeDirectory.startsWith(prefix)) {
        return null;
    }
    const segments = relativeDirectory.slice(prefix.length).split("/");
    if (segments.length === 1 && segments[0].length > 0) {
        return {
            layout: "flat",
            widgetName: segments[0],
            domainDirectory: null,
        };
    }
    if (
        segments.length === 2 &&
        segments[0].length > 0 &&
        segments[1].length > 0
    ) {
        return {
            layout: "nested",
            widgetName: segments[1],
            domainDirectory: segments[0],
        };
    }
    return {
        layout: "invalid",
        widgetName: segments[segments.length - 1] ?? "",
        domainDirectory: null,
    };
}

export function scanWorkspaceProjects(workspaceRoot) {
    const errors = [];
    const projectFiles = [];
    collectProjectFiles(path.join(workspaceRoot, "apps"), projectFiles);
    collectProjectFiles(path.join(workspaceRoot, "libs"), projectFiles);
    const projects = [];
    const seenProjectNames = new Map();

    for (const projectFile of projectFiles.sort()) {
        const directory = path.dirname(projectFile);
        const relativeDirectory = toPosixPath(
            path.relative(workspaceRoot, directory),
        );
        let project;
        try {
            project = JSON.parse(fs.readFileSync(projectFile, "utf8"));
        } catch (error) {
            errors.push(
                `${relativeDirectory}/project.json is not valid JSON: ${error instanceof Error ? error.message : String(error)}`,
            );
            continue;
        }
        const tags = Array.isArray(project.tags)
            ? project.tags.filter((tag) => typeof tag === "string")
            : [];
        const projectTags = tags
            .filter((tag) => tag.startsWith("project:"))
            .map((tag) => tag.slice("project:".length));
        const domainTags = tags
            .filter((tag) => tag.startsWith("domain:"))
            .map((tag) => tag.slice("domain:".length));
        const projectName =
            typeof project.name === "string"
                ? project.name
                : path.basename(directory);
        if (seenProjectNames.has(projectName)) {
            errors.push(
                `Duplicate Nx project name "${projectName}" in ${seenProjectNames.get(projectName)} and ${relativeDirectory}.`,
            );
        } else {
            seenProjectNames.set(projectName, relativeDirectory);
        }
        const widgetLayout = widgetLayoutFor(relativeDirectory);
        const isWidgetRemote = tags.includes("type:widget-remote");
        const isWidgetPath = widgetLayout !== null;
        if (isWidgetRemote && !isWidgetPath) {
            errors.push(
                `${relativeDirectory}: type:widget-remote projects must live under apps/widgets.`,
            );
        }
        if (isWidgetPath && !isWidgetRemote) {
            errors.push(
                `${relativeDirectory}: projects under apps/widgets must carry type:widget-remote.`,
            );
        }
        if (widgetLayout?.layout === "invalid") {
            errors.push(
                `${relativeDirectory}: widget remotes must live at apps/widgets/<widget> or apps/widgets/<domain>/<widget>.`,
            );
        }
        projects.push({
            projectName,
            directory: relativeDirectory,
            absoluteDirectory: directory,
            tags,
            projectTags,
            domainTags,
            projectId: projectTags[0],
            domainId: domainTags[0],
            isWidgetRemote,
            widgetLayout,
        });
    }

    return { projects, errors };
}
