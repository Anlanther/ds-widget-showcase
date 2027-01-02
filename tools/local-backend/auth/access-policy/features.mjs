import { isRecord } from "../../../shared/validation/validation.mjs";
import { WORKSPACE_ROLES } from "../oauth/mock-identity.mjs";

export const FEATURE_ACTIONS = ["create", "read", "update", "delete"];

const MAX_POLICY_FEATURES = 32;
const MAX_FEATURE_KEY_LENGTH = 64;

function stringArray(value) {
    if (!Array.isArray(value)) {
        return undefined;
    }
    const values = [];
    const seen = new Set();
    for (const entry of value) {
        if (typeof entry !== "string" || entry.trim().length === 0) {
            return undefined;
        }
        const normalized = entry.trim();
        if (!seen.has(normalized)) {
            seen.add(normalized);
            values.push(normalized);
        }
    }
    return values;
}

function normalizeFeatureActionSelector(value) {
    if (!isRecord(value)) {
        return undefined;
    }
    const roles =
        value["roles"] === undefined ? [] : stringArray(value["roles"]);
    const groups =
        value["groups"] === undefined ? [] : stringArray(value["groups"]);
    if (!roles || !groups) {
        return undefined;
    }
    if (roles.some((role) => !WORKSPACE_ROLES.includes(role))) {
        return undefined;
    }
    return {
        ...(roles.length > 0 ? { roles } : {}),
        ...(groups.length > 0 ? { groups } : {}),
    };
}

export function normalizeFeatures(value) {
    if (value === undefined) {
        return { features: undefined, errors: [] };
    }
    if (!isRecord(value)) {
        return {
            features: undefined,
            errors: ["Policy features must be an object."],
        };
    }
    const errors = [];
    const entries = Object.entries(value);
    if (entries.length > MAX_POLICY_FEATURES) {
        errors.push(
            `Policy features must not exceed ${MAX_POLICY_FEATURES} entries.`,
        );
    }
    const features = {};
    for (const [rawKey, rawFeature] of entries) {
        const key = rawKey.trim();
        if (!key || key.length > MAX_FEATURE_KEY_LENGTH) {
            errors.push(
                `Feature keys must be non-empty strings up to ${MAX_FEATURE_KEY_LENGTH} characters.`,
            );
            continue;
        }
        if (!isRecord(rawFeature)) {
            errors.push(`Feature "${key}" must be an object.`);
            continue;
        }
        const enabled =
            rawFeature["enabled"] === undefined
                ? true
                : rawFeature["enabled"];
        if (typeof enabled !== "boolean") {
            errors.push(`Feature "${key}" enabled must be a boolean.`);
            continue;
        }
        let actions;
        if (rawFeature["actions"] !== undefined) {
            if (!isRecord(rawFeature["actions"])) {
                errors.push(`Feature "${key}" actions must be an object.`);
                continue;
            }
            actions = {};
            for (const [actionName, rawSelector] of Object.entries(
                rawFeature["actions"],
            )) {
                if (!FEATURE_ACTIONS.includes(actionName)) {
                    errors.push(
                        `Feature "${key}" has an unsupported action "${actionName}".`,
                    );
                    continue;
                }
                const selector = normalizeFeatureActionSelector(rawSelector);
                if (!selector) {
                    errors.push(
                        `Feature "${key}" action "${actionName}" must reference valid roles or groups.`,
                    );
                    continue;
                }
                actions[actionName] = selector;
            }
        }
        features[key] = {
            enabled,
            ...(actions && Object.keys(actions).length > 0 ? { actions } : {}),
        };
    }
    return {
        features: Object.keys(features).length > 0 ? features : undefined,
        errors,
    };
}
