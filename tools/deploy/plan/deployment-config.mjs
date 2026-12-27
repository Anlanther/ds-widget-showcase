import { loadProjectRegistry } from "../../projects/project-registry.mjs";
import { loadWorkspaceInventory } from "../../projects/widget-inventory.mjs";
import { loadDeploymentApps } from "./deployment-apps.mjs";
import { workspaceRoot } from "../repository/git.mjs";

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
