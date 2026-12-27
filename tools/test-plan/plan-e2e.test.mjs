import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { DEFAULT_WORKSPACE_ROOT, resolveE2ePlan } from "./plan-e2e.mjs";

const SCRIPT_PATH = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    "plan-e2e.mjs",
);

function runCli(args) {
    return spawnSync(process.execPath, [SCRIPT_PATH, ...args], {
        cwd: DEFAULT_WORKSPACE_ROOT,
        encoding: "utf8",
    });
}

function planFor(changedPaths, full = false) {
    return resolveE2ePlan({
        workspaceRoot: DEFAULT_WORKSPACE_ROOT,
        changedPaths,
        full,
    });
}

function suiteIds(plan) {
    return plan.suites.map((suite) => suite.suiteId);
}

test("docs-only changes select no suites", () => {
    const plan = planFor([
        "docs/testing.md",
        "README.md",
        "configuration/docs/app-categories.md",
    ]);
    assert.deepEqual(plan.suites, []);
    assert.deepEqual(plan.widgetE2e, []);
});

test("verification tooling changes select no suites", () => {
    for (const changed of [
        "tools/docs-check/check-docs.mjs",
        "tools/test-plan/plan-e2e.mjs",
        "tools/projects/project-registry.mjs",
    ]) {
        const plan = planFor([changed]);
        assert.deepEqual(plan.suites, [], changed);
        assert.deepEqual(plan.widgetE2e, [], changed);
        assert.ok(plan.reasons.includes(`${changed} -> tooling only`), changed);
    }
});

test("deployment tooling changes select deployment, storybook and release", () => {
    const plan = planFor(["tools/deploy/serve-static.mjs"]);
    assert.deepEqual(suiteIds(plan), ["deployment", "release", "storybook"]);
    assert.deepEqual(plan.widgetE2e, []);
});

test("a widget change selects the owning project suites and local e2e target", () => {
    const plan = planFor([
        "apps/widgets/core/data-display/core-grid/src/app/widget.component.ts",
    ]);
    assert.ok(suiteIds(plan).includes("widgets-core-grid"));
    assert.ok(
        plan.widgetE2e.some(
            (target) => target.projectName === "widgets-core-grid",
        ),
    );
});

test("a composition change selects the owner, referenced widget projects and workflow suites", () => {
    const plan = planFor([
        "configuration/apps/client-reporting/composition.json",
    ]);
    const ids = suiteIds(plan);
    assert.ok(ids.includes("compositions-authoring"));
    assert.ok(ids.includes("widgets-core-chart"));
    assert.ok(ids.includes("widgets-core-grid"));
    assert.ok(ids.includes("compositions-research-workspace"));
});

test("release configuration changes select the release suite", () => {
    const plan = planFor([
        "configuration/environments/development/pointers.json",
    ]);
    assert.deepEqual(suiteIds(plan), ["release"]);
});

test("shared package changes select consumer suites", () => {
    const gridPlan = planFor(["libs/widget-kit/grid/src/index.ts"]);
    assert.ok(suiteIds(gridPlan).includes("widgets-core-grid"));
    const instrumentPlan = planFor(["libs/widget-kit/instrument/src/index.ts"]);
    assert.ok(
        suiteIds(instrumentPlan).includes("compositions-research-workspace"),
    );
});

test("host changes select impacted and visual suites plus all widget e2e targets", () => {
    const plan = planFor(["apps/showcase/src/app/app.component.ts"]);
    const ids = suiteIds(plan);
    assert.ok(ids.includes("shell"));
    assert.ok(ids.includes("visual"));
    assert.ok(!ids.includes("release"));
    assert.ok(plan.widgetE2e.length > 0);
});

test("shared test infrastructure changes select the full set", () => {
    const plan = planFor(["tests/pages/workspace-page.ts"]);
    const all = planFor([], true);
    assert.deepEqual(suiteIds(plan), suiteIds(all));
    assert.ok(plan.suites.length > 0);
});

test("unknown paths fail closed to the full set", () => {
    const plan = planFor(["some/unclassified/file.ts"]);
    const all = planFor([], true);
    assert.deepEqual(suiteIds(plan), suiteIds(all));
    assert.deepEqual(plan.widgetE2e, all.widgetE2e);
});

test("a known spec path selects only its own suite", () => {
    const plan = planFor(["tests/compositions/research-workspace.spec.ts"]);
    assert.deepEqual(suiteIds(plan), ["compositions-research-workspace"]);
    assert.ok(
        plan.reasons.includes(
            "tests/compositions/research-workspace.spec.ts changed directly -> compositions-research-workspace",
        ),
    );
});

test("global configuration, lifecycle records, libraries and unclassified paths select their rule results", () => {
    const all = planFor([], true);
    const globalConfig = planFor([
        "configuration/projects/issuer-research.json",
    ]);
    assert.deepEqual(suiteIds(globalConfig), suiteIds(all));
    assert.ok(
        globalConfig.reasons.includes(
            "configuration/projects/issuer-research.json changes global workspace identity or inventory -> shell",
        ),
    );

    const lifecycle = planFor(["configuration/widgets/core-grid.json"]);
    assert.ok(suiteIds(lifecycle).includes("widget-lifecycle"));
    assert.ok(suiteIds(lifecycle).includes("widgets-core-grid"));
    assert.ok(
        lifecycle.reasons.includes(
            "configuration/widgets/core-grid.json changes lifecycle record (showcase-examples) -> shell",
        ),
    );

    const library = planFor(["libs/order-service/src/index.ts"]);
    assert.deepEqual(suiteIds(library), ["examples-trading-execution"]);
    assert.deepEqual(library.reasons, [
        "libs/order-service/src/index.ts changes library libs/order-service (order-execution) -> examples-trading-execution",
    ]);

    const unclassifiedTest = planFor(["tests/custom/extra.spec.ts"]);
    assert.deepEqual(suiteIds(unclassifiedTest), suiteIds(all));
    assert.ok(
        unclassifiedTest.reasons.includes(
            "tests/custom/extra.spec.ts is an unclassified test path -> shell",
        ),
    );

    const appConfig = planFor(["configuration/apps/unregistered/readme.json"]);
    assert.deepEqual(suiteIds(appConfig), suiteIds(all));
    assert.ok(
        appConfig.reasons.includes(
            "configuration/apps/unregistered/readme.json changes app configuration -> shell",
        ),
    );
});

test("full runs report the full-run reason and keep the full set", () => {
    const plan = planFor(["docs/testing.md"], true);
    const all = planFor([], true);
    assert.deepEqual(suiteIds(plan), suiteIds(all));
    assert.ok(
        plan.reasons.some((reason) =>
            reason.startsWith("full run requested -> "),
        ),
    );
    assert.ok(plan.reasons.includes("docs/testing.md -> documentation only"));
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
