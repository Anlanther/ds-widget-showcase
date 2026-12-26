import fs from "node:fs";
import path from "node:path";

function readJson(filePath) {
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

export function loadCatalog(registry, inventory) {
    const suites = new Map();
    for (const record of registry.values()) {
        for (const suite of record.e2eSuites ?? []) {
            const existing = suites.get(suite.suiteId);
            if (existing) {
                existing.owners.add(record.projectId);
                continue;
            }
            suites.set(suite.suiteId, {
                suiteId: suite.suiteId,
                specs: [...suite.specs],
                config: suite.config,
                tier: suite.tier,
                integration: suite.integration === true,
                owners: new Set([record.projectId]),
            });
        }
    }
    const widgetE2eTargets = [];
    for (const project of inventory.projects) {
        if (!project.isWidgetRemote) {
            continue;
        }
        const projectConfigPath = path.join(
            project.absoluteDirectory,
            "project.json",
        );
        if (!fs.existsSync(projectConfigPath)) {
            continue;
        }
        const projectConfig = readJson(projectConfigPath);
        const target = projectConfig?.targets?.e2e;
        if (!target) {
            continue;
        }
        widgetE2eTargets.push({
            projectName: project.projectName,
            projectId: project.projectId,
            directory: project.directory,
            command:
                target.executable === "nx:run-commands"
                    ? target.options?.command
                    : `npx nx run ${project.projectName}:e2e`,
        });
    }
    return { suites, widgetE2eTargets };
}

function suiteCommand(suite) {
    const stateFile = `tmp/playwright-${suite.suiteId}/state.json`;
    const specs = suite.specs.map((spec) => `"${spec}"`).join(" ");
    if (suite.config === "release") {
        return `node tests/release/prepare-registry.mjs && npx playwright test --config playwright.release.config.ts ${specs}`;
    }
    if (suite.config === "deployment") {
        return `node tests/utils/reset-state.mjs tmp/playwright-pages/state.json && npx playwright test --config playwright.deploy-showcase.config.ts ${specs}`;
    }
    if (suite.config === "storybook") {
        return `npx playwright test --config playwright.deploy-storybook.config.ts ${specs}`;
    }
    return `node tests/utils/reset-state.mjs ${stateFile} && PLAYWRIGHT_STATE_FILE=${stateFile} npx playwright test ${specs}`;
}

export function toPlanSuite(suite) {
    return {
        suiteId: suite.suiteId,
        specs: suite.specs,
        config: suite.config,
        tier: suite.tier,
        integration: suite.integration,
        owners: [...suite.owners].sort(),
        stateFile: `tmp/playwright-${suite.suiteId}/state.json`,
        command: suiteCommand(suite),
    };
}
