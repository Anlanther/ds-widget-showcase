import { validateReleaseDescriptor } from "../../releases/release-validation.mjs";

export function buildDescriptorWidget({
    planWidget,
    projectId,
    plannedRemoteEntry,
    digest,
    metadata,
}) {
    return {
        widgetType: planWidget.widgetType,
        container: planWidget.container,
        projectId,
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
        frame: {
            hideHeader: metadata.frame.hideHeader,
            transparentBackground: metadata.frame.transparentBackground,
        },
    };
}

export function buildProposedReleaseDescriptor({
    projectId,
    releaseId,
    buildCommit,
    widgets,
}) {
    return {
        schemaVersion: 1,
        projectId,
        releaseId,
        buildCommit,
        testEvidence: [],
        widgets,
    };
}

export function validateProposedDescriptor({
    descriptor,
    registry,
    inventory,
    hostProfile,
    workspaceRoot,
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
        workspaceRoot,
    }).filter((error) => !error.startsWith("testEvidence"));
    if (errors.length > 0) {
        throw new Error(
            `Proposed release descriptor for project "${descriptor.projectId}" is invalid:\n- ${errors.join("\n- ")}`,
        );
    }
}
