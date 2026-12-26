import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { currentCommit, workspaceRoot } from "./git.mjs";
import { DateService } from "../date-service.mjs";
import { loadConfiguredAppSeeds } from "../projects/app-seeds.mjs";
import { loadProjectRegistry } from "../projects/project-registry.mjs";
import { loadWorkspaceInventory } from "../projects/widget-inventory.mjs";
import { isValidVersion } from "../releases/semver.mjs";
import {
    assertWidgetEnvironmentReady,
    deploymentRunMetadata,
    loadWidgetDeploymentLaunchGates,
    MOCK_ENVIRONMENT,
    MOCK_OUTPUT_ROOT,
} from "./widget-environments.mjs";
import {
    groupWidgetsByProject,
    isSelectorUnconstrained,
    resolveWidgetSelection,
} from "./widget-selection.mjs";

function compareText(first, second) {
    if (first < second) {
        return -1;
    }
    return first > second ? 1 : 0;
}

function uniqueSorted(values) {
    return [...new Set(values)].sort(compareText);
}

function workspaceWidgetTypes(workspaces) {
    const map = new Map();
    for (const workspace of Array.isArray(workspaces) ? workspaces : []) {
        if (
            !workspace ||
            typeof workspace.key !== "string" ||
            workspace.key.trim().length === 0
        ) {
            continue;
        }
        const widgetTypes = Array.isArray(workspace.widgetTypes)
            ? workspace.widgetTypes
                  .filter((widgetType) => typeof widgetType === "string")
                  .map((widgetType) => widgetType.trim())
                  .filter((widgetType) => widgetType.length > 0)
            : [];
        map.set(workspace.key.trim(), widgetTypes);
    }
    return map;
}

function compareAppWorkspaces(app, composition, folderId) {
    const errors = [];
    if (composition.workflowId !== folderId) {
        errors.push(
            `configuration/apps/${folderId}/composition.json: workflowId must be "${folderId}".`,
        );
    }
    if (composition.appId !== app.id) {
        errors.push(
            `configuration/apps/${folderId}/composition.json: appId must match app.json id "${app.id}".`,
        );
    }
    const appWorkspaces = workspaceWidgetTypes(app.workspaces);
    const compositionWorkspaces = workspaceWidgetTypes(composition.workspaces);
    for (const key of appWorkspaces.keys()) {
        if (!compositionWorkspaces.has(key)) {
            errors.push(
                `configuration/apps/${folderId}/composition.json: workspace "${key}" from app.json is missing.`,
            );
        }
    }
    for (const key of compositionWorkspaces.keys()) {
        if (!appWorkspaces.has(key)) {
            errors.push(
                `configuration/apps/${folderId}/composition.json: workspace "${key}" is not declared in app.json.`,
            );
        }
    }
    for (const [key, appWidgetTypes] of appWorkspaces.entries()) {
        const compositionWidgetTypes = compositionWorkspaces.get(key);
        if (!compositionWidgetTypes) {
            continue;
        }
        const appSet = uniqueSorted(appWidgetTypes);
        const compositionSet = uniqueSorted(compositionWidgetTypes);
        if (
            appSet.length !== compositionSet.length ||
            appSet.some((value, index) => value !== compositionSet[index])
        ) {
            errors.push(
                `configuration/apps/${folderId}/composition.json: workspace "${key}" widgetTypes (${compositionSet.join(", ") || "none"}) must match app.json (${appSet.join(", ") || "none"}).`,
            );
        }
    }
    return errors;
}

