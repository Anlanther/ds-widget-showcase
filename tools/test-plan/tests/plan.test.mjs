import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { DEFAULT_WORKSPACE_ROOT, resolveE2ePlan } from "../plan-e2e.mjs";
import { toPlanSuite } from "../src/catalog.mjs";
import { filterPlan } from "../src/resolver.mjs";
import { baseReadModel, createSuite, planFor, suiteIds } from "./fixtures.mjs";

const SCRIPT_PATH = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    "../plan-e2e.mjs",
);

function runCli(args) {
    return spawnSync(process.execPath, [SCRIPT_PATH, ...args], {
        cwd: DEFAULT_WORKSPACE_ROOT,
        encoding: "utf8",
    });
}

function realPlan(changedPaths, full = false) {
    return resolveE2ePlan({
        workspaceRoot: DEFAULT_WORKSPACE_ROOT,
        changedPaths,
        full,
    });
}

function suiteIdsOf(plan) {
    return plan.suites.map((suite) => suite.suiteId);
}

test("full runs select every suite and widget target with full-run reasons", () => {
    const plan = planFor(baseReadModel(), [], true);
    assert.equal(plan.full, true);
    assert.deepEqual(plan.changedPaths, []);
    assert.deepEqual(suiteIds(plan), [
        "deployment",
        "release",
        "shell",
        "storybook",
        "visual",
        "widget-lifecycle",
        "widgets-core-grid",
    ]);
    assert.deepEqual(
        plan.widgetE2e.map((target) => target.projectName),
        ["widgets-core-grid"],
    );
    assert.equal(plan.reasons[0], "full run requested -> deployment");
    assert.ok(
        plan.reasons.includes("full run requested -> widgets-core-grid:e2e"),
    );
});

test("an empty change set reports no changed paths", () => {
    const plan = planFor(baseReadModel(), []);
    assert.equal(plan.full, false);
    assert.deepEqual(plan.suites, []);
    assert.deepEqual(plan.widgetE2e, []);
    assert.deepEqual(plan.reasons, ["no changed paths"]);
});

test("app configuration and widget paths take precedence over later rules", () => {
    const plan = planFor(baseReadModel(), [
        "configuration/apps/empty/app.json",
        "libs/widget-kit/grid/src/index.ts",
    ]);
    assert.deepEqual(suiteIds(plan), [
        "deployment",
        "release",
        "shell",
        "storybook",
        "visual",
        "widget-lifecycle",
        "widgets-core-grid",
    ]);
    assert.ok(
        plan.reasons.includes(
            "configuration/apps/empty/app.json changes app configuration -> shell",
        ),
    );
    assert.ok(
        plan.reasons.includes(
            "libs/widget-kit/grid/src/index.ts changes shared package widget-kit-grid (tests/widgets/core-grid.spec.ts) -> widgets-core-grid",
        ),
    );
});

test("toPlanSuite sorts owners and derives state file and default command", () => {
    const planSuite = toPlanSuite(
        createSuite("shell", {
            owners: ["showcase", "core", "showcase-examples"],
            specs: ["tests/shell.spec.ts", "tests/shell-extra.spec.ts"],
        }),
    );
    assert.deepEqual(planSuite, {
        suiteId: "shell",
        specs: ["tests/shell.spec.ts", "tests/shell-extra.spec.ts"],
        config: "default",
        tier: "impacted",
        integration: false,
        owners: ["core", "showcase", "showcase-examples"],
        stateFile: "tmp/playwright-shell/state.json",
        command:
            'node tests/utils/reset-state.mjs tmp/playwright-shell/state.json && PLAYWRIGHT_STATE_FILE=tmp/playwright-shell/state.json npx playwright test "tests/shell.spec.ts" "tests/shell-extra.spec.ts"',
    });
});

test("toPlanSuite emits config-specific commands for release, deployment and storybook", () => {
    const specs = ["tests/release/release.spec.ts"];
    assert.equal(
        toPlanSuite(createSuite("release", { config: "release", specs }))
            .command,
        'node tests/release/prepare-registry.mjs && npx playwright test --config playwright.release.config.ts "tests/release/release.spec.ts"',
    );
    assert.equal(
        toPlanSuite(createSuite("pages", { config: "deployment", specs }))
            .command,
        'node tests/utils/reset-state.mjs tmp/playwright-pages/state.json && npx playwright test --config playwright.deploy-showcase.config.ts "tests/release/release.spec.ts"',
    );
    assert.equal(
        toPlanSuite(createSuite("storybook", { config: "storybook", specs }))
            .command,
        'npx playwright test --config playwright.deploy-storybook.config.ts "tests/release/release.spec.ts"',
    );
    assert.equal(
        toPlanSuite(createSuite("shell", { integration: true })).integration,
        true,
    );
});

