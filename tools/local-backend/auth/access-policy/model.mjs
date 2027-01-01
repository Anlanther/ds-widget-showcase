import { isRecord } from "../../../shared/validation/validation.mjs";
import { WORKSPACE_ROLES } from "../oauth/mock-identity.mjs";

export const USER_ROLES = [...WORKSPACE_ROLES];

export const ACCESS_LEVELS = ["visible", "readOnly", "locked", "hidden"];

import { normalizeFeatures } from "./features.mjs";

export { FEATURE_ACTIONS } from "./features.mjs";

const RESTRICTED_LEVELS = new Set(["readOnly", "locked", "hidden"]);

function isNonEmptyString(value) {
    return typeof value === "string" && value.trim().length > 0;
}

function stringArray(value) {
    if (!Array.isArray(value)) {
        return undefined;
    }
    const values = [];
    const seen = new Set();
    for (const entry of value) {
        if (!isNonEmptyString(entry)) {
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

function normalizeSelector(value) {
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
    if (roles.some((role) => !USER_ROLES.includes(role))) {
        return undefined;
    }
    if (roles.length === 0 && groups.length === 0) {
        return undefined;
    }
    return {
        ...(roles.length > 0 ? { roles } : {}),
        ...(groups.length > 0 ? { groups } : {}),
    };
}

function normalizeResource(value) {
    if (!isRecord(value) || !isNonEmptyString(value["kind"])) {
        return undefined;
    }
    const kind = value["kind"].trim();
    if (kind === "app") {
        return isNonEmptyString(value["appId"])
            ? { kind: "app", appId: value["appId"].trim() }
            : undefined;
    }
    if (kind === "workspace") {
        if (
            !isNonEmptyString(value["appId"]) ||
            !isNonEmptyString(value["workspaceKey"])
        ) {
            return undefined;
        }
        return {
            kind: "workspace",
            appId: value["appId"].trim(),
            workspaceKey: value["workspaceKey"].trim(),
        };
    }
    if (kind === "widget") {
        if (!isNonEmptyString(value["widgetType"])) {
            return undefined;
        }
        const hasApp = value["appId"] !== undefined;
        const hasWorkspace = value["workspaceKey"] !== undefined;
        if (hasApp !== hasWorkspace) {
            return undefined;
        }
        if (
            hasApp &&
            (!isNonEmptyString(value["appId"]) ||
                !isNonEmptyString(value["workspaceKey"]))
        ) {
            return undefined;
        }
        return {
            kind: "widget",
            widgetType: value["widgetType"].trim(),
            ...(hasApp
                ? {
                      appId: value["appId"].trim(),
                      workspaceKey: value["workspaceKey"].trim(),
                  }
                : {}),
        };
    }
    return undefined;
}

export function policyIdForResource(resource) {
    if (resource.kind === "app") {
        return `app:${resource.appId}`;
    }
    if (resource.kind === "workspace") {
        return `workspace:${resource.appId}:${resource.workspaceKey}`;
    }
    return resource.appId
        ? `widget:${resource.appId}:${resource.workspaceKey}:${resource.widgetType}`
        : `widget:${resource.widgetType}`;
}

function normalizeRule(value) {
    if (!isRecord(value) || !isNonEmptyString(value["level"])) {
        return undefined;
    }
    const level = value["level"].trim();
    if (!RESTRICTED_LEVELS.has(level)) {
        return undefined;
    }
    const roles =
        value["roles"] === undefined ? [] : stringArray(value["roles"]);
    const groups =
        value["groups"] === undefined ? [] : stringArray(value["groups"]);
    if (
        !roles ||
        !groups ||
        roles.some((role) => !USER_ROLES.includes(role)) ||
        (roles.length === 0 && groups.length === 0)
    ) {
        return undefined;
    }
    if (value["reason"] !== undefined && typeof value["reason"] !== "string") {
        return undefined;
    }
    const reason =
        typeof value["reason"] === "string" ? value["reason"].trim() : "";
    return {
        level,
        ...(roles.length > 0 ? { roles } : {}),
        ...(groups.length > 0 ? { groups } : {}),
        ...(reason ? { reason } : {}),
    };
}

export function validateAccessPolicyInput(value) {
    const errors = [];
    if (!isRecord(value)) {
        return { policy: undefined, errors: ["Policy must be an object."] };
    }
    const resource = normalizeResource(value["resource"]);
    if (!resource) {
        errors.push("Policy resource is invalid.");
    }
    let visibleTo;
    if (value["visibleTo"] !== undefined) {
        visibleTo = normalizeSelector(value["visibleTo"]);
        if (!visibleTo) {
            errors.push(
                "visibleTo must contain at least one valid role or group.",
            );
        }
    }
    let audienceReason;
    if (value["audienceReason"] !== undefined) {
        if (typeof value["audienceReason"] !== "string") {
            errors.push("audienceReason must be a string.");
        } else if (value["audienceReason"].trim().length > 0) {
            audienceReason = value["audienceReason"].trim();
        }
    }
    const rawRules = value["rules"] === undefined ? [] : value["rules"];
    if (!Array.isArray(rawRules)) {
        errors.push("Policy rules must be an array.");
    }
    const rules = [];
    if (Array.isArray(rawRules)) {
        rawRules.forEach((rawRule, index) => {
            const rule = normalizeRule(rawRule);
            if (!rule) {
                errors.push(
                    `Rule ${index} must have a valid level and at least one valid role or group.`,
                );
                return;
            }
            rules.push(rule);
        });
    }
    const featureResult = normalizeFeatures(value["features"]);
    errors.push(...featureResult.errors);
    if (
        value["features"] !== undefined &&
        resource &&
        resource.kind !== "widget"
    ) {
        errors.push("Policy features are only valid for widget resources.");
    }
    if (errors.length > 0 || !resource) {
        return { policy: undefined, errors };
    }
    return {
        policy: {
            id: policyIdForResource(resource),
            resource,
            ...(visibleTo ? { visibleTo } : {}),
            ...(audienceReason ? { audienceReason } : {}),
            rules,
            ...(resource.kind === "widget" && featureResult.features
                ? { features: featureResult.features }
                : {}),
        },
        errors: [],
    };
}
