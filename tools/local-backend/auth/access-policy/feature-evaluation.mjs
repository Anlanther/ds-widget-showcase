import { isRecord } from "../../../shared/validation/validation.mjs";

const ACCESS_WEIGHT = {
    visible: 0,
    readOnly: 1,
    locked: 2,
    hidden: 3,
};

function matchesActionSelector(selector, subject) {
    if (!selector) {
        return true;
    }
    const roles = Array.isArray(selector.roles) ? selector.roles : [];
    const groups = Array.isArray(selector.groups) ? selector.groups : [];
    if (roles.length === 0 && groups.length === 0) {
        return true;
    }
    if (subject.role && roles.includes(subject.role)) {
        return true;
    }
    return groups.some((group) => subject.groups.includes(group));
}

export function evaluateFeatureEntry(entry, subject) {
    if (!isRecord(entry)) {
        return undefined;
    }
    const enabled = entry.enabled !== false;
    const actions = isRecord(entry.actions) ? entry.actions : {};
    const allowed = (action) =>
        enabled && matchesActionSelector(actions[action], subject);
    const read = allowed("read");
    return {
        enabled,
        read,
        create: read && allowed("create"),
        update: read && allowed("update"),
        delete: read && allowed("delete"),
    };
}

export function mergeFeatureAccess(current, next) {
    if (!next) {
        return current;
    }
    if (!current) {
        return { ...next };
    }
    const enabled = current.enabled && next.enabled;
    const read = enabled && current.read && next.read;
    return {
        enabled,
        read,
        create: read && current.create && next.create,
        update: read && current.update && next.update,
        delete: read && current.delete && next.delete,
    };
}

export function ensureFeatureTarget(root, ...path) {
    let current = root;
    for (const segment of path) {
        if (!isRecord(current[segment])) {
            current[segment] = {};
        }
        current = current[segment];
    }
    return current;
}

export function resolveWidgetFeatureAccess(
    access,
    { appId, workspaceId, widgetType, featureKey },
) {
    let feature = {
        enabled: true,
        read: true,
        create: true,
        update: true,
        delete: true,
    };
    feature = mergeFeatureAccess(
        feature,
        access?.globalWidgetFeatures?.[widgetType]?.[featureKey],
    );
    feature = mergeFeatureAccess(
        feature,
        access?.widgetFeatures?.[workspaceId]?.[widgetType]?.[featureKey],
    );
    let level = "visible";
    for (const decision of [
        access?.apps?.[appId],
        access?.workspaces?.[workspaceId],
        access?.widgets?.[workspaceId]?.[widgetType],
        access?.globalWidgets?.[widgetType],
    ]) {
        if (
            decision &&
            ACCESS_WEIGHT[decision.level] > ACCESS_WEIGHT[level]
        ) {
            level = decision.level;
        }
    }
    if (level === "readOnly") {
        feature = { ...feature, create: false, update: false, delete: false };
    } else if (level === "locked" || level === "hidden") {
        feature = {
            enabled: feature.enabled,
            read: false,
            create: false,
            update: false,
            delete: false,
        };
    }
    const enabled = feature.enabled;
    const read = enabled && feature.read;
    return {
        enabled,
        read,
        create: read && feature.create,
        update: read && feature.update,
        delete: read && feature.delete,
    };
}
