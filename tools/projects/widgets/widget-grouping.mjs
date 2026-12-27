import { readDomainGroupRegistry } from "../domain-groups.mjs";
import {
    DEFAULT_WORKSPACE_ROOT,
    loadWorkspaceInventory,
} from "../widget-inventory.mjs";

export function widgetGroupingFromInventory(inventory, groupsByDomain) {
    const grouping = new Map();
    for (const widget of inventory.widgets) {
        const widgetGroupId = widget.widgetGroupDirectory;
        if (!widgetGroupId) {
            continue;
        }
        const group = groupsByDomain.get(widget.domainId)?.get(widgetGroupId);
        if (!group) {
            continue;
        }
        grouping.set(widget.metadata.type, {
            domainId: widget.domainId,
            widgetGroupId,
            widgetGroupName: group.name,
        });
    }
    return grouping;
}

export function readWidgetGrouping(workspaceRoot = DEFAULT_WORKSPACE_ROOT) {
    const inventory = loadWorkspaceInventory(workspaceRoot);
    if (inventory.errors.length > 0) {
        throw new Error(
            `Widget inventory is invalid:\n- ${inventory.errors.join("\n- ")}`,
        );
    }
    const { groupsByDomain, errors } = readDomainGroupRegistry(workspaceRoot);
    if (errors.length > 0) {
        throw new Error(
            `Domain group registry is invalid:\n- ${errors.join("\n- ")}`,
        );
    }
    return widgetGroupingFromInventory(inventory, groupsByDomain);
}

export function loadWidgetGroupingMap(workspaceRoot = DEFAULT_WORKSPACE_ROOT) {
    try {
        return readWidgetGrouping(workspaceRoot);
    } catch {
        return new Map();
    }
}
