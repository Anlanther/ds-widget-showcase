import assert from "node:assert/strict";
import test from "node:test";
import { loadReleaseConfiguration } from "./release-fixtures.mjs";

test("fixture releases and pointers validate against the registry and host profile", () => {
    const configuration = loadReleaseConfiguration();
    assert.deepEqual(configuration.errors, []);
    assert.equal(configuration.releases.length, 8);
    assert.deepEqual(Object.keys(configuration.pointersByEnvironment).sort(), [
        "development",
        "preview",
    ]);
});
