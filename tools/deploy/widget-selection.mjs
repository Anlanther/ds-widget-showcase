import path from "node:path";
import { listIntegrationSuitePaths } from "../projects/project-registry.mjs";
import { isSelectionUnconstrained as isSelectorUnconstrained } from "../shared/selection/selection-tokens.mjs";
import { compareText } from "../shared/text/text.mjs";
import {
    applyAppSelection,
    applyWidgetDimensionSelection,
    collectSelectionProblems,
    formatSelectionError,
    WIDGET_SELECTION_DIMENSIONS,
} from "./selection/selection-matchers.mjs";
import {
    appFolderId,
    buildAvailableSelectionValues,
    normalizeSelectionTokens,
    normalizeWidgetSelection,
    sortWidgets,
} from "./selection/selection-values.mjs";

const RELEASE_ID_PATTERN = /^[a-z0-9]+(?:[.-][a-z0-9]+)*$/;

export {
    buildAvailableSelectionValues,
    isSelectorUnconstrained,
    normalizeSelectionTokens,
    normalizeWidgetSelection,
};

export function resolveWidgetSelection({ widgets, apps = [], selection = {} }) {
    const normalizedSelection = normalizeWidgetSelection(selection);
    const available = buildAvailableSelectionValues({ widgets, apps });
    const constrained = Object.fromEntries(
        Object.entries(normalizedSelection).map(([dimension, tokens]) => [
            dimension,
            !isSelectorUnconstrained(tokens),
        ]),
    );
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

    for (const { dimension, matches } of WIDGET_SELECTION_DIMENSIONS) {
        if (!constrained[dimension]) {
            continue;
        }
        applyWidgetDimensionSelection({
            dimension,
            matches,
            tokens: normalizedSelection[dimension],
            widgets,
            add,
            unknown,
        });
    }

    if (constrained.app) {
        applyAppSelection({
            tokens: normalizedSelection.app,
            apps,
            widgetsByType,
            add,
            matchedApps,
            unknown,
            appErrors,
        });
    }

    const problems = collectSelectionProblems({ unknown, appErrors });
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
            sourceDirectory: String(widget.directory).split(path.sep).join("/"),
            buildOutputPath: `${normalizedBuildRoot}/${widgetType}/browser`,
            version,
            proposedReleaseId: entry.releaseId,
        });
    }
    return [...projects.values()].sort((first, second) =>
        compareText(first.projectId, second.projectId),
    );
}
