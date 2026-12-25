import { loadWorkspaceInventory } from "../projects/widget-inventory.mjs";

export { DEFAULT_WORKSPACE_ROOT as workspaceRoot } from "../projects/widget-inventory.mjs";

const WIDGETS_PREFIX = "apps/widgets/";

function toDiscoveryEntry(widget) {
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
        widgetType: widget.metadata.type,
    };
}

/**
 * Reads the validated widget inventory shared by local discovery, ports and
 * project registry checks. Accepts flat apps/widgets/<widget> and nested
 * apps/widgets/<domain>/<widget> trees.
 */
export function readWidgetInventory(workspaceRootPath) {
    const inventory = loadWorkspaceInventory(workspaceRootPath);
    return {
        widgets: inventory.widgets.map(toDiscoveryEntry),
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
