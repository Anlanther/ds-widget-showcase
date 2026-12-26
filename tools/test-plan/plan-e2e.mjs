import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { readProjectRegistry } from "../projects/project-registry.mjs";
import { loadWorkspaceInventory } from "../projects/widget-inventory.mjs";

export const DEFAULT_WORKSPACE_ROOT = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    "../..",
);

const HOST_AND_SHARED_PREFIXES = [
    "apps/showcase/",
    "libs/interop/",
    "libs/shared-state/",
    "libs/widget-frame/",
    "libs/design-system",
    "libs/date-service/",
    "tools/local-backend/",
    "tools/local-widget-host/",
    "tools/module-federation/",
    "tools/projects/",
    "tools/ports/",
    "tools/docs-check/",
    "tools/local-dev/",
];

const RELEASE_PREFIXES = [
    "configuration/releases/",
    "configuration/environments/",
    "configuration/host/",
    "tools/releases/",
    "configuration/launch-gates.json",
    "configuration/measurements/",
];

const GLOBAL_CONFIG_PREFIXES = [
    "configuration/ports/",
    "configuration/projects/",
    "configuration/domains/",
    "apps/showcase/public/module-federation.manifest.json",
];

const TEST_INFRA_PREFIXES = [
    "tests/fixtures/",
    "tests/models/",
    "tests/pages/",
    "tests/utils/",
];

const WORKFLOW_SPECS = [
    "tests/compositions/workflow-expansion.spec.ts",
    "tests/compositions/composition-authoring.spec.ts",
];

const PILOT_WIDGET_TYPES = new Set([
    "security-search",
    "credit-ratings",
    "portfolio-exposure",
]);

function toPosix(value) {
    return value.split(path.sep).join("/");
}

function startsWithAny(value, prefixes) {
    return prefixes.some((prefix) => value.startsWith(prefix));
}