export function loadDeploymentApps(workspaceRootPath = workspaceRoot) {
    const { apps, errors } = loadConfiguredAppSeeds(workspaceRootPath);
    if (errors.length > 0) {
        throw new Error(
            `Configured app seeds are invalid:\n- ${errors.join("\n- ")}`,
        );
    }
    const appsRoot = path.join(workspaceRootPath, "configuration", "apps");
    const configurationErrors = [];
    const descriptors = [];
    for (const app of apps) {
        const folderId = app.slug;
        const compositionPath = path.join(
            appsRoot,
            folderId,
            "composition.json",
        );
        let widgetTypes = app.workspaces.flatMap(
            (workspace) => workspace.widgetTypes,
        );
        let hasComposition = false;
        if (fs.existsSync(compositionPath)) {
            let composition;
            try {
                composition = JSON.parse(
                    fs.readFileSync(compositionPath, "utf8"),
                );
            } catch (error) {
                configurationErrors.push(
                    `configuration/apps/${folderId}/composition.json is not valid JSON: ${error instanceof Error ? error.message : String(error)}`,
                );
                continue;
            }
            const consistencyErrors = compareAppWorkspaces(
                app,
                composition,
                folderId,
            );
            configurationErrors.push(...consistencyErrors);
            if (consistencyErrors.length === 0) {
                hasComposition = true;
                widgetTypes = (composition.workspaces ?? []).flatMap(
                    (workspace) => workspace.widgetTypes ?? [],
                );
            }
        }
        descriptors.push({
            folderId,
            id: app.id,
            slug: app.slug,
            name: app.name,
            widgetTypes: uniqueSorted(
                widgetTypes.filter(
                    (widgetType) =>
                        typeof widgetType === "string" &&
                        widgetType.length > 0,
                ),
            ),
            hasComposition,
        });
    }
    if (configurationErrors.length > 0) {
        throw new Error(
            `Configured app compositions are invalid:\n- ${configurationErrors.join("\n- ")}`,
        );
    }
    return descriptors;
}

export function loadDeploymentConfiguration(workspaceRootPath = workspaceRoot) {
    const inventory = loadWorkspaceInventory(workspaceRootPath);
    if (inventory.errors.length > 0) {
        throw new Error(
            `Widget inventory is invalid:\n- ${inventory.errors.join("\n- ")}`,
        );
    }
    const registry = loadProjectRegistry(workspaceRootPath);
    const apps = loadDeploymentApps(workspaceRootPath);
    return { inventory, registry, apps };
}

export function resolveDeploymentVersion({
    environment,
    version,
    env = process.env,
}) {
    const trimmed = typeof version === "string" ? version.trim() : "";
    if (trimmed.length > 0) {
        if (!isValidVersion(trimmed)) {
            throw new Error(
                `Version "${trimmed}" must be a semantic version such as 1.4.0.`,
            );
        }
        return trimmed;
    }
    if (environment !== MOCK_ENVIRONMENT) {
        throw new Error(
            `Provide --version <semver> for widget deployment environment "${environment}".`,
        );
    }
    const configuredRunNumber = env["GITHUB_RUN_NUMBER"];
    const runNumber =
        typeof configuredRunNumber === "string" &&
        /^[0-9A-Za-z-]+$/u.test(configuredRunNumber.trim())
            ? configuredRunNumber.trim()
            : "0";
    const candidate = `0.0.0-mock.${runNumber}`;
    if (!isValidVersion(candidate)) {
        throw new Error(
            `Generated mock version "${candidate}" is not a semantic version.`,
        );
    }
    return candidate;
}

