import { isRecord } from "../../shared/validation/validation.mjs";

export const GATED_WIDGET_FEATURES = Object.freeze([
    Object.freeze({
        widgetType: "core-filter",
        localKey: "snapshots",
        featureKey: "saveStates",
    }),
]);

export function gatedFeatureFor(widgetType, localKey) {
    return GATED_WIDGET_FEATURES.find(
        (entry) =>
            entry.widgetType === widgetType && entry.localKey === localKey,
    );
}

export function isGatedLocalKey(localKey) {
    return GATED_WIDGET_FEATURES.some((entry) => entry.localKey === localKey);
}

/**
 * Decodes a persisted widget-state key into placement identity and local key.
 * Keys are four URL-encoded segments joined with ":".
 */
export function parseWidgetStateKey(key) {
    if (typeof key !== "string") {
        return undefined;
    }
    const parts = key.split(":");
    if (parts.length !== 4) {
        return undefined;
    }
    try {
        const [appId, workspaceId, widgetId, localKey] = parts.map((part) =>
            decodeURIComponent(part),
        );
        if (!appId || !workspaceId || !widgetId || !localKey) {
            return undefined;
        }
        return { appId, workspaceId, widgetId, localKey };
    } catch {
        return undefined;
    }
}

export function resolveWidgetType(userState, workspaceId, widgetId) {
    if (typeof widgetId !== "string" || widgetId.startsWith("dialog:")) {
        return undefined;
    }
    const workspaceWidgets = userState?.["workspaceWidgets"];
    if (!isRecord(workspaceWidgets)) {
        return undefined;
    }
    const widgets = workspaceWidgets[workspaceId];
    if (!Array.isArray(widgets)) {
        return undefined;
    }
    for (const widget of widgets) {
        if (
            isRecord(widget) &&
            typeof widget["type"] === "string" &&
            isRecord(widget["metadata"]) &&
            widget["metadata"]["uuid"] === widgetId
        ) {
            return widget["type"];
        }
    }
    return undefined;
}

export function snapshotList(state) {
    if (!isRecord(state)) {
        return undefined;
    }
    const snapshots =
        state["snapshots"] === undefined ? [] : state["snapshots"];
    if (!Array.isArray(snapshots)) {
        return undefined;
    }
    const result = [];
    for (const snapshot of snapshots) {
        if (
            !isRecord(snapshot) ||
            typeof snapshot["id"] !== "string" ||
            snapshot["id"].trim().length === 0
        ) {
            return undefined;
        }
        result.push(snapshot);
    }
    return result;
}

export function snapshotIds(state) {
    const snapshots = snapshotList(state);
    return snapshots?.map((snapshot) => snapshot["id"]);
}

export function snapshotById(state, id) {
    return snapshotList(state)?.find((snapshot) => snapshot["id"] === id);
}

export function hasPlacementKeys(widgetState, placement) {
    if (!isRecord(widgetState)) {
        return false;
    }
    return Object.keys(widgetState).some((key) => {
        const parsed = parseWidgetStateKey(key);
        return (
            parsed &&
            parsed.appId === placement.appId &&
            parsed.workspaceId === placement.workspaceId &&
            parsed.widgetId === placement.widgetId
        );
    });
}