function readJson(filePath) {
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function loadCatalog(workspaceRoot, registry, inventory) {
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

function toPlanSuite(suite) {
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

export function resolveE2ePlan({
    workspaceRoot = DEFAULT_WORKSPACE_ROOT,
    changedPaths = [],
    full = false,
} = {}) {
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
    const { suites, widgetE2eTargets } = loadCatalog(
        workspaceRoot,
        registry,
        inventory,
    );
    const suiteBySpec = new Map();
    for (const suite of suites.values()) {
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
    const sharedPackages = [];
    for (const record of registry.values()) {
        for (const sharedPackage of record.sharedPackages ?? []) {
            sharedPackages.push({
                ...sharedPackage,
                ownerProjectId: record.projectId,
            });
        }
    }
    const appCompositions = [];
    const appsRoot = path.join(workspaceRoot, "configuration", "apps");
    if (fs.existsSync(appsRoot)) {
        for (const entry of fs
            .readdirSync(appsRoot, { withFileTypes: true })
            .sort((first, second) => first.name.localeCompare(second.name))) {
            if (!entry.isDirectory()) {
                continue;
            }
            const definitionPath = path.join(
                appsRoot,
                entry.name,
                "composition.json",
            );
            if (!fs.existsSync(definitionPath)) {
                continue;
            }
            const definition = readJson(definitionPath);
            appCompositions.push({
                directory: `configuration/apps/${entry.name}`,
                ownerProjectId: definition.ownerProjectId,
                widgetTypes: [
                    ...new Set(
                        (definition.workspaces ?? []).flatMap((workspace) =>
                            (workspace.placements ?? []).map(
                                (placement) => placement.widgetType,
                            ),
                        ),
                    ),
                ],
            });
        }
    }

    const selectedSuites = new Set();
    const selectedWidgetE2e = new Set();
    const reasons = [];
    const addSuite = (suiteId, reason) => {
        if (!suites.has(suiteId)) {
            return;
        }
        if (!selectedSuites.has(suiteId)) {
            selectedSuites.add(suiteId);
        }
        reasons.push(`${reason} -> ${suiteId}`);
    };
    const addSuitesForProject = (projectId, reason, tiers = ["impacted"]) => {
        for (const suite of suites.values()) {
            if (suite.owners.has(projectId) && tiers.includes(suite.tier)) {
                addSuite(suite.suiteId, `${reason} (${projectId})`);
            }
        }
    };
    const addSuiteForSpec = (spec, reason) => {
        const suite = suiteBySpec.get(spec);
        if (suite) {
            addSuite(suite.suiteId, `${reason} (${spec})`);
        }
    };
    const addAllTiers = (tiers, reason) => {
        for (const suite of suites.values()) {
            if (tiers.includes(suite.tier)) {
                addSuite(suite.suiteId, reason);
            }
        }
    };
    const addAllWidgetE2e = (reason) => {
        for (const target of widgetE2eTargets) {
            selectedWidgetE2e.add(target.projectName);
            reasons.push(`${reason} -> ${target.projectName}:e2e`);
        }
    };
    const addFull = (reason) => {
        for (const suite of suites.values()) {
            addSuite(suite.suiteId, reason);
        }
        addAllWidgetE2e(reason);
    };

    if (full) {
        addFull("full run requested");
    } else if (changedPaths.length === 0) {
        reasons.push("no changed paths");
    }

    for (const rawPath of changedPaths) {
        const changed = toPosix(rawPath).replace(/^\.\//, "");
        if (
            changed.startsWith("docs/") ||
            (changed.endsWith(".md") && !changed.startsWith("configuration/"))
        ) {
            reasons.push(`${changed} -> documentation only`);
            continue;
        }
        if (
            startsWithAny(changed, TEST_INFRA_PREFIXES) ||
            changed.startsWith("playwright") ||
            changed.startsWith(".github/workflows/")
        ) {
            addFull(`${changed} changes shared test or CI infrastructure`);
            continue;
        }
        if (startsWithAny(changed, GLOBAL_CONFIG_PREFIXES)) {
            addFull(
                `${changed} changes global workspace identity or inventory`,
            );
            continue;
        }
        const changedSpecSuite = suiteBySpec.get(changed);
        if (changedSpecSuite) {
            addSuite(changedSpecSuite.suiteId, `${changed} changed directly`);
            continue;
        }
        if (startsWithAny(changed, HOST_AND_SHARED_PREFIXES)) {
            addAllTiers(
                ["impacted", "visual"],
                `${changed} changes the host or shared runtime`,
            );
            addAllWidgetE2e(`${changed} changes the host or shared runtime`);
            continue;
        }
        if (startsWithAny(changed, RELEASE_PREFIXES)) {
            addAllTiers(["release"], `${changed} changes the release surface`);
            continue;
        }
        const composition = appCompositions.find(
            (candidate) =>
                changed === candidate.directory ||
                changed.startsWith(`${candidate.directory}/`),
        );
        if (composition) {
            const reason = `${changed} changes composition ${composition.directory}`;
            if (composition.ownerProjectId) {
                addSuitesForProject(composition.ownerProjectId, reason);
            }
            for (const widgetType of composition.widgetTypes) {
                const projectId = widgetTypeToProject.get(widgetType);
                if (projectId) {
                    addSuitesForProject(projectId, reason);
                }
            }
            for (const spec of WORKFLOW_SPECS) {
                addSuiteForSpec(spec, reason);
            }
            if (
                composition.widgetTypes.some((widgetType) =>
                    PILOT_WIDGET_TYPES.has(widgetType),
                )
            ) {
                addSuiteForSpec(
                    "tests/compositions/research-workspace.spec.ts",
                    reason,
                );
            }
            continue;
        }
        if (
            changed.startsWith("configuration/widgets/") &&
            changed.endsWith(".json")
        ) {
            const widgetType = path.basename(changed, ".json");
            const projectId = widgetTypeToProject.get(widgetType);
            const reason = `${changed} changes lifecycle record`;
            if (projectId) {
                addSuitesForProject(projectId, reason);
            }
            addSuiteForSpec("tests/widgets/widget-lifecycle.spec.ts", reason);
            continue;
        }
        const widgetDirectory = [...widgetDirectoryToProject.keys()].find(
            (directory) =>
                changed === directory || changed.startsWith(`${directory}/`),
        );
        if (widgetDirectory) {
            const projectId = widgetDirectoryToProject.get(widgetDirectory);
            const reason = `${changed} changes widget ${widgetDirectory}`;
            addSuitesForProject(projectId, reason);
            for (const target of widgetE2eTargets) {
                if (target.directory === widgetDirectory) {
                    selectedWidgetE2e.add(target.projectName);
                    reasons.push(`${reason} -> ${target.projectName}:e2e`);
                }
            }
            continue;
        }
        if (changed.startsWith("libs/widget-kit/")) {
            const sharedPackage = sharedPackages.find(
                (candidate) =>
                    changed === candidate.path ||
                    changed.startsWith(`${candidate.path}/`),
            );
            if (sharedPackage) {
                const reason = `${changed} changes shared package ${sharedPackage.package}`;
                for (const spec of sharedPackage.consumerSuites ?? []) {
                    addSuiteForSpec(spec, reason);
                }
                if ((sharedPackage.consumerSuites ?? []).length === 0) {
                    addSuitesForProject(sharedPackage.ownerProjectId, reason);
                }
                continue;
            }
        }
        const libraryDirectory = [...projectsByDirectory.keys()].find(
            (directory) =>
                directory.startsWith("libs/") &&
                (changed === directory || changed.startsWith(`${directory}/`)),
        );
        if (libraryDirectory) {
            const projectId = projectsByDirectory.get(libraryDirectory);
            addSuitesForProject(
                projectId,
                `${changed} changes library ${libraryDirectory}`,
            );
            continue;
        }
        if (changed.startsWith("tests/")) {
            addFull(`${changed} is an unclassified test path`);
            continue;
        }
        if (changed.startsWith("configuration/apps/")) {
            addFull(`${changed} changes app configuration`);
            continue;
        }
        addFull(`${changed} is an unknown path`);
    }

    const selected = [...selectedSuites]
        .map((suiteId) => toPlanSuite(suites.get(suiteId)))
        .sort((first, second) => first.suiteId.localeCompare(second.suiteId));
    return {
        full,
        changedPaths,
        suites: selected,
        widgetE2e: widgetE2eTargets.filter((target) =>
            selectedWidgetE2e.has(target.projectName),
        ),
        reasons,
    };
}

function gitChangedPaths(workspaceRoot, base, head) {
    const range = head ? `${base}...${head}` : `${base}...HEAD`;
    const result = spawnSync("git", ["diff", "--name-only", range], {
        cwd: workspaceRoot,
        encoding: "utf8",
    });
    if (result.status !== 0) {
        return [];
    }
    return result.stdout
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean);
}

function parseArguments(argv) {
    const options = {
        base: "origin/main",
        head: null,
        changed: null,
        suite: null,
        full: false,
        json: false,
        run: false,
    };
    for (let index = 0; index < argv.length; index += 1) {
        const argument = argv[index];
        const next = argv[index + 1];
        if (argument === "--base") {
            options.base = next;
            index += 1;
        } else if (argument === "--head") {
            options.head = next;
            index += 1;
        } else if (argument === "--changed") {
            options.changed = next
                .split(",")
                .map((value) => value.trim())
                .filter(Boolean);
            index += 1;
        } else if (argument === "--suite") {
            options.suite = next
                .split(",")
                .map((value) => value.trim())
                .filter(Boolean);
            index += 1;
        } else if (argument === "--full") {
            options.full = true;
        } else if (argument === "--json") {
            options.json = true;
        } else if (argument === "--run") {
            options.run = true;
        } else {
            throw new Error(`Unknown argument "${argument}".`);
        }
    }
    return options;
}

function runCommand(workspaceRoot, command) {
    const result = spawnSync(command, {
        cwd: workspaceRoot,
        stdio: "inherit",
        shell: true,
        env: { ...process.env, NX_TUI: "false" },
    });
    if (result.status !== 0) {
        process.exit(result.status ?? 1);
    }
}

function filterPlan(plan, suiteIds) {
    if (!suiteIds || suiteIds.length === 0 || suiteIds.includes("all")) {
        return plan;
    }
    const wanted = new Set(suiteIds);
    return {
        ...plan,
        suites: plan.suites.filter((suite) => wanted.has(suite.suiteId)),
        widgetE2e: plan.widgetE2e.filter((target) =>
            wanted.has(target.projectName),
        ),
        reasons: [
            ...plan.reasons,
            `explicit suite filter: ${[...wanted].join(", ")}`,
        ],
    };
}

function main() {
    const options = parseArguments(process.argv.slice(2));
    const changedPaths =
        options.changed ??
        gitChangedPaths(DEFAULT_WORKSPACE_ROOT, options.base, options.head);
    const basePlan = resolveE2ePlan({
        changedPaths,
        full: options.full || Boolean(options.suite),
    });
    const plan = filterPlan(basePlan, options.suite);
    if (options.json) {
        console.log(JSON.stringify(plan, null, 2));
    } else {
        console.log("[test-plan] E2E plan");
        console.log(`Changed paths: ${plan.changedPaths.length}`);
        console.log(
            `Suites: ${plan.suites.map((suite) => suite.suiteId).join(", ") || "(none)"}`,
        );
        console.log(
            `Widget-local e2e: ${plan.widgetE2e.map((target) => target.projectName).join(", ") || "(none)"}`,
        );
        for (const reason of plan.reasons) {
            console.log(`  - ${reason}`);
        }
    }
    if (options.run) {
        for (const suite of plan.suites) {
            runCommand(DEFAULT_WORKSPACE_ROOT, suite.command);
        }
        for (const target of plan.widgetE2e) {
            runCommand(
                DEFAULT_WORKSPACE_ROOT,
                target.command ?? `npx nx run ${target.projectName}:e2e`,
            );
        }
    }
}

if (
    process.argv[1] &&
    path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
    main();
}
