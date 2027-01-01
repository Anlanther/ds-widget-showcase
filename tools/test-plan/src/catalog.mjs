import fs from "node:fs";
import path from "node:path";
import { readProjectRegistry } from "../../projects/project-registry.mjs";
import { loadWorkspaceInventory } from "../../projects/widget-inventory.mjs";

function readJson(filePath) {
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function loadCatalog(registry, inventory) {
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
        const target = readJson(projectConfigPath)?.targets?.e2e;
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

function loadSharedPackages(registry) {
    const sharedPackages = [];
    for (const record of registry.values()) {
        for (const sharedPackage of record.sharedPackages ?? []) {
            sharedPackages.push({
                ...sharedPackage,
                ownerProjectId: record.projectId,
            });
        }
    }
    return sharedPackages;
}

function buildPlanContext(registry, inventory, catalog) {
    const suiteBySpec = new Map();
    for (const suite of catalog.suites.values()) {
        for (const spec of suite.specs) {
            suiteBySpec.set(spec, suite);
        }
    }
    const widgetTypeToProject = new Map(
        inventory.widgets.map((widget) => [
            widget.metadata.type,
            widget.projectId,
        ]),
    );
    const widgetDirectoryToProject = new Map(
        inventory.projects
            .filter((project) => project.isWidgetRemote)
            .map((project) => [project.directory, project.projectId]),
    );
    const projectsByDirectory = new Map(
        inventory.projects.map((project) => [
            project.directory,
            project.projectId,
        ]),
    );
    return {
        suites: catalog.suites,
        widgetE2eTargets: catalog.widgetE2eTargets,
        suiteBySpec,
        widgetTypeToProject,
        widgetDirectoryToProject,
        projectsByDirectory,
        sharedPackages: loadSharedPackages(registry),
    };
}

export function loadPlanReadModel(workspaceRoot) {
    const { registry, errors } = readProjectRegistry(workspaceRoot);
    if (errors.length > 0) {
        throw new Error(
            `Project registry is invalid:\n- ${errors.join("\n- ")}`,
        );
    }
    const inventory = loadWorkspaceInventory(workspaceRoot);
    if (inventory.errors.length > 0) {
        throw new Error(
            `Widget inventory is invalid:\n- ${inventory.errors.join("\n- ")}`,
        );
    }
    return buildPlanContext(
        registry,
        inventory,
        loadCatalog(registry, inventory),
    );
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
