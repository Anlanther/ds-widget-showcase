import assert from "node:assert/strict";
import test from "node:test";
import { toPlanSuite } from "./plan-catalog.mjs";

function createSuite(overrides = {}) {
    return {
        suiteId: "shell",
        specs: ["tests/shell.spec.ts", "tests/shell-extra.spec.ts"],
        config: "default",
        tier: "impacted",
        integration: false,
        owners: new Set(["showcase", "core", "issuer-research"]),
        ...overrides,
    };
}

test("toPlanSuite sorts owners and derives state file and default command", () => {
    const planSuite = toPlanSuite(createSuite());
    assert.deepEqual(planSuite, {
        suiteId: "shell",
        specs: ["tests/shell.spec.ts", "tests/shell-extra.spec.ts"],
        config: "default",
        tier: "impacted",
        integration: false,
        owners: ["core", "issuer-research", "showcase"],
        stateFile: "tmp/playwright-shell/state.json",
        command:
            'node tests/utils/reset-state.mjs tmp/playwright-shell/state.json && PLAYWRIGHT_STATE_FILE=tmp/playwright-shell/state.json npx playwright test "tests/shell.spec.ts" "tests/shell-extra.spec.ts"',
    });
});

test("toPlanSuite emits config-specific commands for release, deployment and storybook", () => {
    const specs = ["tests/release/release.spec.ts"];
    assert.equal(
        toPlanSuite(createSuite({ suiteId: "release", config: "release", specs }))
            .command,
        'node tests/release/prepare-registry.mjs && npx playwright test --config playwright.release.config.ts "tests/release/release.spec.ts"',
    );
    assert.equal(
        toPlanSuite(
            createSuite({ suiteId: "pages", config: "deployment", specs }),
        ).command,
        'node tests/utils/reset-state.mjs tmp/playwright-pages/state.json && npx playwright test --config playwright.deploy-showcase.config.ts "tests/release/release.spec.ts"',
    );
    assert.equal(
        toPlanSuite(
            createSuite({ suiteId: "storybook", config: "storybook", specs }),
        ).command,
        'npx playwright test --config playwright.deploy-storybook.config.ts "tests/release/release.spec.ts"',
    );
    assert.equal(
        toPlanSuite(createSuite({ integration: true })).integration,
        true,
    );
});
