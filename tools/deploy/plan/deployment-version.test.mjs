import assert from "node:assert/strict";
import test from "node:test";
import { resolveDeploymentVersion } from "./deployment-version.mjs";

test("defaults the mock version from GITHUB_RUN_NUMBER and rejects invalid explicit versions", () => {
    assert.equal(
        resolveDeploymentVersion({
            environment: "mock",
            version: "",
            env: { GITHUB_RUN_NUMBER: "42" },
        }),
        "0.0.0-mock.42",
    );
    assert.equal(
        resolveDeploymentVersion({ environment: "mock", version: "", env: {} }),
        "0.0.0-mock.0",
    );
    assert.equal(
        resolveDeploymentVersion({
            environment: "mock",
            version: "1.2.3-rc.1",
            env: {},
        }),
        "1.2.3-rc.1",
    );
    assert.throws(
        () =>
            resolveDeploymentVersion({
                environment: "mock",
                version: "not-a-version",
                env: {},
            }),
        /must be a semantic version/,
    );
});

test("requires explicit versions outside mock and sanitizes invalid run numbers", () => {
    assert.throws(
        () =>
            resolveDeploymentVersion({
                environment: "preview",
                version: "   ",
                env: {},
            }),
        /Provide --version <semver> for widget deployment environment "preview"\./,
    );
    assert.equal(
        resolveDeploymentVersion({
            environment: "mock",
            version: "",
            env: { GITHUB_RUN_NUMBER: "bad value" },
        }),
        "0.0.0-mock.0",
    );
    assert.equal(
        resolveDeploymentVersion({
            environment: "mock",
            version: "",
            env: { GITHUB_RUN_NUMBER: 42 },
        }),
        "0.0.0-mock.0",
    );
    assert.equal(
        resolveDeploymentVersion({
            environment: "mock",
            version: undefined,
            env: { GITHUB_RUN_NUMBER: " 7 " },
        }),
        "0.0.0-mock.7",
    );
});