export function buildWidgetDeploymentPlan({
    workspaceRoot: workspaceRootPath = workspaceRoot,
    environment = MOCK_ENVIRONMENT,
    selection = {},
    version = "",
    reason = "",
    env = process.env,
    buildCommit,
    generatedAt,
}) {
    const { inventory, registry, apps } =
        loadDeploymentConfiguration(workspaceRootPath);
    const launchGates = loadWidgetDeploymentLaunchGates(
        workspaceRootPath,
        registry,
    );
    const selectionResult = resolveWidgetSelection({
        widgets: inventory.widgets,
        apps,
        selection,
    });
    const projectIds = uniqueSorted(
        selectionResult.widgets.map((widget) => widget.projectId),
    );
    const profile = assertWidgetEnvironmentReady({
        environment,
        projects: projectIds,
        registry,
        launchGates,
        env,
        workspaceRoot: workspaceRootPath,
    });
    const resolvedVersion = resolveDeploymentVersion({
        environment,
        version,
        env,
    });
    const projects = groupWidgetsByProject({
        widgets: selectionResult.widgets,
        registry,
        version: resolvedVersion,
    });
    for (const project of projects) {
        project.destination = {
            environment: profile.environment,
            publisher: profile.publisher,
            origin: profile.origin,
            outputDirectory: `${MOCK_OUTPUT_ROOT}/${project.projectId}`,
            assetPathPrefix: `/widgets/${profile.environment}/`,
        };
        for (const widget of project.widgets) {
            const options = {
                projectId: project.projectId,
                widgetType: widget.widgetType,
                version: widget.version,
            };
            widget.plannedAssetBaseUrl = profile.plannedAssetBaseUrl(options);
            widget.plannedRemoteEntry = profile.plannedRemoteEntry(options);
        }
    }
    const plan = {
        schemaVersion: 1,
        environment,
        publisher: profile.publisher,
        implemented: profile.implemented,
        origin: profile.origin,
        version: resolvedVersion,
        reason: typeof reason === "string" ? reason.trim() : "",
        generatedAt: generatedAt ?? DateService.nowISO(),
        buildCommit: buildCommit ?? currentCommit(env),
        run: deploymentRunMetadata(env),
        selection: selectionResult.selection,
        selected: {
            domains: uniqueSorted(
                selectionResult.widgets.map((widget) => widget.domainId),
            ),
            projects: projectIds,
            apps: uniqueSorted(
                selectionResult.apps.map((app) => app.folderId),
            ),
            widgetGroups: uniqueSorted(
                selectionResult.widgets.map(
                    (widget) => widget.widgetGroupDirectory,
                ),
            ),
            widgets: uniqueSorted(
                selectionResult.widgets.map((widget) => widget.metadata.type),
            ),
            nxProjects: uniqueSorted(
                selectionResult.widgets.map((widget) => widget.projectName),
            ),
            versions: uniqueSorted(
                projects.map((project) => project.version),
            ),
        },
        projects,
    };
    return plan;
}

export function deploymentPlanOutputs(plan) {
    const matrix = {
        include: plan.projects.map((project) => ({
            projectId: project.projectId,
            domainId: project.domainId,
            releaseId: project.releaseId,
            nxProjects: project.widgets
                .map((widget) => widget.nxProjectName)
                .join(","),
        })),
    };
    return {
        selected: String(plan.projects.length > 0),
        project_count: String(plan.projects.length),
        widget_count: String(
            plan.projects.reduce(
                (total, project) => total + project.widgets.length,
                0,
            ),
        ),
        environment: plan.environment,
        version: plan.version,
        matrix: JSON.stringify(matrix),
    };
}

function formatList(values, fallback = "(none)") {
    return values && values.length > 0 ? values.join(", ") : fallback;
}

function escapeMarkdownCell(value) {
    return String(value).replace(/\|/gu, "\\|");
}

