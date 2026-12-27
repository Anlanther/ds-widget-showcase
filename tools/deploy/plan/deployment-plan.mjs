import { DateService } from "../../date-service.mjs";
import { uniqueSorted } from "../../shared/text/text.mjs";
import { loadDeploymentConfiguration } from "./deployment-config.mjs";
import { resolveDeploymentVersion } from "./deployment-version.mjs";
import { currentCommit, workspaceRoot } from "../repository/git.mjs";
import {
    assertWidgetEnvironmentReady,
    deploymentRunMetadata,
    loadWidgetDeploymentLaunchGates,
    MOCK_ENVIRONMENT,
    MOCK_OUTPUT_ROOT,
} from "../widget-environments.mjs";
import {
    groupWidgetsByProject,
    resolveWidgetSelection,
} from "../widget-selection.mjs";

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
            apps: uniqueSorted(selectionResult.apps.map((app) => app.folderId)),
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
            versions: uniqueSorted(projects.map((project) => project.version)),
        },
        projects,
    };
    return plan;
}
