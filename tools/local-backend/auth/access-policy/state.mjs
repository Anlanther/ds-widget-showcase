import { isRecord } from "../../../shared/validation/validation.mjs";
import { appWorkspaceId } from "../../catalog/values.mjs";
import { validateAccessPolicyInput } from "./model.mjs";

export function normalizeAccessPolicyState(value) {
    if (
        !isRecord(value) ||
        value["seeded"] !== true ||
        !Array.isArray(value["policies"])
    ) {
        return { state: createSeedAccessPolicyState(), changed: true };
    }
    let changed = false;
    const policiesById = new Map();
    for (const rawPolicy of value["policies"]) {
        const { policy } = validateAccessPolicyInput(rawPolicy);
        if (!policy) {
            changed = true;
            continue;
        }
        if (policiesById.has(policy.id)) {
            changed = true;
        }
        policiesById.set(policy.id, policy);
    }
    const revision =
        Number.isInteger(value["revision"]) && value["revision"] > 0
            ? value["revision"]
            : 1;
    if (revision !== value["revision"]) {
        changed = true;
    }
    if (policiesById.size !== value["policies"].length) {
        changed = true;
    }
    return {
        state: {
            schemaVersion: 1,
            seeded: true,
            revision,
            policies: [...policiesById.values()],
        },
        changed,
    };
}

export function ensureAccessPolicyState(state) {
    if (
        !isRecord(state.accessPolicies) ||
        !Array.isArray(state.accessPolicies.policies)
    ) {
        state.accessPolicies = createSeedAccessPolicyState();
    }
    return state.accessPolicies;
}

export function pruneAccessPoliciesForRemoval(state, { appId, workspaceIds }) {
    const policyState = ensureAccessPolicyState(state);
    const workspaceIdSet = new Set(workspaceIds ?? []);
    const before = policyState.policies.length;
    policyState.policies = policyState.policies.filter((policy) => {
        const resource = policy.resource;
        if (!resource) {
            return false;
        }
        if (appId && resource.appId === appId) {
            return false;
        }
        if (
            resource.kind === "workspace" &&
            workspaceIdSet.has(
                appWorkspaceId(resource.appId, resource.workspaceKey),
            )
        ) {
            return false;
        }
        if (
            resource.kind === "widget" &&
            resource.appId &&
            resource.workspaceKey &&
            workspaceIdSet.has(
                appWorkspaceId(resource.appId, resource.workspaceKey),
            )
        ) {
            return false;
        }
        return true;
    });
    if (policyState.policies.length !== before) {
        policyState.revision += 1;
    }
}

/** Returns the seeded default policy state, with no restrictions until roles and personas are added. */
export function createSeedAccessPolicyState() {
    return {
        schemaVersion: 1,
        seeded: true,
        revision: 1,
        policies: [],
    };
}
