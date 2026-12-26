import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { currentCommit, workspaceRoot } from "./git.mjs";
import { DateService } from "../date-service.mjs";
import { loadProjectRegistry } from "../projects/project-registry.mjs";
import { loadWorkspaceInventory } from "../projects/widget-inventory.mjs";
import { toPosixPath } from "../projects/widget-inventory-scan.mjs";
import { loadHostProfile } from "../releases/host-profile.mjs";
import {
    builtWidgetDirectory,
    computeDirectoryDigest,
    resolveBuildRoot,
} from "../releases/registry-assets.mjs";
import { validateReleaseDescriptor } from "../releases/release-validation.mjs";
import {
    deploymentRunMetadata,
    MOCK_OUTPUT_ROOT,
    resolveWidgetEnvironment,
} from "./widget-environments.mjs";

function displayPath(workspaceRootPath, targetPath) {
    const relative = toPosixPath(path.relative(workspaceRootPath, targetPath));
    return relative.startsWith("..") ? targetPath : relative;
}

function findProject(plan, projectId) {
    const project = (plan?.projects ?? []).find(
        (candidate) => candidate.projectId === projectId,
    );
    if (!project) {
        throw new Error(
            `Project "${projectId}" is not part of the deployment plan. Available projects: ${(plan?.projects ?? []).map((candidate) => candidate.projectId).join(", ") || "(none)"}.`,
        );
    }
    return project;
}

export function verifyWidgetBuildOutputs({
    project,
    buildRootPath,
    workspaceRoot: workspaceRootPath = workspaceRoot,
}) {
    const errors = [];
    const verified = [];
    for (const widget of project.widgets ?? []) {
        const directory = builtWidgetDirectory(
            buildRootPath,
            widget.widgetType,
        );
        if (!fs.existsSync(directory) || !fs.statSync(directory).isDirectory()) {
            errors.push(
                `Built widget assets for "${widget.widgetType}" are missing at ${displayPath(workspaceRootPath, directory)}. Build the widget project with Nx before deploying.`,
            );
            continue;
        }
        verified.push({ widget, directory });
    }
    if (errors.length > 0) {
        throw new Error(
            `Widget build output verification failed:\n- ${errors.join("\n- ")}`,
        );
    }
    return verified;
}

function validateProposedDescriptor({
    descriptor,
    registry,
    inventory,
    hostProfile,
    workspaceRoot: workspaceRootPath,
}) {
    const approvedOrigin = hostProfile.approvedRemoteOrigins[0];
    const validationDescriptor = {
        ...descriptor,
        widgets: descriptor.widgets.map((widget) => ({
            ...widget,
            remoteEntry: `${approvedOrigin}/releases/widgets/${widget.projectId}/${widget.widgetType}/${widget.version}/remoteEntry.js`,
        })),
    };
    const errors = validateReleaseDescriptor(validationDescriptor, {
        fileName: `${descriptor.releaseId}.json`,
        registry,
        inventory,
        hostProfile,
        workspaceRoot: workspaceRootPath,
    }).filter((error) => !error.startsWith("testEvidence"));
    if (errors.length > 0) {
        throw new Error(
            `Proposed release descriptor for project "${descriptor.projectId}" is invalid:\n- ${errors.join("\n- ")}`,
        );
    }
}

