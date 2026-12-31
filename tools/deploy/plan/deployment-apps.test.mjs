import assert from "node:assert/strict";
import test from "node:test";
import { loadDeploymentApps } from "./deployment-apps.mjs";

test("loads deployment app descriptors with their configured widget types", () => {
    const apps = loadDeploymentApps();
    const coreDashboard = apps.find((app) => app.folderId === "core-dashboard");
    assert.ok(coreDashboard);
    assert.equal(coreDashboard.id, "builtin:core-dashboard");
    assert.equal(coreDashboard.slug, "core-dashboard");
    assert.deepEqual(coreDashboard.widgetTypes, [
        "core-chart",
        "core-chat",
        "core-doc-viewer",
        "core-filter",
        "core-grid",
        "message-logger",
        "receive-message",
        "send-message",
        "showcase-console",
    ]);
});
