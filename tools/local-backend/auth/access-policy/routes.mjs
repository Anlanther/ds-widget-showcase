import { isRecord } from "../../../shared/validation/validation.mjs";
import { HttpError, readJsonBody, respondJson } from "../../http/http.mjs";
import { USER_ROLES, validateAccessPolicyInput } from "./model.mjs";
import { ensureAccessPolicyState } from "./state.mjs";
import { MOCK_PERSONAS } from "../oauth/mock-identity.mjs";
import { getCatalog, requireCapability } from "../../catalog/route-helpers.mjs";

const ACCESS_CAPABILITY_MESSAGE =
    "Managing access policies requires the workspace-admin role.";

function knownGroups() {
    const groups = new Set();
    for (const persona of MOCK_PERSONAS) {
        for (const group of persona.groups ?? []) {
            groups.add(group);
        }
    }
    return [...groups].sort((first, second) => first.localeCompare(second));
}

function buildTargets(state) {
    const catalog = getCatalog(state);
    const widgetTypes = new Set();
    const apps = catalog.apps.map((app) => {
        for (const workspace of app.workspaces) {
            for (const widgetType of workspace.widgetTypes ?? []) {
                widgetTypes.add(widgetType);
            }
        }
        return {
            id: app.id,
            slug: app.slug,
            name: app.name,
            icon: app.icon,
            workspaces: app.workspaces.map((workspace) => ({
                key: workspace.key,
                label: workspace.label,
                description: workspace.description,
            })),
        };
    });
    return {
        apps,
        widgetTypes: [...widgetTypes].sort((first, second) =>
            first.localeCompare(second),
        ),
    };
}

function validateResourceTarget(state, resource) {
    const catalog = getCatalog(state);
    if (resource.kind === "app") {
        if (!catalog.apps.some((app) => app.id === resource.appId)) {
            throw new HttpError(404, `App "${resource.appId}" was not found.`);
        }
        return;
    }
    if (resource.kind === "workspace" || resource.kind === "widget") {
        if (!resource.appId) {
            return;
        }
        const app = catalog.apps.find((item) => item.id === resource.appId);
        if (!app) {
            throw new HttpError(404, `App "${resource.appId}" was not found.`);
        }
        if (
            !app.workspaces.some(
                (workspace) => workspace.key === resource.workspaceKey,
            )
        ) {
            throw new HttpError(
                404,
                `Workspace "${resource.workspaceKey}" was not found in app "${resource.appId}".`,
            );
        }
    }
}

function readExpectedRevision(body) {
    if (
        !isRecord(body) ||
        !Number.isInteger(body["expectedRevision"]) ||
        body["expectedRevision"] < 1
    ) {
        throw new HttpError(400, "expectedRevision is required.");
    }
    return body["expectedRevision"];
}

export function createAccessPolicyRoutes({ store, requireSession }) {
    return [
        {
            method: "GET",
            path: "/api/access-policies",
            handler: async ({ req, res, state }) => {
                const session = await requireSession(req);
                requireCapability(
                    session,
                    "manageAccess",
                    ACCESS_CAPABILITY_MESSAGE,
                );
                const policyState = ensureAccessPolicyState(state);
                respondJson(req, res, 200, {
                    schemaVersion: 1,
                    revision: policyState.revision,
                    policies: policyState.policies,
                    principals: {
                        roles: USER_ROLES,
                        groups: knownGroups(),
                    },
                    targets: buildTargets(state),
                });
            },
        },
        {
            method: "PUT",
            path: "/api/access-policies",
            handler: async ({ req, res, state }) => {
                const session = await requireSession(req);
                requireCapability(
                    session,
                    "manageAccess",
                    ACCESS_CAPABILITY_MESSAGE,
                );
                const body = await readJsonBody(req);
                if (!isRecord(body)) {
                    throw new HttpError(
                        400,
                        "The access policy request is invalid.",
                    );
                }
                const expectedRevision = readExpectedRevision(body);
                const { policy, errors } = validateAccessPolicyInput(
                    body["policy"],
                );
                if (!policy || errors.length > 0) {
                    throw new HttpError(
                        400,
                        "The access policy is invalid.",
                        errors,
                    );
                }
                validateResourceTarget(state, policy.resource);
                const policyState = ensureAccessPolicyState(state);
                if (policyState.revision !== expectedRevision) {
                    throw new HttpError(
                        409,
                        "The access policy revision is stale.",
                    );
                }
                const isEmpty =
                    !policy.visibleTo &&
                    policy.rules.length === 0 &&
                    Object.keys(policy.features ?? {}).length === 0;
                const index = policyState.policies.findIndex(
                    (item) => item.id === policy.id,
                );
                if (isEmpty) {
                    if (index >= 0) {
                        policyState.policies.splice(index, 1);
                    }
                } else if (index >= 0) {
                    policyState.policies[index] = policy;
                } else {
                    policyState.policies.push(policy);
                }
                policyState.revision += 1;
                state.accessPolicies = policyState;
                await store.save();
                respondJson(req, res, 200, {
                    revision: policyState.revision,
                    policy: isEmpty ? null : policy,
                });
            },
        },
        {
            method: "DELETE",
            path: "/api/access-policies/:policyId",
            handler: async ({ req, res, state, params }) => {
                const session = await requireSession(req);
                requireCapability(
                    session,
                    "manageAccess",
                    ACCESS_CAPABILITY_MESSAGE,
                );
                const body = await readJsonBody(req);
                const expectedRevision = readExpectedRevision(body);
                const policyState = ensureAccessPolicyState(state);
                if (policyState.revision !== expectedRevision) {
                    throw new HttpError(
                        409,
                        "The access policy revision is stale.",
                    );
                }
                const index = policyState.policies.findIndex(
                    (item) => item.id === params.policyId,
                );
                if (index < 0) {
                    throw new HttpError(
                        404,
                        `Access policy "${params.policyId}" was not found.`,
                    );
                }
                policyState.policies.splice(index, 1);
                policyState.revision += 1;
                state.accessPolicies = policyState;
                await store.save();
                respondJson(req, res, 200, {
                    ok: true,
                    revision: policyState.revision,
                });
            },
        },
    ];
}
