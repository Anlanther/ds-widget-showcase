import { escapeMarkdownCell } from "../../shared/text/text.mjs";

export function buildWidgetManifestEntry({
    planWidget,
    inventoryWidget,
    project,
    digest,
    plannedAssetBaseUrl,
    plannedRemoteEntry,
    stagedDirectory,
}) {
    return {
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
        stagedDirectory,
    };
}

export function buildDeploymentManifest({
    plan,
    project,
    environment,
    profile,
    buildCommit,
    generatedAt,
    run,
    outputDirectory,
    proposedReleaseDescriptor,
    widgets,
}) {
    return {
        schemaVersion: 1,
        environment,
        publisher: profile.publisher,
        projectId: project.projectId,
        domainId: project.domainId,
        releaseId: project.releaseId,
        version: project.version ?? plan.version,
        buildCommit,
        generatedAt,
        reason: plan.reason ?? "",
        requiredIntegrationSuites: [
            ...(project.requiredIntegrationSuites ?? []),
        ],
        run,
        destination: {
            environment,
            publisher: profile.publisher,
            origin: profile.origin,
            assetPathPrefix: `/widgets/${environment}/`,
            outputDirectory,
            proposedReleaseDescriptor,
        },
        widgets,
    };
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
