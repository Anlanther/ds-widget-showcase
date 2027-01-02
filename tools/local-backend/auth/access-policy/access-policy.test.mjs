import assert from "node:assert/strict";
import test from "node:test";
import { capabilitiesForRole, MOCK_PERSONAS } from "../oauth/mock-identity.mjs";
import {
    buildEffectiveAccess,
    resolveWidgetFeatureAccess,
} from "./evaluation.mjs";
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

test("mock identities include admin and tester personas", () => {
    assert.deepEqual(
        MOCK_PERSONAS.map((persona) => persona.id),
        ["admin", "tester"],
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
    const tester = MOCK_PERSONAS.find((persona) => persona.id === "tester");
    assert.ok(tester);
    assert.equal(tester.role, "tester");
    assert.deepEqual(tester.groups, ["showcase-testers"]);
    assert.deepEqual(tester.teams, ["team-core"]);
    assert.deepEqual(capabilitiesForRole(tester.role), {
        manageWidgets: false,
        manageWorkspaces: false,
        manageApps: false,
        manageAccess: false,
        switchAppChannel: false,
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
        widgetFeatures: {},
        globalWidgetFeatures: {},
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

test("validates widget feature policies and evaluates action allowlists", () => {
    const policy = policyFor({
        resource: {
            kind: "widget",
            widgetType: "core-filter",
            appId: "core-dashboard",
            workspaceKey: "typical-dashboard",
        },
        features: {
            saveStates: {
                enabled: true,
                actions: {
                    create: { roles: ["workspace-admin"] },
                    read: {},
                    delete: { roles: ["workspace-admin"] },
                },
            },
        },
    });
    assert.deepEqual(policy.features.saveStates, {
        enabled: true,
        actions: {
            create: { roles: ["workspace-admin"] },
            read: {},
            delete: { roles: ["workspace-admin"] },
        },
    });
    const testerAccess = buildEffectiveAccess(
        { role: "tester", groups: ["showcase-testers"] },
        { policies: [policy] },
    );
    assert.equal(
        testerAccess.widgetFeatures["app:core-dashboard:typical-dashboard"][
            "core-filter"
        ]["saveStates"].read,
        true,
    );
    assert.equal(
        testerAccess.widgetFeatures["app:core-dashboard:typical-dashboard"][
            "core-filter"
        ]["saveStates"].create,
        false,
    );
    assert.equal(
        resolveWidgetFeatureAccess(testerAccess, {
            appId: "core-dashboard",
            workspaceId: "app:core-dashboard:typical-dashboard",
            widgetType: "core-filter",
            featureKey: "saveStates",
        }).update,
        true,
    );
    assert.equal(
        resolveWidgetFeatureAccess(testerAccess, {
            appId: "core-dashboard",
            workspaceId: "app:core-dashboard:typical-dashboard",
            widgetType: "core-filter",
            featureKey: "saveStates",
        }).delete,
        false,
    );
    assert.equal(
        validateAccessPolicyInput({
            resource: { kind: "app", appId: "core-dashboard" },
            features: { saveStates: {} },
        }).policy,
        undefined,
    );
    assert.equal(
        validateAccessPolicyInput({
            resource: {
                kind: "widget",
                widgetType: "core-filter",
                appId: "core-dashboard",
                workspaceKey: "typical-dashboard",
            },
            features: {
                saveStates: { actions: { approve: {} } },
            },
        }).policy,
        undefined,
    );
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
                widgetType: "grid-demo",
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