test("filterPlan returns the plan unchanged without a filter or with all", () => {
    const plan = {
        full: false,
        changedPaths: ["apps/showcase/src/main.ts"],
        suites: [{ suiteId: "shell" }, { suiteId: "visual" }],
        widgetE2e: [
            { projectName: "widgets-core-grid" },
            { projectName: "widgets-core-chart" },
        ],
        reasons: [
            "apps/showcase/src/main.ts changes the host or shared runtime -> shell",
        ],
    };
    assert.equal(filterPlan(plan, null), plan);
    assert.equal(filterPlan(plan, []), plan);
    assert.equal(filterPlan(plan, ["all"]), plan);
});

test("filterPlan keeps matching suites and widget targets and records the filter reason", () => {
    const plan = {
        full: false,
        changedPaths: ["apps/showcase/src/main.ts"],
        suites: [{ suiteId: "shell" }, { suiteId: "visual" }],
        widgetE2e: [
            { projectName: "widgets-core-grid" },
            { projectName: "widgets-core-chart" },
        ],
        reasons: [
            "apps/showcase/src/main.ts changes the host or shared runtime -> shell",
        ],
    };
    const filtered = filterPlan(plan, ["visual", "widgets-core-grid"]);
    assert.deepEqual(filtered.suites, [{ suiteId: "visual" }]);
    assert.deepEqual(filtered.widgetE2e, [
        { projectName: "widgets-core-grid" },
    ]);
    assert.deepEqual(filtered.changedPaths, ["apps/showcase/src/main.ts"]);
    assert.deepEqual(filtered.reasons, [
        "apps/showcase/src/main.ts changes the host or shared runtime -> shell",
        "explicit suite filter: visual, widgets-core-grid",
    ]);
});

test("docs-only and verification tooling changes select no suites", () => {
    const docs = realPlan([
        "docs/testing.md",
        "README.md",
        "configuration/docs/app-categories.md",
    ]);
    assert.deepEqual(docs.suites, []);
    assert.deepEqual(docs.widgetE2e, []);
    for (const changed of [
        "tools/docs-check/check-docs.mjs",
        "tools/test-plan/plan-e2e.mjs",
        "tools/projects/project-registry.mjs",
    ]) {
        const plan = realPlan([changed]);
        assert.deepEqual(plan.suites, [], changed);
        assert.deepEqual(plan.widgetE2e, [], changed);
        assert.ok(plan.reasons.includes(`${changed} -> tooling only`), changed);
    }
});

test("deployment tooling, release config and shared packages select their suites", () => {
    const deploy = realPlan(["tools/deploy/serve-static.mjs"]);
    assert.deepEqual(suiteIdsOf(deploy), [
        "deployment",
        "release",
        "storybook",
    ]);
    assert.deepEqual(deploy.widgetE2e, []);

    const release = realPlan([
        "configuration/environments/development/pointers.json",
    ]);
    assert.deepEqual(suiteIdsOf(release), ["release"]);

    assert.ok(
        suiteIdsOf(realPlan(["libs/widget-kit/grid/src/index.ts"])).includes(
            "widgets-core-grid",
        ),
    );
    assert.ok(
        suiteIdsOf(realPlan(["libs/core-demo-service/src/index.ts"])).includes(
            "interop",
        ),
    );
});

test("widget, host, app configuration and shared infrastructure select expected suites", () => {
    const widget = realPlan([
        "apps/widgets/core/data-display/core-grid/src/app/widget.component.ts",
    ]);
    assert.ok(suiteIdsOf(widget).includes("widgets-core-grid"));
    assert.ok(
        widget.widgetE2e.some(
            (target) => target.projectName === "widgets-core-grid",
        ),
    );

    const host = realPlan(["apps/showcase/src/app/app.ts"]);
    assert.ok(suiteIdsOf(host).includes("shell"));
    assert.ok(suiteIdsOf(host).includes("visual"));
    assert.ok(!suiteIdsOf(host).includes("release"));
    assert.ok(host.widgetE2e.length > 0);

    const all = realPlan([], true);
    for (const changedPaths of [
        ["configuration/apps/core-dashboard/app.json"],
        ["tests/pages/workspace-page.ts"],
        ["some/unclassified/file.ts"],
        ["configuration/projects/showcase-examples.json"],
    ]) {
        const plan = realPlan(changedPaths);
        assert.deepEqual(suiteIdsOf(plan), suiteIdsOf(all), changedPaths[0]);
    }
});

