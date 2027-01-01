import fs from "node:fs";
import path from "node:path";
import { DateService } from "../../date-service.mjs";
import { loadProjectRegistry } from "../../projects/project-registry.mjs";
import { loadWorkspaceInventory } from "../../projects/widget-inventory.mjs";
import { loadHostProfile } from "../../releases/records/host-profile.mjs";
import { resolveBuildRoot } from "../../releases/publishing/release-assets.mjs";
import {
    buildDeploymentManifest,
    buildWidgetManifestEntry,
} from "./deployment-manifest.mjs";
import { stageWidgetAssets } from "./deployment-staging.mjs";
import { currentCommit, workspaceRoot } from "../repository/git.mjs";
import {
    buildDescriptorWidget,
    buildProposedReleaseDescriptor,
    validateProposedDescriptor,
} from "./proposed-descriptor.mjs";
import {
    displayPath,
    verifyWidgetBuildOutputs,
} from "./widget-build-verification.mjs";
import {
    MOCK_ENVIRONMENT,
    MOCK_OUTPUT_ROOT,
    plannedWidgetAssetBaseUrl,
    plannedWidgetRemoteEntry,
    resolveMockOrigin,
} from "../environments/mock-widget-environment.mjs";
import { deploymentRunMetadata } from "../environments/run-metadata.mjs";

export function findProject(plan, projectId) {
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
    if (environment !== MOCK_ENVIRONMENT) {
        throw new Error(
            `Widget deployment environment "${environment}" is not supported. Only the "${MOCK_ENVIRONMENT}" environment is implemented.`,
        );
    }
    const profile = {
        environment: MOCK_ENVIRONMENT,
        publisher: "mock",
        origin: resolveMockOrigin(env),
    };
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
        const { digest, stagedDirectory } = stageWidgetAssets({
            planWidget,
            projectOutputDir,
            sourceDirectory,
        });
        const urlOptions = {
            origin: profile.origin,
            environment: MOCK_ENVIRONMENT,
            projectId: project.projectId,
            widgetType: planWidget.widgetType,
            version: planWidget.version,
        };
        const plannedAssetBaseUrl = plannedWidgetAssetBaseUrl(urlOptions);
        const plannedRemoteEntry = plannedWidgetRemoteEntry(urlOptions);
        widgetsManifest.push(
            buildWidgetManifestEntry({
                planWidget,
                inventoryWidget,
                project,
                digest,
                plannedAssetBaseUrl,
                plannedRemoteEntry,
                stagedDirectory: displayPath(
                    workspaceRootPath,
                    stagedDirectory,
                ),
            }),
        );
        descriptorWidgets.push(
            buildDescriptorWidget({
                planWidget,
                projectId: project.projectId,
                plannedRemoteEntry,
                digest,
                metadata: inventoryWidget.metadata,
            }),
        );
    }

    const effectiveCommit =
        buildCommit ?? plan.buildCommit ?? currentCommit(env);
    const descriptor = buildProposedReleaseDescriptor({
        projectId: project.projectId,
        releaseId: project.releaseId,
        buildCommit: effectiveCommit,
        widgets: descriptorWidgets,
    });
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

    const manifest = buildDeploymentManifest({
        plan,
        project,
        environment,
        profile,
        buildCommit: effectiveCommit,
        generatedAt: generatedAt ?? DateService.nowISO(),
        run: deploymentRunMetadata(env),
        outputDirectory: displayPath(workspaceRootPath, projectOutputDir),
        proposedReleaseDescriptor: displayPath(
            workspaceRootPath,
            descriptorPath,
        ),
        widgets: widgetsManifest,
    });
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
            widgetsManifest.map((widget) => [widget.widgetType, widget.digest]),
        ),
    };
}