export function deployProjectWidgets({
    plan,
    projectId,
    environment = plan?.environment,
    workspaceRoot: workspaceRootPath = workspaceRoot,
    env = process.env,
    buildRootPath,
    outputRootPath,
    generatedAt,
    buildCommit,
}) {
    if (!plan || typeof plan !== "object") {
        throw new Error("Provide a widget deployment plan object.");
    }
    if (!projectId) {
        throw new Error("Provide a projectId to deploy.");
    }
    if (environment !== plan.environment) {
        throw new Error(
            `Environment "${environment}" does not match the deployment plan environment "${plan.environment}".`,
        );
    }
    const profile = resolveWidgetEnvironment({
        environment,
        env,
        workspaceRoot: workspaceRootPath,
    });
    if (!profile.implemented || profile.publisher !== "mock") {
        throw new Error(
            profile.adapterError ??
                `Widget deployment environment "${environment}" is not configured.`,
        );
    }
    const project = findProject(plan, projectId);
    const effectiveBuildRoot =
        buildRootPath ?? resolveBuildRoot(workspaceRootPath);
    const verified = verifyWidgetBuildOutputs({
        project,
        buildRootPath: effectiveBuildRoot,
        workspaceRoot: workspaceRootPath,
    });
    const inventory = loadWorkspaceInventory(workspaceRootPath);
    if (inventory.errors.length > 0) {
        throw new Error(
            `Widget inventory is invalid:\n- ${inventory.errors.join("\n- ")}`,
        );
    }
    const registry = loadProjectRegistry(workspaceRootPath);
    const hostProfile = loadHostProfile(workspaceRootPath);
    const inventoryByType = new Map(
        inventory.widgets.map((widget) => [widget.metadata.type, widget]),
    );
    const effectiveOutputRoot =
        outputRootPath ?? path.resolve(workspaceRootPath, MOCK_OUTPUT_ROOT);
    const projectOutputDir = path.join(effectiveOutputRoot, project.projectId);
    fs.mkdirSync(projectOutputDir, { recursive: true });

    const widgetsManifest = [];
    const descriptorWidgets = [];
    for (const { widget: planWidget, directory: sourceDirectory } of verified) {
        const inventoryWidget = inventoryByType.get(planWidget.widgetType);
        if (!inventoryWidget) {
            throw new Error(
                `Widget type "${planWidget.widgetType}" is not in the workspace widget inventory.`,
            );
        }
        const digest = computeDirectoryDigest(sourceDirectory);
        const stagedDirectory = path.join(
            projectOutputDir,
            "widgets",
            planWidget.widgetType,
            planWidget.version,
        );
        fs.rmSync(stagedDirectory, { recursive: true, force: true });
        fs.mkdirSync(path.dirname(stagedDirectory), { recursive: true });
        fs.cpSync(sourceDirectory, stagedDirectory, { recursive: true });
        const stagedDigest = computeDirectoryDigest(stagedDirectory);
        if (stagedDigest !== digest) {
            throw new Error(
                `Staged mock assets for "${planWidget.widgetType}" have digest ${stagedDigest}, expected ${digest}.`,
            );
        }
        const urlOptions = {
            projectId: project.projectId,
            widgetType: planWidget.widgetType,
            version: planWidget.version,
        };
        const plannedAssetBaseUrl = profile.plannedAssetBaseUrl(urlOptions);
        const plannedRemoteEntry = profile.plannedRemoteEntry(urlOptions);
        widgetsManifest.push({
            widgetType: planWidget.widgetType,
            widgetName:
                inventoryWidget.widgetName ??
                planWidget.widgetName ??
                planWidget.widgetType,
            nxProjectName: planWidget.nxProjectName,
            container: planWidget.container,
            widgetGroup: planWidget.widgetGroup,
            domainId: planWidget.domainId,
            sourceDirectory: planWidget.sourceDirectory,
            buildOutputPath: planWidget.buildOutputPath,
            version: planWidget.version,
            releaseId: planWidget.proposedReleaseId ?? project.releaseId,
            digest,
            plannedAssetBaseUrl,
            plannedRemoteEntry,
            stagedDirectory: displayPath(
                workspaceRootPath,
                stagedDirectory,
            ),
        });
        const metadata = inventoryWidget.metadata;
        descriptorWidgets.push({
            widgetType: planWidget.widgetType,
            container: planWidget.container,
            projectId: project.projectId,
            version: planWidget.version,
            remoteEntry: plannedRemoteEntry,
            digest,
            name: metadata.name,
            description: metadata.description,
            category: metadata.category,
            tags: [...metadata.tags],
            icon: metadata.icon,
            iconTone: metadata.iconTone,
            defaultCols: metadata.defaultCols,
            defaultRows: metadata.defaultRows,
            publishes: [...metadata.publishes],
            subscribes: [...metadata.subscribes],
            hostContractRange: metadata.hostContractRange,
            requiredSingletons: { ...metadata.requiredSingletons },
            stateSchemaVersion: metadata.stateSchemaVersion,
        });
    }

    const effectiveCommit =
        buildCommit ?? plan.buildCommit ?? currentCommit(env);
    const descriptor = {
        schemaVersion: 1,
        projectId: project.projectId,
        releaseId: project.releaseId,
        buildCommit: effectiveCommit,
        testEvidence: [],
        widgets: descriptorWidgets,
    };
    validateProposedDescriptor({
        descriptor,
        registry,
        inventory,
        hostProfile,
        workspaceRoot: workspaceRootPath,
    });
    const descriptorPath = path.join(projectOutputDir, "proposed-release.json");
    fs.writeFileSync(
        descriptorPath,
        `${JSON.stringify(descriptor, null, 4)}\n`,
        "utf8",
    );

    const manifest = {
        schemaVersion: 1,
        environment,
        publisher: profile.publisher,
        projectId: project.projectId,
        domainId: project.domainId,
        releaseId: project.releaseId,
        version: project.version ?? plan.version,
        buildCommit: effectiveCommit,
        generatedAt: generatedAt ?? DateService.nowISO(),
        reason: plan.reason ?? "",
        requiredIntegrationSuites: [...(project.requiredIntegrationSuites ?? [])],
        run: deploymentRunMetadata(env),
        destination: {
            environment,
            publisher: profile.publisher,
            origin: profile.origin,
            assetPathPrefix: `/widgets/${environment}/`,
            outputDirectory: displayPath(workspaceRootPath, projectOutputDir),
            proposedReleaseDescriptor: displayPath(
                workspaceRootPath,
                descriptorPath,
            ),
        },
        widgets: widgetsManifest,
    };
    const manifestPath = path.join(
        projectOutputDir,
        "mock-deployment-manifest.json",
    );
    fs.writeFileSync(
        manifestPath,
        `${JSON.stringify(manifest, null, 4)}\n`,
        "utf8",
    );
    return {
        manifest,
        manifestPath,
        descriptorPath,
        descriptor,
        projectOutputDir,
        digests: Object.fromEntries(
            widgetsManifest.map((widget) => [
                widget.widgetType,
                widget.digest,
            ]),
        ),
    };
}

