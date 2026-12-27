import assert from "node:assert/strict";
import test from "node:test";
import {
    visibleCompositionDefinition,
    visibleCompositionDefinitions,
} from "./composition-visibility.mjs";

function sessionWithAccess(access) {
    return { access };
}

test("visible composition definitions keep unrestricted records unchanged", () => {
    const definition = {
        workflowId: "workflow",
        appId: "app",
        workspaces: [{ key: "main" }, { key: "locked" }],
    };
    const session = sessionWithAccess({
        apps: {},
        workspaces: { "app:app:locked": { level: "locked" } },
    });
    assert.equal(visibleCompositionDefinition(session, definition), definition);
    assert.equal(visibleCompositionDefinition({}, definition), definition);
});

test("visible composition definitions omit hidden apps and workspaces", () => {
    const visible = {
        workflowId: "visible",
        appId: "app-visible",
        workspaces: [
            { key: "main" },
            { key: "secret" },
            { key: "locked" },
        ],
    };
    const hidden = {
        workflowId: "hidden",
        appId: "app-hidden",
        workspaces: [{ key: "main" }],
    };
    const session = sessionWithAccess({
        apps: { "app-hidden": { level: "hidden" } },
        workspaces: {
            "app:app-visible:secret": { level: "hidden" },
            "app:app-visible:locked": { level: "locked" },
        },
    });
    assert.equal(visibleCompositionDefinition(session, hidden), undefined);
    const filtered = visibleCompositionDefinition(session, visible);
    assert.deepEqual(filtered, {
        workflowId: "visible",
        appId: "app-visible",
        workspaces: [{ key: "main" }, { key: "locked" }],
    });
    assert.notEqual(filtered, visible);
    assert.equal(visible.workspaces.length, 3);
    assert.deepEqual(
        visibleCompositionDefinitions(session, [visible, hidden]),
        [filtered],
    );
    assert.deepEqual(visibleCompositionDefinitions(session, []), []);
});
