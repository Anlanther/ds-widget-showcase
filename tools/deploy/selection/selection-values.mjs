import { splitSelectionTokens } from "../../shared/selection/selection-tokens.mjs";
import { compareText, uniqueSorted } from "../../shared/text/text.mjs";

export function normalizeSelectionTokens(value) {
    return splitSelectionTokens(value);
}

export function normalizeWidgetSelection(selection = {}) {
    return {
        domain: normalizeSelectionTokens(selection.domain ?? selection.domains),
        project: normalizeSelectionTokens(
            selection.project ?? selection.projects,
        ),
        app: normalizeSelectionTokens(selection.app ?? selection.apps),
        widgetGroup: normalizeSelectionTokens(
            selection.widgetGroup ??
                selection.widgetGroups ??
                selection.widget_group,
        ),
        widget: normalizeSelectionTokens(selection.widget ?? selection.widgets),
    };
}

export function normalizeAppToken(token) {
    let normalized = token.trim();
    const prefix = "configuration/apps/";
    if (normalized.toLowerCase().startsWith(prefix)) {
        normalized = normalized.slice(prefix.length);
    }
    return normalized.replace(/\/+$/u, "").toLowerCase();
}

export function sortWidgets(widgets) {
    return [...widgets].sort(
        (first, second) =>
            compareText(first.projectId, second.projectId) ||
            compareText(first.metadata.type, second.metadata.type),
    );
}

export function appFolderId(app) {
    return app.folderId ?? app.slug ?? app.id;
}

export function appIdentifiers(app) {
    return [
        ...new Set(
            [appFolderId(app), app.slug, app.id]
                .filter(
                    (value) => typeof value === "string" && value.length > 0,
                )
                .map((value) => value.toLowerCase()),
        ),
    ];
}

export function buildAvailableSelectionValues({ widgets, apps = [] }) {
    return {
        domains: uniqueSorted(widgets.map((widget) => widget.domainId)),
        projects: uniqueSorted(widgets.map((widget) => widget.projectId)),
        apps: uniqueSorted(
            apps.map((app) => {
                const folderId = appFolderId(app);
                const identifiers = [folderId];
                if (app.slug && app.slug !== folderId) {
                    identifiers.push(app.slug);
                }
                if (app.id && app.id !== folderId) {
                    identifiers.push(app.id);
                }
                return identifiers.join(" ");
            }),
        ),
        widgetGroups: uniqueSorted(
            widgets.map((widget) => widget.widgetGroupDirectory),
        ),
        widgets: uniqueSorted(
            widgets.map(
                (widget) =>
                    `${widget.metadata.type} (nx: ${widget.projectName}, container: ${widget.container}, widget: ${widget.widgetName})`,
            ),
        ),
    };
}
