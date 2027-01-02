import assert from "node:assert/strict";
import test from "node:test";
import { loadDeploymentConfiguration } from "./deployment-config.mjs";

test("loads deployment app descriptors with their configured widget types", () => {
    const { apps } = loadDeploymentConfiguration();
    const coreDashboard = apps.find((app) => app.folderId === "core-dashboard");
    assert.ok(coreDashboard);
    assert.equal(coreDashboard.id, "core-dashboard");
    assert.equal(coreDashboard.slug, "core-dashboard");
    assert.deepEqual(coreDashboard.widgetTypes, [
        "ai-chat-demo",
        "chart-demo",
        "config-chart",
        "config-grid",
        "core-doc-viewer",
        "core-filter",
        "grid-demo",
        "message-logger",
        "receive-message",
        "send-message",
        "showcase-console",
    ]);
});
