import { readDomainGroupRegistry } from "../../projects/domain-groups.mjs";
import { loadWorkspaceInventory } from "../../projects/widget-inventory.mjs";

export { DEFAULT_WORKSPACE_ROOT as workspaceRoot } from "../../projects/widget-inventory.mjs";

const WIDGETS_PREFIX = "apps/widgets/";

function toDiscoveryEntry(widget, groupsByDomain) {
    const group = groupsByDomain
        .get(widget.domainId)
        ?.get(widget.widgetGroupDirectory);
    return {
        directory: widget.widgetName,
        path: widget.directory,
        relativePath: widget.directory.slice(WIDGETS_PREFIX.length),
        layout: widget.layout,
        project: widget.projectName,
        container: widget.container,
        port: widget.port,
        projectId: widget.projectId,
        domainId: widget.domainId,
        widgetGroupId: widget.widgetGroupDirectory ?? null,
        widgetGroupName: group?.name ?? null,
        widgetType: widget.metadata.type,
    };
}

/**
 * Reads the validated widget inventory shared by local discovery, ports and
 * project registry checks. Requires grouped
 * apps/widgets/<domain>/<widget-group>/<widget> trees.
 */
export function readWidgetInventory(workspaceRootPath) {
    const inventory = loadWorkspaceInventory(workspaceRootPath);
    const { groupsByDomain } = readDomainGroupRegistry(workspaceRootPath);
    return {
        widgets: inventory.widgets.map((widget) =>
            toDiscoveryEntry(widget, groupsByDomain),
        ),
        errors: inventory.errors,
    };
}

/**
 * Returns discoverable widget remotes or throws when the inventory contains
 * duplicate project, widget type, container or port entries, or invalid paths.
 */
export function discoverWidgets(workspaceRootPath) {
    const { widgets, errors } = readWidgetInventory(workspaceRootPath);
    if (errors.length > 0) {
        throw new Error(
            `[local-widget-host] Widget inventory is invalid:\n- ${errors.join("\n- ")}`,
        );
    }
    return widgets;
}

/**
 * Builds the local development manifest from the widget inventory. This file
 * is a local convenience for preview flows, not the deployed catalogue.
 */
export function buildDevelopmentManifest(widgets) {
    return Object.fromEntries(
        [...widgets]
            .sort(
                (first, second) =>
                    first.port - second.port ||
                    first.container.localeCompare(second.container),
            )
            .map((widget) => [
                widget.container,
                `http://localhost:${widget.port}/remoteEntry.js`,
            ]),
    );
}
