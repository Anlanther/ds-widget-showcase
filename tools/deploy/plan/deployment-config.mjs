import { loadConfiguredAppSeeds } from "../../projects/records/app-seeds.mjs";
import { loadProjectRegistry } from "../../projects/project-registry.mjs";
import { loadWorkspaceInventory } from "../../projects/widget-inventory.mjs";
import { uniqueSorted } from "../../shared/text/text.mjs";
import { workspaceRoot } from "../repository/git.mjs";

export function loadDeploymentApps(workspaceRootPath = workspaceRoot) {
    const { apps, errors } = loadConfiguredAppSeeds(workspaceRootPath);
    if (errors.length > 0) {
        throw new Error(
            `Configured app seeds are invalid:\n- ${errors.join("\n- ")}`,
        );
    }
    return apps.map((app) => ({
        folderId: app.slug,
        id: app.id,
        slug: app.slug,
        name: app.name,
        widgetTypes: uniqueSorted(
            app.workspaces.flatMap((workspace) =>
                workspace.widgetTypes.filter(
                    (widgetType) =>
                        typeof widgetType === "string" && widgetType.length > 0,
                ),
            ),
        ),
    }));
}

export function loadDeploymentConfiguration(workspaceRootPath = workspaceRoot) {
    const inventory = loadWorkspaceInventory(workspaceRootPath);
    if (inventory.errors.length > 0) {
        throw new Error(
            `Widget inventory is invalid:\n- ${inventory.errors.join("\n- ")}`,
        );
    }
    const registry = loadProjectRegistry(workspaceRootPath);
    const apps = loadDeploymentApps(workspaceRootPath);
    return { inventory, registry, apps };
}
