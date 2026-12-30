import assert from "node:assert/strict";
import test from "node:test";
import { resolvePlan } from "../plan/plan-resolver.mjs";
import {
    baseReadModel,
    planFor,
    suiteIds,
} from "../plan/plan-test-helpers.mjs";

test("deployment tooling changes select deployment, storybook and release suites", () => {
    const changed = "tools/deploy/serve-static.mjs";
    const plan = planFor(baseReadModel(), [changed]);
    assert.deepEqual(suiteIds(plan), ["deployment", "release", "storybook"]);
    assert.deepEqual(plan.widgetE2e, []);
    const reason = `${changed} changes deployment tooling`;
    assert.deepEqual(plan.reasons, [
        `${reason} -> deployment`,
        `${reason} -> storybook`,
        `${reason} -> release`,
    ]);
});

test("release tooling changes select only the release suite", () => {
    const changed = "tools/releases/publish-release.mjs";
    const plan = planFor(baseReadModel(), [changed]);
    assert.deepEqual(suiteIds(plan), ["release"]);
    assert.deepEqual(plan.widgetE2e, []);
    assert.deepEqual(plan.reasons, [
        `${changed} changes release tooling -> release`,
    ]);
});

test("runtime tooling changes keep the conservative full set", () => {
    const model = baseReadModel();
    const all = resolvePlan(model, { full: true });
    for (const changed of [
        "tools/local-backend/server.mjs",
        "tools/local-widget-host/server.mjs",
        "tools/local-dev/stop-local.mjs",
        "tools/shared/validation/validation.mjs",
        "tools/date-service.mjs",
        "tools/local-backend/server.test.mjs",
    ]) {
        const plan = planFor(model, [changed]);
        assert.deepEqual(suiteIds(plan), suiteIds(all), changed);
        assert.deepEqual(plan.widgetE2e, all.widgetE2e, changed);
        assert.ok(
            plan.reasons.includes(
                `${changed} changes runtime tooling -> shell`,
            ),
            changed,
        );
    }
});

test("verification and CI tooling changes select no suites", () => {
    for (const changed of [
        "tools/docs-check/check-docs.mjs",
        "tools/docs-check/checks/index-check.test.mjs",
        "tools/ports/check-ports.mjs",
        "tools/projects/project-registry.mjs",
        "tools/test-plan/plan-e2e.mjs",
        "tools/test-plan/path-rules/tooling-rule.test.mjs",
        "tools/widget-plugin/src/index.ts",
        "tools/check-tool-module-size.mjs",
        "tools/check-tool-module-size.test.mjs",
        "tools/ci-workflows.test.mjs",
    ]) {
        const plan = planFor(baseReadModel(), [changed]);
        assert.deepEqual(plan.suites, [], changed);
        assert.deepEqual(plan.widgetE2e, [], changed);
        assert.deepEqual(plan.reasons, [`${changed} -> tooling only`], changed);
    }
});

test("tooling test files follow their module directory mapping", () => {
    const deployTest = planFor(baseReadModel(), [
        "tools/deploy/cli-entrypoints.test.mjs",
    ]);
    assert.deepEqual(suiteIds(deployTest), [
        "deployment",
        "release",
        "storybook",
    ]);

    const docsTest = planFor(baseReadModel(), [
        "tools/docs-check/check-docs.test.mjs",
    ]);
    assert.deepEqual(docsTest.suites, []);
});
