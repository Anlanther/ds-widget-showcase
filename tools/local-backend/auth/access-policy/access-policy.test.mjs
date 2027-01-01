import assert from "node:assert/strict";
import test from "node:test";
import { capabilitiesForRole, MOCK_PERSONAS } from "../oauth/mock-identity.mjs";
import { buildEffectiveAccess } from "./evaluation.mjs";
import { validateAccessPolicyInput } from "./model.mjs";
import {
    createSeedAccessPolicyState,
    normalizeAccessPolicyState,
    pruneAccessPoliciesForRemoval,
} from "./state.mjs";

const ADMIN = { role: "workspace-admin", groups: ["showcase-admins"] };
const RESTRICTED = {
    role: "workspace-admin",
    groups: ["showcase-admins", "restricted"],
};

function policyFor(input) {
    const { policy, errors } = validateAccessPolicyInput(input);
    assert.deepEqual(errors, []);
    assert.ok(policy);
    return policy;
}

test("mock identities start with one full-access admin persona", () => {
    assert.deepEqual(
        MOCK_PERSONAS.map((persona) => persona.id),
        ["admin"],
    );
    const admin = MOCK_PERSONAS[0];
    assert.equal(admin.role, "workspace-admin");
    assert.deepEqual(admin.groups, ["showcase-admins"]);
    assert.deepEqual(admin.teams, ["team-core"]);
    assert.deepEqual(capabilitiesForRole(admin.role), {
        manageWidgets: true,
        manageWorkspaces: true,
        manageApps: true,
        manageAccess: true,
        switchAppChannel: true,
    });
    assert.deepEqual(capabilitiesForRole("unknown-role"), {
        manageWidgets: false,
        manageWorkspaces: false,
        manageApps: false,
        manageAccess: false,
        switchAppChannel: false,
    });
});

test("seeded policy state starts empty so the admin persona has full access", () => {
    const seeded = createSeedAccessPolicyState();
    assert.deepEqual(seeded.policies, []);
    assert.deepEqual(buildEffectiveAccess(ADMIN, seeded), {
        apps: {},
        workspaces: {},
        widgets: {},
        globalWidgets: {},
    });
});

test("evaluates roles and groups with most restrictive level winning", () => {
    const policy = policyFor({
        resource: { kind: "workspace", appId: "app", workspaceKey: "main" },
        rules: [
            { level: "readOnly", roles: ["workspace-admin"], reason: "ro" },
            { level: "locked", groups: ["restricted"], reason: "lock" },
        ],
    });
    const access = buildEffectiveAccess(RESTRICTED, {
        policies: [policy],
    });
    assert.deepEqual(access.workspaces["app:app:main"], {
        level: "locked",
        reason: "lock",
    });

    const hiddenPolicy = policyFor({
        resource: { kind: "app", appId: "app" },
        visibleTo: { roles: ["workspace-admin"] },
        audienceReason: "admins only",
        rules: [],
    });
    assert.equal(
        buildEffectiveAccess(
            { role: "workspace-admin", groups: ["restricted"] },
            { policies: [hiddenPolicy] },
        ).apps["app"],
        undefined,
    );
    assert.equal(
        buildEffectiveAccess(
            { role: "other", groups: ["restricted"] },
            { policies: [hiddenPolicy] },
        ).apps["app"].level,
        "hidden",
    );
});

test("normalizes policy state and drops invalid policies", () => {
    assert.deepEqual(validateAccessPolicyInput({}).errors.length > 0, true);
    assert.equal(
        validateAccessPolicyInput({
            resource: { kind: "app", appId: "app" },
            rules: [{ level: "visible", roles: ["workspace-admin"] }],
        }).policy,
        undefined,
    );
    assert.equal(
        validateAccessPolicyInput({
            resource: { kind: "app", appId: "app" },
            rules: [{ level: "hidden", roles: ["unknown-role"] }],
        }).policy,
        undefined,
    );
    const seeded = normalizeAccessPolicyState(undefined);
    assert.equal(seeded.changed, true);
    assert.deepEqual(seeded.state.policies, []);

    const normalized = normalizeAccessPolicyState({
        seeded: true,
        revision: 3,
        policies: [
            {
                resource: { kind: "app", appId: "app" },
                rules: [
                    {
                        level: "hidden",
                        roles: ["workspace-admin"],
                        reason: "test",
                    },
                ],
            },
            { resource: { kind: "app" } },
        ],
    });
    assert.equal(normalized.changed, true);
    assert.equal(normalized.state.revision, 3);
    assert.equal(normalized.state.policies.length, 1);
    assert.equal(normalized.state.policies[0].id, "app:app");
});

test("prunes policies for deleted apps and workspaces but keeps global widget rules", () => {
    const policies = [
        policyFor({
            resource: { kind: "app", appId: "core-dashboard" },
            rules: [{ level: "hidden", groups: ["restricted"] }],
        }),
        policyFor({
            resource: {
                kind: "workspace",
                appId: "core-dashboard",
                workspaceKey: "typical-dashboard",
            },
            rules: [{ level: "readOnly", groups: ["restricted"] }],
        }),
        policyFor({
            resource: {
                kind: "widget",
                widgetType: "core-grid",
                appId: "core-dashboard",
                workspaceKey: "typical-dashboard",
            },
            rules: [{ level: "hidden", groups: ["restricted"] }],
        }),
        policyFor({
            resource: { kind: "widget", widgetType: "showcase-console" },
            rules: [{ level: "hidden", groups: ["restricted"] }],
        }),
    ];
    const state = {
        accessPolicies: {
            schemaVersion: 1,
            seeded: true,
            revision: 1,
            policies,
        },
    };
    pruneAccessPoliciesForRemoval(state, {
        appId: "core-dashboard",
        workspaceIds: ["app:core-dashboard:typical-dashboard"],
    });
    assert.equal(
        state.accessPolicies.policies.some((policy) =>
            policy.id.includes("core-dashboard"),
        ),
        false,
    );
    assert.equal(
        state.accessPolicies.policies.some(
            (policy) => policy.id === "widget:showcase-console",
        ),
        true,
    );
});
