import { isDeepStrictEqual } from "node:util";
import { isRecord } from "../../shared/validation/validation.mjs";
import { resolveWidgetFeatureAccess } from "../auth/access-policy/feature-evaluation.mjs";
import {
    GATED_WIDGET_FEATURES,
    gatedFeatureFor,
    hasPlacementKeys,
    isGatedLocalKey,
    parseWidgetStateKey,
    resolveWidgetType,
    snapshotById,
    snapshotIds,
} from "./widget-feature-state.mjs";

export { GATED_WIDGET_FEATURES, parseWidgetStateKey };

function resolveFeatureAccess(access, parsed, featureKey, widgetType) {
    return resolveWidgetFeatureAccess(access, {
        appId: parsed.appId,
        workspaceId: parsed.workspaceId,
        widgetType,
        featureKey,
    });
}

function deny(message) {
    return { status: 403, message };
}

/**
 * Returns the widget-state map visible to a session, removing gated feature
 * slices when the feature is disabled or read is denied.
 */
export function filterWidgetStateForSession({
    widgetState,
    userState,
    access,
}) {
    if (!isRecord(widgetState)) {
        return widgetState;
    }
    const visible = {};
    for (const [key, snapshot] of Object.entries(widgetState)) {
        const parsed = parseWidgetStateKey(key);
        if (!parsed || !isGatedLocalKey(parsed.localKey)) {
            visible[key] = snapshot;
            continue;
        }
        const widgetType = resolveWidgetType(
            userState,
            parsed.workspaceId,
            parsed.widgetId,
        );
        if (!widgetType) {
            continue;
        }
        const entry = gatedFeatureFor(widgetType, parsed.localKey);
        if (!entry) {
            visible[key] = snapshot;
            continue;
        }
        const feature = resolveFeatureAccess(
            access,
            parsed,
            entry.featureKey,
            widgetType,
        );
        if (feature.read) {
            visible[key] = snapshot;
        }
    }
    return visible;
}

/**
 * Validates feature-gated widget-state writes for a session.
 * Returns an error status and message when the change is not allowed.
 */
export function validateWidgetStateForSession({
    previous,
    next,
    userState,
    access,
}) {
    const previousMap = isRecord(previous) ? previous : {};
    const nextMap = isRecord(next) ? next : {};
    const keys = new Set([
        ...Object.keys(previousMap),
        ...Object.keys(nextMap),
    ]);
    for (const key of keys) {
        const parsed = parseWidgetStateKey(key);
        if (!parsed || !isGatedLocalKey(parsed.localKey)) {
            continue;
        }
        const previousEntry = previousMap[key];
        const nextEntry = nextMap[key];
        if (isDeepStrictEqual(previousEntry, nextEntry)) {
            continue;
        }
        const widgetType = resolveWidgetType(
            userState,
            parsed.workspaceId,
            parsed.widgetId,
        );
        if (!widgetType) {
            return deny(
                `Widget feature permissions cannot be verified for widget instance "${parsed.widgetId}".`,
            );
        }
        const entry = gatedFeatureFor(widgetType, parsed.localKey);
        if (!entry) {
            continue;
        }
        const feature = resolveFeatureAccess(
            access,
            parsed,
            entry.featureKey,
            widgetType,
        );
        if (nextEntry === undefined) {
            if (!hasPlacementKeys(nextMap, parsed)) {
                continue;
            }
            const previousIds = snapshotIds(previousEntry?.["state"]);
            if (previousIds === undefined) {
                return {
                    status: 400,
                    message: "Saved filter snapshot state is invalid.",
                };
            }
            if (!feature.enabled || !feature.read) {
                return deny(
                    "Deleted snapshots require the saveStates feature to be enabled with read permission.",
                );
            }
            if (previousIds.length > 0 && !feature.delete) {
                return deny(
                    "Deleting saved filter snapshots is not allowed for your session.",
                );
            }
            continue;
        }
        const previousState = previousEntry?.["state"];
        const nextState = nextEntry?.["state"];
        const previousIds = snapshotIds(previousState ?? { snapshots: [] });
        const nextIds = snapshotIds(nextState);
        if (previousIds === undefined || nextIds === undefined) {
            return {
                status: 400,
                message: "Saved filter snapshot state is invalid.",
            };
        }
        if (!feature.enabled || !feature.read) {
            return deny(
                "Saved filter snapshots require the saveStates feature to be enabled with read permission.",
            );
        }
        const previousIdSet = new Set(previousIds);
        const nextIdSet = new Set(nextIds);
        const created = nextIds.filter((id) => !previousIdSet.has(id));
        const deleted = previousIds.filter((id) => !nextIdSet.has(id));
        const updated = nextIds.filter(
            (id) =>
                previousIdSet.has(id) &&
                !isDeepStrictEqual(
                    snapshotById(previousState, id),
                    snapshotById(nextState, id),
                ),
        );
        if (created.length > 0 && !feature.create) {
            return deny(
                "Creating saved filter snapshots is not allowed for your session.",
            );
        }
        if (deleted.length > 0 && !feature.delete) {
            return deny(
                "Deleting saved filter snapshots is not allowed for your session.",
            );
        }
        if (updated.length > 0 && !feature.update) {
            return deny(
                "Updating saved filter snapshots is not allowed for your session.",
            );
        }
    }
    return undefined;
}
