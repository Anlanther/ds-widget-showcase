import { createSeedCatalog } from "../catalog/app-catalog.seed.mjs";
import {
    normalizeStoredCompositionPublications,
    normalizeStoredCompositions,
} from "../compositions.mjs";
import { normalizeReleaseState } from "../releases.mjs";
import { normalizeWidgetUsageState } from "../widget-lifecycle.mjs";
import {
    isNonEmptyString,
    isRecord,
} from "../../shared/validation/validation.mjs";
import { normalizeStoredApp } from "../catalog.mjs";
import { normalizeAccessPolicyState } from "../auth/access-policy.mjs";

export function defaultUserState() {
    return {
        preferences: {},
        workspaceWidgets: {},
        appChannels: {},
        widgetState: {},
        widgetCollapse: {},
        userApps: {
            favouriteAppIds: [],
        },
    };
}

export function normalizeUserState(value) {
    const defaults = defaultUserState();
    if (!isRecord(value)) {
        return {
            state: defaults,
            legacyCreatedApps: [],
            legacyWorkspaceMetadata: {},
        };
    }
    const preferences = isRecord(value["preferences"])
        ? { ...value["preferences"] }
        : defaults.preferences;
    const workspaceWidgets = isRecord(value["workspaceWidgets"])
        ? { ...value["workspaceWidgets"] }
        : defaults.workspaceWidgets;
    const appChannels = isRecord(value["appChannels"])
        ? { ...value["appChannels"] }
        : defaults.appChannels;
    const widgetState = isRecord(value["widgetState"])
        ? { ...value["widgetState"] }
        : {};
    const widgetCollapse = isRecord(value["widgetCollapse"])
        ? { ...value["widgetCollapse"] }
        : defaults.widgetCollapse;
    if (isRecord(value["gridState"])) {
        for (const [key, entry] of Object.entries(value["gridState"])) {
            if (!(key in widgetState)) {
                widgetState[key] = entry;
            }
        }
    }
    const rawApps = isRecord(value["userApps"]) ? value["userApps"] : {};
    const favouriteAppIds = Array.isArray(rawApps["favouriteAppIds"])
        ? rawApps["favouriteAppIds"].filter(isNonEmptyString)
        : defaults.userApps.favouriteAppIds;
    const legacyCreatedApps = Array.isArray(rawApps["createdApps"])
        ? rawApps["createdApps"].filter(isRecord)
        : [];
    const legacyWorkspaceMetadata = isRecord(value["workspaceMetadata"])
        ? { ...value["workspaceMetadata"] }
        : {};
    return {
        state: {
            preferences,
            workspaceWidgets,
            appChannels,
            widgetState,
            widgetCollapse,
            userApps: { favouriteAppIds },
        },
        legacyCreatedApps,
        legacyWorkspaceMetadata,
    };
}

function normalizeSessions(value) {
    const sessions = {};
    if (!isRecord(value)) {
        return sessions;
    }
    for (const [sessionId, session] of Object.entries(value)) {
        if (
            !isNonEmptyString(sessionId) ||
            !isRecord(session) ||
            !isNonEmptyString(session["accessToken"]) ||
            !isNonEmptyString(session["personaId"]) ||
            typeof session["expiresAt"] !== "number" ||
            !Number.isFinite(session["expiresAt"])
        ) {
            continue;
        }
        sessions[sessionId] = {
            accessToken: session["accessToken"],
            personaId: session["personaId"],
            expiresAt: session["expiresAt"],
        };
    }
    return sessions;
}

export function normalizeState(value) {
    let changed = false;
    const rawCatalog =
        isRecord(value) && isRecord(value["catalog"]) ? value["catalog"] : null;
    let catalog;
    if (rawCatalog && rawCatalog["seeded"] === true) {
        const apps = [];
        const rawApps = Array.isArray(rawCatalog["apps"])
            ? rawCatalog["apps"]
            : [];
        for (const rawApp of rawApps) {
            const app = normalizeStoredApp(rawApp);
            if (app) {
                if (!isRecord(rawApp) || rawApp["category"] !== app.category) {
                    changed = true;
                }
                apps.push(app);
            } else {
                changed = true;
            }
        }
        catalog = { seeded: true, apps };
    } else {
        catalog = createSeedCatalog();
        changed = true;
    }
    const users = {};
    const legacyUsers = [];
    if (isRecord(value) && isRecord(value["users"])) {
        for (const [userId, rawUserState] of Object.entries(value["users"])) {
            if (!isNonEmptyString(userId)) {
                continue;
            }
            const migrated = normalizeUserState(rawUserState);
            users[userId] = migrated.state;
            if (
                migrated.legacyCreatedApps.length > 0 ||
                Object.keys(migrated.legacyWorkspaceMetadata).length > 0
            ) {
                changed = true;
                legacyUsers.push({
                    userId,
                    createdApps: migrated.legacyCreatedApps,
                    workspaceMetadata: migrated.legacyWorkspaceMetadata,
                });
            }
        }
    }
    const normalizedCompositions = normalizeStoredCompositions(
        isRecord(value) ? value["compositions"] : undefined,
    );
    if (normalizedCompositions.changed) {
        changed = true;
    }
    const normalizedCompositionPublications =
        normalizeStoredCompositionPublications(
            isRecord(value) ? value["compositionPublications"] : undefined,
        );
    if (normalizedCompositionPublications.changed) {
        changed = true;
    }
    const normalizedReleases = normalizeReleaseState(
        isRecord(value) ? value : undefined,
    );
    if (normalizedReleases.changed) {
        changed = true;
    }
    const normalizedWidgetUsage = normalizeWidgetUsageState(
        isRecord(value) ? value["widgetUsage"] : undefined,
    );
    if (normalizedWidgetUsage.changed) {
        changed = true;
    }
    const normalizedAccessPolicies = normalizeAccessPolicyState(
        isRecord(value) ? value["accessPolicies"] : undefined,
    );
    if (normalizedAccessPolicies.changed) {
        changed = true;
    }
    return {
        state: {
            sessions: normalizeSessions(
                isRecord(value) ? value["sessions"] : undefined,
            ),
            users,
            catalog,
            accessPolicies: normalizedAccessPolicies.state,
            compositions: normalizedCompositions.compositions,
            compositionPublications:
                normalizedCompositionPublications.compositionPublications,
            ...normalizedReleases.records,
            widgetUsage: normalizedWidgetUsage.record,
        },
        legacyUsers,
        changed,
    };
}
