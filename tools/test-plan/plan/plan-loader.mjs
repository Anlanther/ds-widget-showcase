import { readProjectRegistry } from "../../projects/project-registry.mjs";
import { loadWorkspaceInventory } from "../../projects/widget-inventory.mjs";
import { loadCatalog } from "./plan-catalog.mjs";
import { buildPlanContext } from "./plan-context.mjs";

export function loadPlanReadModel(workspaceRoot) {
    const { registry, errors } = readProjectRegistry(workspaceRoot);
    if (errors.length > 0) {
        throw new Error(
            `Project registry is invalid:\n- ${errors.join("\n- ")}`,
        );
    }
    const inventory = loadWorkspaceInventory(workspaceRoot);
    if (inventory.errors.length > 0) {
        throw new Error(
            `Widget inventory is invalid:\n- ${inventory.errors.join("\n- ")}`,
        );
    }
    const catalog = loadCatalog(registry, inventory);
    return buildPlanContext(workspaceRoot, registry, inventory, catalog);
}
