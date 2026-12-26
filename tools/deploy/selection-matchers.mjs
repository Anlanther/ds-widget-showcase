import {
    appFolderId,
    appIdentifiers,
    normalizeAppToken,
} from "./selection-values.mjs";

const SELECTION_PROBLEM_DIMENSIONS = [
    ["domain", "unknown domain selection"],
    ["project", "unknown project selection"],
    ["app", "unknown app selection"],
    ["widgetGroup", "unknown widget group selection"],
    ["widget", "unknown widget selection"],
];

export function matchesWidgetToken(widget, normalizedToken) {
    return [
        widget.metadata.type,
        widget.container,
        widget.projectName,
        widget.widgetName,
    ].some(
        (candidate) =>
            typeof candidate === "string" &&
            candidate.toLowerCase() === normalizedToken,
    );
}

export const WIDGET_SELECTION_DIMENSIONS = [
    {
        dimension: "domain",
        matches: (widget, normalizedToken) =>
            widget.domainId.toLowerCase() === normalizedToken,
    },
    {
        dimension: "project",
        matches: (widget, normalizedToken) =>
            widget.projectId.toLowerCase() === normalizedToken,
    },
    {
        dimension: "widgetGroup",
        matches: (widget, normalizedToken) =>
            typeof widget.widgetGroupDirectory === "string" &&
            widget.widgetGroupDirectory.toLowerCase() === normalizedToken,
    },
    {
        dimension: "widget",
        matches: (widget, normalizedToken) =>
            matchesWidgetToken(widget, normalizedToken),
    },
];

export function applyWidgetDimensionSelection({
    dimension,
    matches,
    tokens,
    widgets,
    add,
    unknown,
}) {
    for (const requested of tokens) {
        const normalized = requested.toLowerCase();
        const matchedWidgets = widgets.filter((widget) =>
            matches(widget, normalized),
        );
        if (matchedWidgets.length === 0) {
            unknown[dimension].push(requested);
            continue;
        }
        for (const widget of matchedWidgets) {
            add(widget);
        }
    }
}

export function applyAppSelection({
    tokens,
    apps,
    widgetsByType,
    add,
    matchedApps,
    unknown,
    appErrors,
}) {
    for (const requested of tokens) {
        const normalized = normalizeAppToken(requested);
        const matchedAppsForToken = apps.filter((app) =>
            appIdentifiers(app).includes(normalized),
        );
        if (matchedAppsForToken.length === 0) {
            unknown.app.push(requested);
            continue;
        }
        for (const app of matchedAppsForToken) {
            const folderId = appFolderId(app);
            matchedApps.set(folderId, app);
            const widgetTypes = Array.isArray(app.widgetTypes)
                ? app.widgetTypes
                : [];
            if (widgetTypes.length === 0) {
                appErrors.push(
                    `app "${folderId}" has no workspace widget types.`,
                );
                continue;
            }
            for (const widgetType of widgetTypes) {
                const widget = widgetsByType.get(widgetType);
                if (!widget) {
                    appErrors.push(
                        `app "${folderId}" references unknown widget type "${widgetType}".`,
                    );
                    continue;
                }
                add(widget);
            }
        }
    }
}

export function collectSelectionProblems({ unknown, appErrors }) {
    const problems = [];
    for (const [dimension, label] of SELECTION_PROBLEM_DIMENSIONS) {
        const values = unknown[dimension];
        if (values.length > 0) {
            problems.push(`${label}: ${values.join(", ")}`);
        }
    }
    problems.push(...appErrors);
    return problems;
}

export function formatSelectionError(problems, available) {
    return [
        "Widget deployment selection failed:",
        ...problems.map((problem) => `- ${problem}`),
        `Available domains: ${available.domains.join(", ") || "(none)"}.`,
        `Available projects: ${available.projects.join(", ") || "(none)"}.`,
        `Available apps: ${available.apps.join(", ") || "(none)"}.`,
        `Available widget groups: ${available.widgetGroups.join(", ") || "(none)"}.`,
        `Available widgets: ${available.widgets.join("; ") || "(none)"}.`,
    ].join("\n");
}
