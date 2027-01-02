import assert from "node:assert/strict";
import test from "node:test";
import { buildEffectiveAccess } from "../auth/access-policy/evaluation.mjs";
import { validateAccessPolicyInput } from "../auth/access-policy/model.mjs";
import {
    filterWidgetStateForSession,
    parseWidgetStateKey,
    validateWidgetStateForSession,
} from "./widget-features.mjs";

const WORKSPACE_ID = "app:core-dashboard:typical-dashboard";
const WIDGET_ID = "filter-1";

function stateKey(localKey) {
    return [
        "core-dashboard",
        WORKSPACE_ID,
        WIDGET_ID,
        localKey,
    ]
        .map((part) => encodeURIComponent(part))
        .join(":");
}

const USER_STATE = {
    workspaceWidgets: {
        [WORKSPACE_ID]: [
            {
                type: "core-filter",
                metadata: { uuid: WIDGET_ID },
            },
        ],
    },
};

function snapshotEntry(name, updatedAt = "2027-01-01T00:00:00.000Z") {
    return {
        schemaVersion: 1,
        state: {
            snapshots: [
                {
                    id: "snapshot-1",
                    name,
                    filters: { country: ["France"] },
                    createdAt: "2027-01-01T00:00:00.000Z",
                    updatedAt,
                },
            ],
            activeSnapshotId: "snapshot-1",
        },
    };
}

function featurePolicy(features) {
    const { policy, errors } = validateAccessPolicyInput({
        resource: {
            kind: "widget",
            widgetType: "core-filter",
            appId: "core-dashboard",
            workspaceKey: "typical-dashboard",
        },
        features: { saveStates: features },
    });
    assert.deepEqual(errors, []);
    assert.ok(policy);
    return policy;
}

function accessFor(policies) {
    return buildEffectiveAccess(
        { role: "tester", groups: ["showcase-testers"] },
        { policies },
    );
}

test("parses widget state keys into placement and local key", () => {
    assert.deepEqual(parseWidgetStateKey(stateKey("snapshots")), {
        appId: "core-dashboard",
        workspaceId: WORKSPACE_ID,
        widgetId: WIDGET_ID,
        localKey: "snapshots",
    });
    assert.equal(parseWidgetStateKey("not-a-widget-state-key"), undefined);
});

test("disabled or read-denied features are filtered from reads", () => {
    const widgetState = { [stateKey("snapshots")]: snapshotEntry("Alpha") };
    const disabled = accessFor([
        featurePolicy({ enabled: false }),
    ]);
    assert.deepEqual(
        filterWidgetStateForSession({
            widgetState,
            userState: USER_STATE,
            access: disabled,
        }),
        {},
    );
    const readDenied = accessFor([
        featurePolicy({ actions: { read: { groups: ["showcase-admins"] } } }),
    ]);
    assert.deepEqual(
        filterWidgetStateForSession({
            widgetState,
            userState: USER_STATE,
            access: readDenied,
        }),
        {},
    );
    const allowed = accessFor([featurePolicy({})]);
    assert.deepEqual(
        filterWidgetStateForSession({
            widgetState,
            userState: USER_STATE,
            access: allowed,
        }),
        widgetState,
    );
});

test("write validation enforces create, update, and delete permissions", () => {
    const previous = {};
    const next = { [stateKey("snapshots")]: snapshotEntry("Alpha") };
    const createDenied = accessFor([
        featurePolicy({ actions: { create: { roles: ["workspace-admin"] } } }),
    ]);
    assert.equal(
        validateWidgetStateForSession({
            previous,
            next,
            userState: USER_STATE,
            access: createDenied,
        })?.status,
        403,
    );
    const allowed = accessFor([featurePolicy({})]);
    assert.equal(
        validateWidgetStateForSession({
            previous,
            next,
            userState: USER_STATE,
            access: allowed,
        }),
        undefined,
    );
    const updateDenied = accessFor([
        featurePolicy({ actions: { update: { roles: ["workspace-admin"] } } }),
    ]);
    assert.equal(
        validateWidgetStateForSession({
            previous: next,
            next: { [stateKey("snapshots")]: snapshotEntry("Renamed") },
            userState: USER_STATE,
            access: updateDenied,
        })?.status,
        403,
    );
    const deleteDenied = accessFor([
        featurePolicy({ actions: { delete: { roles: ["workspace-admin"] } } }),
    ]);
    assert.equal(
        validateWidgetStateForSession({
            previous: next,
            next: { [stateKey("snapshots")]: { schemaVersion: 1, state: { snapshots: [], activeSnapshotId: null } } },
            userState: USER_STATE,
            access: deleteDenied,
        })?.status,
        403,
    );
    assert.equal(
        validateWidgetStateForSession({
            previous: next,
            next: { [stateKey("snapshots")]: { schemaVersion: 1, state: { snapshots: [], activeSnapshotId: null } } },
            userState: USER_STATE,
            access: allowed,
        }),
        undefined,
    );
});

test("placement pruning and active snapshot changes are separate from snapshot deletion", () => {
    const previous = { [stateKey("snapshots")]: snapshotEntry("Alpha") };
    const deleteDenied = accessFor([
        featurePolicy({ actions: { delete: { roles: ["workspace-admin"] } } }),
    ]);
    assert.equal(
        validateWidgetStateForSession({
            previous,
            next: {},
            userState: USER_STATE,
            access: deleteDenied,
        }),
        undefined,
    );
    const activeChanged = {
        [stateKey("snapshots")]: {
            schemaVersion: 1,
            state: {
                ...snapshotEntry("Alpha").state,
                activeSnapshotId: null,
            },
        },
    };
    assert.equal(
        validateWidgetStateForSession({
            previous,
            next: activeChanged,
            userState: USER_STATE,
            access: deleteDenied,
        }),
        undefined,
    );
});
