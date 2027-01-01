import { DateService } from "../../date-service.mjs";
import { uniqueSorted } from "../../shared/text/text.mjs";
import {
    MOCK_ENVIRONMENT,
    MOCK_OUTPUT_ROOT,
    plannedWidgetAssetBaseUrl,
    plannedWidgetRemoteEntry,
    resolveMockOrigin,
} from "../environments/mock-widget-environment.mjs";
import { deploymentRunMetadata } from "../environments/run-metadata.mjs";
import { currentCommit, workspaceRoot } from "../repository/git.mjs";
import {
    groupWidgetsByProject,
    resolveWidgetSelection,
} from "../selection/widget-selection.mjs";
import { loadDeploymentConfiguration } from "./deployment-config.mjs";
import { resolveDeploymentVersion } from "./deployment-version.mjs";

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
    if (environment !== MOCK_ENVIRONMENT) {
        throw new Error(
            `Widget deployment environment "${environment}" is not supported. Only the "${MOCK_ENVIRONMENT}" environment is implemented.`,
        );
    }
    const { inventory, registry, apps } =
        loadDeploymentConfiguration(workspaceRootPath);
    const selectionResult = resolveWidgetSelection({
        widgets: inventory.widgets,
        apps,
        selection,
    });
    const projectIds = uniqueSorted(
        selectionResult.widgets.map((widget) => widget.projectId),
    );
    const resolvedVersion = resolveDeploymentVersion({ version, env });
    const projects = groupWidgetsByProject({
        widgets: selectionResult.widgets,
        registry,
        version: resolvedVersion,
    });
    const origin = resolveMockOrigin(env);
    for (const project of projects) {
        project.destination = {
            environment: MOCK_ENVIRONMENT,
            publisher: "mock",
            origin,
            outputDirectory: `${MOCK_OUTPUT_ROOT}/${project.projectId}`,
            assetPathPrefix: `/widgets/${MOCK_ENVIRONMENT}/`,
        };
        for (const widget of project.widgets) {
            const options = {
                origin,
                environment: MOCK_ENVIRONMENT,
                projectId: project.projectId,
                widgetType: widget.widgetType,
                version: widget.version,
            };
            widget.plannedAssetBaseUrl = plannedWidgetAssetBaseUrl(options);
            widget.plannedRemoteEntry = plannedWidgetRemoteEntry(options);
        }
    }
    return {
        schemaVersion: 1,
        environment: MOCK_ENVIRONMENT,
        publisher: "mock",
        implemented: true,
        origin,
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
}
