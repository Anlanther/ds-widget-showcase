import assert from "node:assert/strict";
import test from "node:test";
import { deploymentRunMetadata } from "./deployment-run-metadata.mjs";

test("deployment run metadata captures GitHub Actions context", () => {
    const metadata = deploymentRunMetadata({
        GITHUB_REPOSITORY: "owner/repository",
        GITHUB_WORKFLOW: "Manual - Deploy Widgets",
        GITHUB_RUN_ID: "99",
        GITHUB_RUN_NUMBER: "7",
        GITHUB_RUN_ATTEMPT: "2",
        GITHUB_ACTOR: "octocat",
        GITHUB_REF: "refs/heads/main",
        GITHUB_SHA: "abcdef1234567",
        GITHUB_SERVER_URL: "https://github.com",
    });
    assert.equal(metadata.repository, "owner/repository");
    assert.equal(metadata.runId, "99");
    assert.equal(metadata.runNumber, "7");
    assert.equal(
        metadata.runUrl,
        "https://github.com/owner/repository/actions/runs/99",
    );
    assert.equal(deploymentRunMetadata({}).runUrl, null);
});

test("deployment run metadata defaults missing GitHub Actions values to null", () => {
    assert.deepEqual(deploymentRunMetadata({}), {
        repository: null,
        workflow: null,
        runId: null,
        runNumber: null,
        runAttempt: null,
        actor: null,
        ref: null,
        sha: null,
        runUrl: null,
    });
});
