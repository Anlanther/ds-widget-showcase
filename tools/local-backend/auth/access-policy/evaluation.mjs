import { isRecord } from "../../../shared/validation/validation.mjs";
import { appWorkspaceId } from "../../catalog/values.mjs";
import { createSeedAccessPolicyState } from "./state.mjs";
import {
    ensureFeatureTarget,
    evaluateFeatureEntry,
    mergeFeatureAccess,
} from "./feature-evaluation.mjs";

export { resolveWidgetFeatureAccess } from "./feature-evaluation.mjs";

const ACCESS_WEIGHT = {
    visible: 0,
    readOnly: 1,
    locked: 2,
    hidden: 3,
};

function isNonEmptyString(value) {
    return typeof value === "string" && value.trim().length > 0;
}

function matchesSelector(selector, subject) {
    if (!selector) {
        return false;
    }
    const roles = Array.isArray(selector.roles) ? selector.roles : [];
    const groups = Array.isArray(selector.groups) ? selector.groups : [];
    if (subject.role && roles.includes(subject.role)) {
        return true;
    }
    return groups.some((group) => subject.groups.includes(group));
}

function evaluatePolicy(policy, subject) {
    if (policy.visibleTo && !matchesSelector(policy.visibleTo, subject)) {
        return {
            level: "hidden",
            reason: policy.audienceReason ?? "This resource is restricted.",
        };
    }
    let result = { level: "visible" };
    for (const rule of policy.rules ?? []) {
        if (!matchesSelector(rule, subject)) {
            continue;
        }
        if (ACCESS_WEIGHT[rule.level] > ACCESS_WEIGHT[result.level]) {
            result = {
                level: rule.level,
                ...(rule.reason ? { reason: rule.reason } : {}),
            };
        }
    }
    return result;
}

function combineDecisions(first, second) {
    if (!first) {
        return second;
    }
    if (!second) {
        return first;
    }
    return ACCESS_WEIGHT[second.level] > ACCESS_WEIGHT[first.level]
        ? second
        : first;
}

function addDecision(target, key, decision) {
    if (!decision || decision.level === "visible") {
        return;
    }
    target[key] = combineDecisions(target[key], decision);
}

function normalizeSubject(subjectOrGroups) {
    if (Array.isArray(subjectOrGroups)) {
        return { role: null, groups: subjectOrGroups };
    }
    if (isRecord(subjectOrGroups)) {
        return {
            role: isNonEmptyString(subjectOrGroups["role"])
                ? subjectOrGroups["role"]
                : null,
            groups: Array.isArray(subjectOrGroups["groups"])
                ? subjectOrGroups["groups"].filter(isNonEmptyString)
                : [],
        };
    }
    return { role: null, groups: [] };
}

/**
 * Builds the effective access decision map for a session subject from persisted
 * access policies. Policies default to the seeded policy set when omitted.
 */
export function buildEffectiveAccess(subjectOrGroups, policyState) {
    const subject = normalizeSubject(subjectOrGroups);
    const policies =
        isRecord(policyState) && Array.isArray(policyState.policies)
            ? policyState.policies
            : createSeedAccessPolicyState().policies;
    const apps = {};
    const workspaces = {};
    const widgets = {};
    const globalWidgets = {};
    const widgetFeatures = {};
    const globalWidgetFeatures = {};
    for (const policy of policies) {
        if (!policy || !policy.resource) {
            continue;
        }
        const decision = evaluatePolicy(policy, subject);
        if (decision.level !== "visible") {
            const { resource } = policy;
            if (resource.kind === "app") {
                addDecision(apps, resource.appId, decision);
            } else if (resource.kind === "workspace") {
                addDecision(
                    workspaces,
                    appWorkspaceId(resource.appId, resource.workspaceKey),
                    decision,
                );
            } else if (resource.kind === "widget") {
                if (resource.appId && resource.workspaceKey) {
                    const workspaceId = appWorkspaceId(
                        resource.appId,
                        resource.workspaceKey,
                    );
                    if (!isRecord(widgets[workspaceId])) {
                        widgets[workspaceId] = {};
                    }
                    addDecision(
                        widgets[workspaceId],
                        resource.widgetType,
                        decision,
                    );
                } else {
                    addDecision(globalWidgets, resource.widgetType, decision);
                }
            }
        }
        if (policy.resource.kind !== "widget" || !isRecord(policy.features)) {
            continue;
        }
        const scopedWorkspaceId =
            policy.resource.appId && policy.resource.workspaceKey
                ? appWorkspaceId(
                      policy.resource.appId,
                      policy.resource.workspaceKey,
                  )
                : undefined;
        for (const [featureKey, entry] of Object.entries(policy.features)) {
            const featureDecision = evaluateFeatureEntry(entry, subject);
            if (!featureDecision) {
                continue;
            }
            const target = scopedWorkspaceId
                ? ensureFeatureTarget(
                      widgetFeatures,
                      scopedWorkspaceId,
                      policy.resource.widgetType,
                  )
                : ensureFeatureTarget(
                      globalWidgetFeatures,
                      policy.resource.widgetType,
                  );
            target[featureKey] = mergeFeatureAccess(
                target[featureKey],
                featureDecision,
            );
        }
    }
    return {
        apps,
        workspaces,
        widgets,
        globalWidgets,
        widgetFeatures,
        globalWidgetFeatures,
    };
}

