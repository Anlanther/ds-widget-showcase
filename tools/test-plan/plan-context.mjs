import fs from "node:fs";
import path from "node:path";

function readJson(filePath) {
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function loadSharedPackages(registry) {
    const sharedPackages = [];
    for (const record of registry.values()) {
        for (const sharedPackage of record.sharedPackages ?? []) {
            sharedPackages.push({
                ...sharedPackage,
                ownerProjectId: record.projectId,
            });
        }
    }
    return sharedPackages;
}

function loadAppCompositions(workspaceRoot) {
    const appCompositions = [];
    const appsRoot = path.join(workspaceRoot, "configuration", "apps");
    if (!fs.existsSync(appsRoot)) {
        return appCompositions;
    }
    for (const entry of fs
        .readdirSync(appsRoot, { withFileTypes: true })
        .sort((first, second) => first.name.localeCompare(second.name))) {
        if (!entry.isDirectory()) {
            continue;
        }
        const definitionPath = path.join(
            appsRoot,
            entry.name,
            "composition.json",
        );
        if (!fs.existsSync(definitionPath)) {
            continue;
        }
        const definition = readJson(definitionPath);
        appCompositions.push({
            directory: `configuration/apps/${entry.name}`,
            ownerProjectId: definition.ownerProjectId,
            widgetTypes: [
                ...new Set(
                    (definition.workspaces ?? []).flatMap((workspace) =>
                        (workspace.placements ?? []).map(
                            (placement) => placement.widgetType,
                        ),
                    ),
                ),
            ],
        });
    }
    return appCompositions;
}

export function buildPlanContext(workspaceRoot, registry, inventory, catalog) {
    const suiteBySpec = new Map();
    for (const suite of catalog.suites.values()) {
        for (const spec of suite.specs) {
            suiteBySpec.set(spec, suite);
        }
    }
    const widgetTypeToProject = new Map(
        inventory.widgets.map((widget) => [
            widget.metadata.type,
            widget.projectId,
        ]),
    );
    const widgetDirectoryToProject = new Map(
        inventory.projects
            .filter((project) => project.isWidgetRemote)
            .map((project) => [project.directory, project.projectId]),
    );
    const projectsByDirectory = new Map(
        inventory.projects.map((project) => [
            project.directory,
            project.projectId,
        ]),
    );
    return {
        suites: catalog.suites,
        widgetE2eTargets: catalog.widgetE2eTargets,
        suiteBySpec,
        widgetTypeToProject,
        widgetDirectoryToProject,
        projectsByDirectory,
        sharedPackages: loadSharedPackages(registry),
        appCompositions: loadAppCompositions(workspaceRoot),
    };
}