function escapeMarkdownCell(value) {
    return String(value).replace(/\|/gu, "\\|");
}

export function formatDeployedProjectSummary(result) {
    const { manifest } = result;
    const lines = [
        `### Widgets deployed to ${manifest.environment}: ${manifest.projectId}`,
        "",
        `- Environment: \`${manifest.environment}\` (publisher: \`${manifest.publisher}\`)`,
        `- Release: \`${manifest.releaseId}\``,
        `- Version: \`${manifest.version}\``,
        `- Build commit: \`${manifest.buildCommit}\``,
        `- Reason: ${manifest.reason || "(none)"}`,
        `- Mock origin: \`${manifest.destination.origin}\``,
        `- Local output: \`${manifest.destination.outputDirectory}/\``,
        `- Mock manifest: \`${manifest.destination.outputDirectory}/mock-deployment-manifest.json\``,
        `- Proposed release descriptor: \`${manifest.destination.proposedReleaseDescriptor}\``,
        `- Required integration suites: ${manifest.requiredIntegrationSuites.join(", ") || "(none)"}`,
        "",
        "| Widget | Nx project | Container | Version | Digest | Planned mock remote entry |",
        "| --- | --- | --- | --- | --- | --- |",
    ];
    for (const widget of manifest.widgets) {
        lines.push(
            `| ${escapeMarkdownCell(widget.widgetType)} | ${escapeMarkdownCell(widget.nxProjectName)} | ${escapeMarkdownCell(widget.container)} | ${escapeMarkdownCell(widget.version)} | ${escapeMarkdownCell(widget.digest)} | ${escapeMarkdownCell(widget.plannedRemoteEntry)} |`,
        );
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
    const options = {
        plan: "deployment-plan.json",
        project: env["DEPLOY_PROJECT_ID"] ?? null,
        environment: env["WIDGET_DEPLOY_ENVIRONMENT"] ?? null,
        verifyBuilds: false,
        githubSummary: false,
        json: false,
        buildRoot: null,
        outputRoot: null,
    };
    for (let index = 0; index < argv.length; index += 1) {
        const argument = argv[index];
        if (!argument.startsWith("--")) {
            throw new Error(`Unknown argument "${argument}".`);
        }
        const separator = argument.indexOf("=");
        const flag = separator >= 0 ? argument.slice(0, separator) : argument;
        const inlineValue =
            separator >= 0 ? argument.slice(separator + 1) : undefined;
        if (flag === "--plan") {
            const result = readOptionValue(argv, index, inlineValue, flag);
            options.plan = result.value;
            index = result.nextIndex;
        } else if (flag === "--project") {
            const result = readOptionValue(argv, index, inlineValue, flag);
            options.project = result.value;
            index = result.nextIndex;
        } else if (flag === "--environment") {
            const result = readOptionValue(argv, index, inlineValue, flag);
            options.environment = result.value;
            index = result.nextIndex;
        } else if (flag === "--build-root") {
            const result = readOptionValue(argv, index, inlineValue, flag);
            options.buildRoot = result.value;
            index = result.nextIndex;
        } else if (flag === "--output-root") {
            const result = readOptionValue(argv, index, inlineValue, flag);
            options.outputRoot = result.value;
            index = result.nextIndex;
        } else if (flag === "--verify-builds") {
            options.verifyBuilds = true;
        } else if (flag === "--github-summary") {
            options.githubSummary = true;
        } else if (flag === "--json") {
            options.json = true;
        } else {
            throw new Error(`Unknown argument "${argument}".`);
        }
    }
    if (!options.project) {
        throw new Error("Provide --project <projectId> or DEPLOY_PROJECT_ID.");
    }
    return options;
}

function runCli() {
    const options = parseArguments(process.argv.slice(2), process.env);
    const planPath = path.resolve(workspaceRoot, options.plan);
    const plan = JSON.parse(fs.readFileSync(planPath, "utf8"));
    const environment = options.environment ?? plan.environment;
    const buildRootPath = options.buildRoot
        ? path.resolve(workspaceRoot, options.buildRoot)
        : undefined;
    const outputRootPath = options.outputRoot
        ? path.resolve(workspaceRoot, options.outputRoot)
        : undefined;

    if (options.verifyBuilds) {
        const project = findProject(plan, options.project);
        const verified = verifyWidgetBuildOutputs({
            project,
            buildRootPath: buildRootPath ?? resolveBuildRoot(workspaceRoot),
            workspaceRoot,
        });
        console.log(
            `[deploy] Verified ${verified.length} widget build output${verified.length === 1 ? "" : "s"} for ${project.projectId}:`,
        );
        for (const item of verified) {
            console.log(
                `  - ${item.widget.widgetType}: ${displayPath(workspaceRoot, item.directory)}`,
            );
        }
        return;
    }

    const result = deployProjectWidgets({
        plan,
        projectId: options.project,
        environment,
        buildRootPath,
        outputRootPath,
        env: process.env,
    });
    if (options.githubSummary) {
        const target = process.env["GITHUB_STEP_SUMMARY"];
        if (!target) {
            throw new Error("--github-summary requires GITHUB_STEP_SUMMARY.");
        }
        fs.appendFileSync(
            target,
            formatDeployedProjectSummary(result),
            "utf8",
        );
    }
    if (options.json) {
        console.log(JSON.stringify(result.manifest, null, 4));
        return;
    }
    console.log(
        `[deploy] Mock deployed ${result.manifest.projectId} ${result.manifest.releaseId} to ${result.manifest.destination.outputDirectory}/`,
    );
    for (const widget of result.manifest.widgets) {
        console.log(
            `  - ${widget.widgetType}@${widget.version} ${widget.digest} -> ${widget.plannedRemoteEntry}`,
        );
    }
    console.log(`[deploy] Wrote ${displayPath(workspaceRoot, result.manifestPath)}.`);
    console.log(
        `[deploy] Wrote ${displayPath(workspaceRoot, result.descriptorPath)}.`,
    );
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
