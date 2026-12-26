import path from "node:path";
import { listIntegrationSuitePaths } from "../projects/project-registry.mjs";

const ALL_TOKENS = new Set(["all", "*"]);
const RELEASE_ID_PATTERN = /^[a-z0-9]+(?:[.-][a-z0-9]+)*$/;

function compareText(first, second) {
    if (first < second) {
        return -1;
    }
    return first > second ? 1 : 0;
}

function uniqueSorted(values) {
    return [...new Set(values)].sort(compareText);
}

function normalizeAppToken(token) {
    let normalized = token.trim();
    const prefix = "configuration/apps/";
    if (normalized.toLowerCase().startsWith(prefix)) {
        normalized = normalized.slice(prefix.length);
    }
    return normalized.replace(/\/+$/u, "").toLowerCase();
}

export function normalizeSelectionTokens(value) {
    if (value === undefined || value === null) {
        return [];
    }
    const values = Array.isArray(value) ? value : [value];
    return values
        .flatMap((entry) => String(entry).split(","))
        .map((entry) => entry.trim())
        .filter((entry) => entry.length > 0);
}

export function normalizeWidgetSelection(selection = {}) {
    return {
        domain: normalizeSelectionTokens(
            selection.domain ?? selection.domains,
        ),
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

export function isSelectorUnconstrained(tokens) {
    return (
        tokens.length === 0 ||
        tokens.some((token) => ALL_TOKENS.has(token.toLowerCase()))
    );
}

function sortWidgets(widgets) {
    return [...widgets].sort(
        (first, second) =>
            compareText(first.projectId, second.projectId) ||
            compareText(first.metadata.type, second.metadata.type),
    );
}

function appFolderId(app) {
    return app.folderId ?? app.workflowId ?? app.slug ?? app.id;
}

function appIdentifiers(app) {
    return [
        appFolderId(app),
        app.slug,
        app.id,
        app.workflowId,
    ]
        .filter((value) => typeof value === "string" && value.length > 0)
        .map((value) => value.toLowerCase());
}

function matchesWidgetToken(widget, normalizedToken) {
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

function formatSelectionError(problems, available) {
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

export function resolveWidgetSelection({
    widgets,
    apps = [],
    selection = {},
}) {
    const normalizedSelection = normalizeWidgetSelection(selection);
    const available = buildAvailableSelectionValues({ widgets, apps });
    const constrained = {
        domain: !isSelectorUnconstrained(normalizedSelection.domain),
        project: !isSelectorUnconstrained(normalizedSelection.project),
        app: !isSelectorUnconstrained(normalizedSelection.app),
        widgetGroup: !isSelectorUnconstrained(normalizedSelection.widgetGroup),
        widget: !isSelectorUnconstrained(normalizedSelection.widget),
    };
    if (!Object.values(constrained).some(Boolean)) {
        if (widgets.length === 0) {
            throw new Error(
                `Widget deployment selection matched no widgets.\nAvailable domains: ${available.domains.join(", ") || "(none)"}.\nAvailable widgets: ${available.widgets.join("; ") || "(none)"}.`,
            );
        }
        return {
            widgets: sortWidgets(widgets),
            apps: [],
            selection: normalizedSelection,
        };
    }

    const selected = new Map();
    const matchedApps = new Map();
    const unknown = {
        domain: [],
        project: [],
        app: [],
        widgetGroup: [],
        widget: [],
    };
    const appErrors = [];
    const widgetsByType = new Map(
        widgets.map((widget) => [widget.metadata.type, widget]),
    );
    const add = (widget) => {
        if (!selected.has(widget.metadata.type)) {
            selected.set(widget.metadata.type, widget);
        }
    };
    const addMatches = (matches, requested, dimension) => {
        if (matches.length === 0) {
            unknown[dimension].push(requested);
            return;
        }
        for (const match of matches) {
            add(match);
        }
    };

    if (constrained.domain) {
        for (const requested of normalizedSelection.domain) {
            const normalized = requested.toLowerCase();
            addMatches(
                widgets.filter(
                    (widget) =>
                        widget.domainId.toLowerCase() === normalized,
                ),
                requested,
                "domain",
            );
        }
    }

    if (constrained.project) {
        for (const requested of normalizedSelection.project) {
            const normalized = requested.toLowerCase();
            addMatches(
                widgets.filter(
                    (widget) =>
                        widget.projectId.toLowerCase() === normalized,
                ),
                requested,
                "project",
            );
        }
    }

    if (constrained.widgetGroup) {
        for (const requested of normalizedSelection.widgetGroup) {
            const normalized = requested.toLowerCase();
            addMatches(
                widgets.filter(
                    (widget) =>
                        typeof widget.widgetGroupDirectory === "string" &&
                        widget.widgetGroupDirectory.toLowerCase() === normalized,
                ),
                requested,
                "widgetGroup",
            );
        }
    }

    if (constrained.widget) {
        for (const requested of normalizedSelection.widget) {
            const normalized = requested.toLowerCase();
            addMatches(
                widgets.filter((widget) =>
                    matchesWidgetToken(widget, normalized),
                ),
                requested,
                "widget",
            );
        }
    }

    if (constrained.app) {
        for (const requested of normalizedSelection.app) {
            const normalized = normalizeAppToken(requested);
            const matches = apps.filter((app) =>
                appIdentifiers(app).includes(normalized),
            );
            if (matches.length === 0) {
                unknown.app.push(requested);
                continue;
            }
            for (const app of matches) {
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

    const problems = [];
    if (unknown.domain.length > 0) {
        problems.push(`unknown domain selection: ${unknown.domain.join(", ")}`);
    }
    if (unknown.project.length > 0) {
        problems.push(
            `unknown project selection: ${unknown.project.join(", ")}`,
        );
    }
    if (unknown.app.length > 0) {
        problems.push(`unknown app selection: ${unknown.app.join(", ")}`);
    }
    if (unknown.widgetGroup.length > 0) {
        problems.push(
            `unknown widget group selection: ${unknown.widgetGroup.join(", ")}`,
        );
    }
    if (unknown.widget.length > 0) {
        problems.push(`unknown widget selection: ${unknown.widget.join(", ")}`);
    }
    problems.push(...appErrors);
    if (problems.length > 0) {
        throw new Error(formatSelectionError(problems, available));
    }

    const selectedWidgets = sortWidgets([...selected.values()]);
    if (selectedWidgets.length === 0) {
        throw new Error(
            `Widget deployment selection matched no widgets.\nAvailable domains: ${available.domains.join(", ") || "(none)"}.\nAvailable projects: ${available.projects.join(", ") || "(none)"}.\nAvailable widgets: ${available.widgets.join("; ") || "(none)"}.`,
        );
    }
    return {
        widgets: selectedWidgets,
        apps: [...matchedApps.values()].sort((first, second) =>
            compareText(appFolderId(first), appFolderId(second)),
        ),
        selection: normalizedSelection,
    };
}

export function groupWidgetsByProject({
    widgets,
    registry,
    version,
    buildRootDirectory = "dist/apps/widgets",
}) {
    if (typeof version !== "string" || version.trim().length === 0) {
        throw new Error("A deployment version is required to group widgets.");
    }
    const normalizedBuildRoot = buildRootDirectory
        .replace(/[\\/]+/gu, "/")
        .replace(/\/+$/u, "");
    const projects = new Map();
    for (const widget of sortWidgets(widgets)) {
        const widgetType = widget.metadata.type;
        const projectId = widget.projectId;
        const record = registry?.get?.(projectId);
        if (!record) {
            throw new Error(
                `Widget "${widgetType}" belongs to unregistered project "${projectId}".`,
            );
        }
        let entry = projects.get(projectId);
        if (!entry) {
            const releaseId = `${projectId}-${version}`;
            if (!RELEASE_ID_PATTERN.test(releaseId)) {
                throw new Error(
                    `Proposed release ID "${releaseId}" for project "${projectId}" is invalid. Use a semver version without build metadata.`,
                );
            }
            entry = {
                projectId,
                domainId: record.domainId,
                releaseId,
                version,
                requiredIntegrationSuites: listIntegrationSuitePaths(record),
                widgets: [],
            };
            projects.set(projectId, entry);
        }
        entry.widgets.push({
            widgetType,
            widgetName: widget.widgetName,
            nxProjectName: widget.projectName,
            container: widget.container,
            widgetGroup: widget.widgetGroupDirectory,
            domainId: widget.domainId,
            sourceDirectory: String(widget.directory)
                .split(path.sep)
                .join("/"),
            buildOutputPath: `${normalizedBuildRoot}/${widgetType}/browser`,
            version,
            proposedReleaseId: entry.releaseId,
        });
    }
    return [...projects.values()].sort((first, second) =>
        compareText(first.projectId, second.projectId),
    );
}