export function formatDeploymentPlanSummary(plan) {
    const appSelection =
        plan.selection.app && isSelectorUnconstrained(plan.selection.app)
            ? "all (unconstrained)"
            : formatList(plan.selected.apps);
    const lines = [
        "## Widget deployment plan",
        "",
        `- Environment: \`${plan.environment}\` (publisher: \`${plan.publisher ?? "unconfigured"}\`)`,
        `- Version: \`${plan.version}\``,
        `- Reason: ${plan.reason || "(none)"}`,
        `- Build commit: \`${plan.buildCommit}\``,
        `- Selected domains: ${formatList(plan.selected.domains)}`,
        `- Selected projects: ${formatList(plan.selected.projects)}`,
        `- Selected apps: ${appSelection}`,
        `- Selected widget groups: ${formatList(plan.selected.widgetGroups)}`,
        `- Selected widgets: ${formatList(plan.selected.widgets)}`,
        `- Selected Nx projects: ${formatList(plan.selected.nxProjects)}`,
        `- Selected versions: ${formatList(plan.selected.versions)}`,
        "",
        "### Projects",
        "",
        "| Project | Domain | Release | Required integration suites | Planned destination |",
        "| --- | --- | --- | --- | --- |",
    ];
    for (const project of plan.projects) {
        const destination = project.destination;
        lines.push(
            `| ${escapeMarkdownCell(project.projectId)} | ${escapeMarkdownCell(project.domainId)} | ${escapeMarkdownCell(project.releaseId)} | ${escapeMarkdownCell(formatList(project.requiredIntegrationSuites))} | ${escapeMarkdownCell(`${destination.origin}${destination.assetPathPrefix} -> ${destination.outputDirectory}/`)} |`,
        );
    }
    lines.push(
        "",
        "### Widgets",
        "",
        "| Project | Widget | Nx project | Version | Proposed release | Planned remote entry |",
        "| --- | --- | --- | --- | --- | --- |",
    );
    for (const project of plan.projects) {
        for (const widget of project.widgets) {
            lines.push(
                `| ${escapeMarkdownCell(project.projectId)} | ${escapeMarkdownCell(widget.widgetType)} | ${escapeMarkdownCell(widget.nxProjectName)} | ${escapeMarkdownCell(widget.version)} | ${escapeMarkdownCell(widget.proposedReleaseId)} | ${escapeMarkdownCell(widget.plannedRemoteEntry)} |`,
            );
        }
    }
    return `${lines.join("\n")}\n`;
}

function readOptionValue(argv, index, inlineValue, flag) {
    if (inlineValue !== undefined) {
        return { value: inlineValue, nextIndex: index };
    }
    const next = argv[index + 1];
    if (next === undefined) {
        throw new Error(`Missing value for ${flag}.`);
    }
    return { value: next, nextIndex: index + 1 };
}

export function parseArguments(argv, env = process.env) {
    const readEnv = (name, fallback = "") => {
        const value = env[name];
        return typeof value === "string" ? value : fallback;
    };
    const options = {
        environment: readEnv("WIDGET_DEPLOY_ENVIRONMENT", MOCK_ENVIRONMENT),
        selection: {
            domain: readEnv("WIDGET_DEPLOY_DOMAIN"),
            project: readEnv("WIDGET_DEPLOY_PROJECT"),
            app: readEnv("WIDGET_DEPLOY_APP"),
            widgetGroup: readEnv("WIDGET_DEPLOY_WIDGET_GROUP"),
            widget: readEnv("WIDGET_DEPLOY_WIDGET"),
        },
        version: readEnv("WIDGET_DEPLOY_VERSION"),
        reason: readEnv("WIDGET_DEPLOY_REASON"),
        plan: null,
        githubOutput: false,
        githubSummary: false,
        json: false,
    };
    const overriddenSelection = new Set();
    const setSelection = (key, value) => {
        if (!overriddenSelection.has(key)) {
            overriddenSelection.add(key);
            options.selection[key] = value;
        } else {
            options.selection[key] = `${options.selection[key]},${value}`;
        }
    };
    for (let index = 0; index < argv.length; index += 1) {
        const argument = argv[index];
        if (!argument.startsWith("--")) {
            throw new Error(`Unknown argument "${argument}".`);
        }
        const separator = argument.indexOf("=");
        const flag =
            separator >= 0 ? argument.slice(0, separator) : argument;
        const inlineValue =
            separator >= 0 ? argument.slice(separator + 1) : undefined;
        if (flag === "--environment") {
            const result = readOptionValue(argv, index, inlineValue, flag);
            options.environment = result.value;
            index = result.nextIndex;
        } else if (flag === "--domain" || flag === "--domains") {
            const result = readOptionValue(argv, index, inlineValue, flag);
            setSelection("domain", result.value);
            index = result.nextIndex;
        } else if (flag === "--project" || flag === "--projects") {
            const result = readOptionValue(argv, index, inlineValue, flag);
            setSelection("project", result.value);
            index = result.nextIndex;
        } else if (flag === "--app" || flag === "--apps") {
            const result = readOptionValue(argv, index, inlineValue, flag);
            setSelection("app", result.value);
            index = result.nextIndex;
        } else if (
            flag === "--widget-group" ||
            flag === "--widget-groups"
        ) {
            const result = readOptionValue(argv, index, inlineValue, flag);
            setSelection("widgetGroup", result.value);
            index = result.nextIndex;
        } else if (flag === "--widget" || flag === "--widgets") {
            const result = readOptionValue(argv, index, inlineValue, flag);
            setSelection("widget", result.value);
            index = result.nextIndex;
        } else if (flag === "--version") {
            const result = readOptionValue(argv, index, inlineValue, flag);
            options.version = result.value;
            index = result.nextIndex;
        } else if (flag === "--reason") {
            const result = readOptionValue(argv, index, inlineValue, flag);
            options.reason = result.value;
            index = result.nextIndex;
        } else if (flag === "--plan") {
            const result = readOptionValue(argv, index, inlineValue, flag);
            options.plan = result.value;
            index = result.nextIndex;
        } else if (flag === "--github-output") {
            options.githubOutput = true;
        } else if (flag === "--github-summary") {
            options.githubSummary = true;
        } else if (flag === "--json") {
            options.json = true;
        } else {
            throw new Error(`Unknown argument "${argument}".`);
        }
    }
    return options;
}

