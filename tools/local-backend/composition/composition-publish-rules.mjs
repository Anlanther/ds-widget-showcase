import {
    isNonEmptyString,
    isRecord,
} from "../../shared/validation/validation.mjs";
import { appWorkspaceId } from "../catalog.mjs";

function decisionLevel(access, id) {
    const decision = isRecord(access) ? access[id] : undefined;
    return isRecord(decision) && typeof decision["level"] === "string"
        ? decision["level"]
        : "visible";
}

export function candidateCatalogueFromSnapshot(snapshot) {
    return (snapshot?.entries ?? []).map((entry) => ({
        widgetType: entry.widgetType,
        projectId: entry.projectId,
        publishes: entry.metadata?.publishes ?? [],
        subscribes: entry.metadata?.subscribes ?? [],
    }));
}

export function publishAccessErrors({ definition, session, apps }) {
    const errors = [];
    const appLevel = decisionLevel(session?.access?.apps, definition.appId);
    if (appLevel !== "visible") {
        errors.push(
            `App "${definition.appId}" is restricted for this session.`,
        );
    }
    for (const workspace of definition.workspaces ?? []) {
        const workspaceKey = workspace?.key;
        if (!isNonEmptyString(workspaceKey)) {
            continue;
        }
        const workspaceId = appWorkspaceId(definition.appId, workspaceKey);
        const workspaceLevel = decisionLevel(
            session?.access?.workspaces,
            workspaceId,
        );
        if (workspaceLevel !== "visible") {
            errors.push(
                `Workspace "${workspaceKey}" in app "${definition.appId}" is restricted for this session.`,
            );
        }
        const widgetDecisions = isRecord(session?.access?.widgets)
            ? session.access.widgets[workspaceId]
            : undefined;
        const globalWidgetDecisions = isRecord(session?.access?.globalWidgets)
            ? session.access.globalWidgets
            : undefined;
        for (const widgetType of workspace.widgetTypes ?? []) {
            const scopedLevel = decisionLevel(widgetDecisions, widgetType);
            const globalLevel = decisionLevel(
                globalWidgetDecisions,
                widgetType,
            );
            const widgetLevel =
                scopedLevel === "visible" ? globalLevel : scopedLevel;
            if (widgetLevel !== "visible") {
                errors.push(
                    `Widget type "${widgetType}" in workspace "${workspaceKey}" is restricted for this session.`,
                );
            }
        }
    }
    if (Array.isArray(apps) && apps.length === 0) {
        errors.push("The shared app catalog is empty.");
    }
    return errors;
}

export function publishAvailabilityErrors({
    definition,
    snapshot,
    environment,
}) {
    const errors = [];
    const entriesByType = new Map(
        (snapshot?.entries ?? []).map((entry) => [entry.widgetType, entry]),
    );
    for (const workspace of definition.workspaces ?? []) {
        const workspaceKey = workspace?.key ?? "unknown";
        for (const widgetType of workspace.widgetTypes ?? []) {
            const entry = entriesByType.get(widgetType);
            if (!entry) {
                errors.push(
                    `Widget type "${widgetType}" in workspace "${workspaceKey}" is unavailable in environment "${environment}".`,
                );
                continue;
            }
            if (entry.disabled === true) {
                errors.push(
                    `Widget type "${widgetType}" in workspace "${workspaceKey}" is unavailable in environment "${environment}": ${entry.disabledReason ?? "disabled"}.`,
                );
            }
        }
    }
    return errors;
}
