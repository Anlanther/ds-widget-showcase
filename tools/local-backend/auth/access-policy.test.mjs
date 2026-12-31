import assert from "node:assert/strict";
import test from "node:test";
import {
    buildEffectiveAccess,
    createSeedAccessPolicyState,
    normalizeAccessPolicyState,
    pruneAccessPoliciesForRemoval,
    validateAccessPolicyInput,
} from "./access-policy.mjs";

const VIEWER = { role: "workspace-viewer", groups: ["showcase-viewers"] };
const ANALYST = {
    role: "workspace-member",
    groups: ["showcase-members", "analytics"],
};
const ADMIN = {
    role: "workspace-admin",
    groups: ["showcase-admins", "design-system", "analytics"],
};

test("seeded policies restrict console, portfolio desk, and viewer resources", () => {
    const viewer = buildEffectiveAccess(VIEWER);
    assert.deepEqual(viewer.apps["builtin:console-lab"], {
        level: "hidden",
        reason: "Console Lab is restricted to workspace admins.",
    });
    assert.equal(viewer.apps["builtin:portfolio-desk"].level, "hidden");
    assert.equal(viewer.globalWidgets["showcase-console"].level, "hidden");
    assert.equal(
        viewer.workspaces["app:builtin:orders:orders"].level,
        "locked",
    );
    assert.equal(
        viewer.workspaces["app:builtin:research-workspace:research"].level,
        "readOnly",
    );
    assert.equal(
        viewer.widgets["app:builtin:research-workspace:research"][
            "credit-ratings"
        ].level,
        "hidden",
    );

    const admin = buildEffectiveAccess(ADMIN);
    assert.equal(admin.apps["builtin:console-lab"], undefined);
    assert.equal(admin.globalWidgets["showcase-console"], undefined);

    const analyst = buildEffectiveAccess(ANALYST);
    assert.equal(analyst.apps["builtin:console-lab"].level, "hidden");
    assert.equal(analyst.apps["builtin:portfolio-desk"], undefined);
    assert.equal(
        analyst.workspaces["app:builtin:orders:orders"],
        undefined,
    );
});

test("evaluates roles and groups with most restrictive level winning", () => {
    const policy = validateAccessPolicyInput({
        resource: { kind: "workspace", appId: "app", workspaceKey: "main" },
        rules: [
            { level: "readOnly", roles: ["workspace-viewer"], reason: "ro" },
            { level: "locked", groups: ["showcase-viewers"], reason: "lock" },
        ],
    }).policy;
    assert.ok(policy);
    const access = buildEffectiveAccess(VIEWER, {
        policies: [policy],
    });
    assert.deepEqual(access.workspaces["app:app:main"], {
        level: "locked",
        reason: "lock",
    });

    const hiddenPolicy = validateAccessPolicyInput({
        resource: { kind: "app", appId: "app" },
        visibleTo: { roles: ["workspace-admin"] },
        audienceReason: "admins only",
        rules: [],
    }).policy;
    assert.ok(hiddenPolicy);
    assert.equal(
        buildEffectiveAccess(ANALYST, { policies: [hiddenPolicy] }).apps[
            "app"
        ].level,
        "hidden",
    );
    assert.equal(
        buildEffectiveAccess(ADMIN, { policies: [hiddenPolicy] }).apps["app"],
        undefined,
    );
});

test("normalizes policy state and drops invalid policies", () => {
    assert.deepEqual(validateAccessPolicyInput({}).errors.length > 0, true);
    assert.equal(
        validateAccessPolicyInput({
            resource: { kind: "app", appId: "app" },
            rules: [{ level: "visible", roles: ["workspace-viewer"] }],
        }).policy,
        undefined,
    );
    const seeded = normalizeAccessPolicyState(undefined);
    assert.equal(seeded.changed, true);
    assert.ok(seeded.state.policies.length > 0);

    const normalized = normalizeAccessPolicyState({
        seeded: true,
        revision: 3,
        policies: [
            {
                resource: { kind: "app", appId: "app" },
                rules: [
                    {
                        level: "hidden",
                        roles: ["workspace-viewer"],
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
    const state = { accessPolicies: createSeedAccessPolicyState() };
    pruneAccessPoliciesForRemoval(state, {
        appId: "builtin:research-workspace",
        workspaceIds: ["app:builtin:research-workspace:research"],
    });
    assert.equal(
        state.accessPolicies.policies.some((policy) =>
            policy.id.includes("builtin:research-workspace"),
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