function appendGithubOutputs(plan, env) {
    const target = env["GITHUB_OUTPUT"];
    if (!target) {
        throw new Error("--github-output requires GITHUB_OUTPUT.");
    }
    const outputs = deploymentPlanOutputs(plan);
    const lines = Object.entries(outputs)
        .map(([key, value]) => `${key}=${value}`)
        .join("\n");
    fs.appendFileSync(target, `${lines}\n`, "utf8");
}

function appendGithubSummary(plan, env) {
    const target = env["GITHUB_STEP_SUMMARY"];
    if (!target) {
        throw new Error("--github-summary requires GITHUB_STEP_SUMMARY.");
    }
    fs.appendFileSync(target, formatDeploymentPlanSummary(plan), "utf8");
}

function runCli() {
    const options = parseArguments(process.argv.slice(2), process.env);
    const plan = buildWidgetDeploymentPlan({
        environment: options.environment,
        selection: options.selection,
        version: options.version,
        reason: options.reason,
        env: process.env,
    });
    if (options.plan) {
        const planPath = path.resolve(workspaceRoot, options.plan);
        fs.mkdirSync(path.dirname(planPath), { recursive: true });
        fs.writeFileSync(
            planPath,
            `${JSON.stringify(plan, null, 4)}\n`,
            "utf8",
        );
    }
    if (options.githubOutput) {
        appendGithubOutputs(plan, process.env);
    }
    if (options.githubSummary) {
        appendGithubSummary(plan, process.env);
    }
    if (options.json) {
        console.log(JSON.stringify(plan, null, 4));
        return;
    }
    console.log(
        `[deploy] Resolved ${plan.projects.length} widget project${plan.projects.length === 1 ? "" : "s"} for environment "${plan.environment}" at version ${plan.version}:`,
    );
    for (const project of plan.projects) {
        console.log(
            `  - ${project.projectId} (${project.releaseId}): ${project.widgets.map((widget) => widget.widgetType).join(", ")} -> ${project.destination.outputDirectory}/`,
        );
    }
    if (options.plan) {
        console.log(`[deploy] Wrote ${options.plan}.`);
    }
}

const isMain =
    typeof process.argv[1] === "string" &&
    path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMain) {
    try {
        runCli();
    } catch (error) {
        console.error(
            `[deploy] ${error instanceof Error ? error.message : String(error)}`,
        );
        process.exit(1);
    }
}
