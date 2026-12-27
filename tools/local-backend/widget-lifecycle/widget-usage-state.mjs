import { failure } from "../../shared/results/results.mjs";
import { isNonEmptyString, isRecord } from "../../shared/validation/validation.mjs";

export const WIDGET_USAGE_EVENTS = ["render", "load-failure"];

function usageKey(environment, widgetType) {
    return `${environment}:${widgetType}`;
}

export function ensureWidgetUsageState(state) {
    if (
        !isRecord(state.widgetUsage) ||
        state.widgetUsage["seeded"] !== true ||
        !isRecord(state.widgetUsage["entries"])
    ) {
        state.widgetUsage = { seeded: true, entries: {} };
    }
    return state.widgetUsage;
}

export function normalizeWidgetUsageState(value) {
    if (
        !isRecord(value) ||
        value["seeded"] !== true ||
        !isRecord(value["entries"])
    ) {
        return { record: { seeded: true, entries: {} }, changed: true };
    }
    const entries = {};
    let changed = false;
    for (const [key, raw] of Object.entries(value["entries"])) {
        if (
            !isRecord(raw) ||
            !isNonEmptyString(raw["environment"]) ||
            !isNonEmptyString(raw["widgetType"]) ||
            !Number.isInteger(raw["renders"]) ||
            raw["renders"] < 0 ||
            !Number.isInteger(raw["loadFailures"]) ||
            raw["loadFailures"] < 0
        ) {
            changed = true;
            continue;
        }
        const activeUserIds = Array.isArray(raw["activeUserIds"])
            ? raw["activeUserIds"].filter(isNonEmptyString)
            : [];
        entries[usageKey(raw["environment"], raw["widgetType"])] = {
            environment: raw["environment"],
            widgetType: raw["widgetType"],
            renders: raw["renders"],
            loadFailures: raw["loadFailures"],
            activeUserIds: [...new Set(activeUserIds)].sort(),
            ...(isNonEmptyString(raw["lastUsedAt"])
                ? { lastUsedAt: raw["lastUsedAt"] }
                : {}),
        };
    }
    return { record: { seeded: true, entries }, changed };
}

export function resetWidgetUsageState(state) {
    state.widgetUsage = { seeded: true, entries: {} };
    return state;
}

export function publicUsage(record) {
    return {
        renders: record?.renders ?? 0,
        activeUsers: record?.activeUserIds?.length ?? 0,
        loadFailures: record?.loadFailures ?? 0,
        lastUsedAt: record?.lastUsedAt ?? null,
    };
}

export function widgetUsageRecord(state, environment, widgetType) {
    const entries = ensureWidgetUsageState(state).entries;
    return entries[usageKey(environment, widgetType)];
}

export function recordWidgetUsage({
    state,
    environment,
    widgetType,
    event,
    userId,
    nowIso,
    knownWidgetTypes,
}) {
    if (!isNonEmptyString(environment)) {
        return failure(400, "Usage environment is required.");
    }
    if (!isNonEmptyString(widgetType)) {
        return failure(400, "Widget type is required.");
    }
    if (!knownWidgetTypes.has(widgetType)) {
        return failure(404, `Unknown widget type "${widgetType}".`);
    }
    if (!WIDGET_USAGE_EVENTS.includes(event)) {
        return failure(
            400,
            `Usage event must be one of ${WIDGET_USAGE_EVENTS.join(", ")}.`,
        );
    }
    const entries = ensureWidgetUsageState(state).entries;
    const key = usageKey(environment, widgetType);
    const record =
        entries[key] ??
        (entries[key] = {
            environment,
            widgetType,
            renders: 0,
            loadFailures: 0,
            activeUserIds: [],
        });
    if (event === "render") {
        record.renders += 1;
        if (
            isNonEmptyString(userId) &&
            !record.activeUserIds.includes(userId)
        ) {
            record.activeUserIds = [...record.activeUserIds, userId].sort();
        }
        record.lastUsedAt = nowIso;
    } else {
        record.loadFailures += 1;
    }
    return { ok: true, usage: publicUsage(record) };
}