test("known specs, lifecycle records, libraries and full runs keep their reasons", () => {
    const spec = realPlan(["tests/widgets/core-grid.spec.ts"]);
    assert.deepEqual(suiteIdsOf(spec), ["widgets-core-grid"]);
    assert.ok(
        spec.reasons.includes(
            "tests/widgets/core-grid.spec.ts changed directly -> widgets-core-grid",
        ),
    );

    const lifecycle = realPlan(["configuration/widgets/core-grid.json"]);
    assert.ok(suiteIdsOf(lifecycle).includes("widget-lifecycle"));
    assert.ok(suiteIdsOf(lifecycle).includes("widgets-core-grid"));
    assert.ok(
        lifecycle.reasons.includes(
            "configuration/widgets/core-grid.json changes lifecycle record (showcase-examples) -> shell",
        ),
    );

    const library = realPlan(["libs/core-demo-service/src/index.ts"]);
    assert.ok(suiteIdsOf(library).includes("interop"));
    assert.ok(
        library.reasons.some((reason) =>
            reason.includes("libs/core-demo-service"),
        ),
    );

    const unclassifiedTest = realPlan(["tests/custom/extra.spec.ts"]);
    assert.ok(
        unclassifiedTest.reasons.includes(
            "tests/custom/extra.spec.ts is an unclassified test path -> shell",
        ),
    );

    const full = realPlan(["docs/testing.md"], true);
    assert.ok(
        full.reasons.some((reason) =>
            reason.startsWith("full run requested -> "),
        ),
    );
    assert.ok(full.reasons.includes("docs/testing.md -> documentation only"));
});

test("cli parses comma-separated changed paths and supports suite filtering", () => {
    const commaPlan = runCli([
        "--changed",
        "docs/testing.md,apps/widgets/core/data-display/core-grid/src/app/widget.component.ts",
        "--json",
    ]);
    assert.equal(commaPlan.status, 0, commaPlan.stderr);
    const plan = JSON.parse(commaPlan.stdout);
    assert.deepEqual(plan.changedPaths, [
        "docs/testing.md",
        "apps/widgets/core/data-display/core-grid/src/app/widget.component.ts",
    ]);
    assert.ok(
        plan.suites.some((suite) => suite.suiteId === "widgets-core-grid"),
    );
    assert.ok(
        plan.widgetE2e.some(
            (target) => target.projectName === "widgets-core-grid",
        ),
    );

    const filtered = runCli([
        "--changed",
        "apps/widgets/core/data-display/core-grid/src/app/widget.component.ts",
        "--suite",
        "widgets-core-grid",
        "--json",
    ]);
    assert.equal(filtered.status, 0, filtered.stderr);
    const filteredPlan = JSON.parse(filtered.stdout);
    assert.deepEqual(
        filteredPlan.suites.map((suite) => suite.suiteId),
        ["widgets-core-grid"],
    );
    assert.deepEqual(
        filteredPlan.widgetE2e.map((target) => target.projectName),
        ["widgets-core-grid"],
    );
    assert.ok(
        filteredPlan.reasons.includes(
            "explicit suite filter: widgets-core-grid",
        ),
    );
});

test("cli rejects unknown arguments and prints the text summary", () => {
    const unknown = runCli(["--bogus"]);
    assert.notEqual(unknown.status, 0);
    assert.match(unknown.stderr, /Unknown argument "--bogus"\./);

    const summary = runCli(["--changed", "docs/testing.md"]);
    assert.equal(summary.status, 0, summary.stderr);
    assert.match(summary.stdout, /\[test-plan\] E2E plan/);
    assert.match(summary.stdout, /Changed paths: 1/);
    assert.match(summary.stdout, /Suites: \(none\)/);
    assert.match(summary.stdout, /Widget-local e2e: \(none\)/);
    assert.match(summary.stdout, /docs\/testing\.md -> documentation only/);
});
