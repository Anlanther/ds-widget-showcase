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
