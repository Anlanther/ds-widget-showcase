import assert from "node:assert/strict";
import test from "node:test";
import { loadDeploymentApps } from "./deployment-apps.mjs";

test("loads deployment app descriptors with composed widget types", () => {
    const apps = loadDeploymentApps();
    const researchWorkspace = apps.find(
        (app) => app.folderId === "research-workspace",
    );
    assert.ok(researchWorkspace);
    assert.equal(researchWorkspace.id, "builtin:research-workspace");
    assert.equal(researchWorkspace.slug, "research-workspace");
    assert.equal(researchWorkspace.hasComposition, true);
    assert.deepEqual(researchWorkspace.widgetTypes, [
        "credit-ratings",
        "portfolio-exposure",
        "security-search",
    ]);
});
