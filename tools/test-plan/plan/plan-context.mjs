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
    };
}
