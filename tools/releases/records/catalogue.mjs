import { isNonEmptyString } from "../../shared/validation/validation.mjs";
import { loadWidgetGroupingMap } from "../../projects/widgets/widget-grouping.mjs";
import { validateHostCompatibility } from "../validation/widget-contract-rules.mjs";

function toWidgetMetadata(entry) {
    return {
        type: entry.widgetType,
        name: entry.name,
        description: entry.description,
        category: entry.category,
        tags: [...(entry.tags ?? [])],
        icon: entry.icon,
        iconTone: entry.iconTone,
        defaultCols: entry.defaultCols,
        defaultRows: entry.defaultRows,
        publishes: [...(entry.publishes ?? [])],
        subscribes: [...(entry.subscribes ?? [])],
        hostContractRange: entry.hostContractRange,
        requiredSingletons: { ...(entry.requiredSingletons ?? {}) },
        stateSchemaVersion: entry.stateSchemaVersion,
        frame: {
            hideHeader: entry.frame.hideHeader,
            transparentBackground: entry.frame.transparentBackground,
        },
    };
}

function disabledEntryFor(disabledEntries, environment, widgetType) {
    return (disabledEntries ?? []).find(
        (entry) =>
            entry["environment"] === environment &&
            entry["widgetType"] === widgetType,
    );
}

export function buildCatalogueSnapshot({
    environment,
    releaseDescriptors,
    pointers,
    disabledEntries = [],
    hostProfile,
    revision = 1,
    generatedAt,
    widgetGrouping,
}) {
    const errors = [];
    const entries = [];
    const grouping = widgetGrouping ?? loadWidgetGroupingMap();
    const seenWidgetTypes = new Map();
    const seenContainers = new Map();
    const descriptors = releaseDescriptors ?? [];
    for (const pointer of pointers ?? []) {
        const projectId = pointer["projectId"];
        const releaseId = pointer["releaseId"];
        const descriptor = descriptors.find(
            (candidate) =>
                candidate.projectId === projectId &&
                candidate.releaseId === releaseId,
        );
        if (!descriptor) {
            errors.push(
                `Project "${projectId}" points at missing release "${releaseId}" in environment "${environment}".`,
            );
            continue;
        }
        for (const widget of descriptor.widgets ?? []) {
            const widgetType = widget.widgetType;
            const container = widget.container;
            const label = `${projectId}/${widgetType}@${widget.version}`;
            if (seenWidgetTypes.has(widgetType)) {
                errors.push(
                    `Duplicate widget type "${widgetType}" in "${environment}" from projects "${seenWidgetTypes.get(widgetType)}" and "${projectId}".`,
                );
                continue;
            }
            if (seenContainers.has(container)) {
                errors.push(
                    `Duplicate container "${container}" in "${environment}" from projects "${seenContainers.get(container)}" and "${projectId}".`,
                );
                continue;
            }
            seenWidgetTypes.set(widgetType, projectId);
            seenContainers.set(container, projectId);
            const disabled = disabledEntryFor(
                disabledEntries,
                environment,
                widgetType,
            );
            const group = grouping.get(widgetType);
            const catalogueEntry = {
                widgetType,
                container,
                projectId,
                releaseId,
                version: widget.version,
                remoteEntry: widget.remoteEntry,
                digest: widget.digest,
                metadata: toWidgetMetadata(widget),
                disabled: Boolean(disabled),
                ...(group
                    ? {
                          domainId: group.domainId,
                          widgetGroupId: group.widgetGroupId,
                          widgetGroupName: group.widgetGroupName,
                      }
                    : {}),
            };
            if (disabled) {
                if (isNonEmptyString(disabled["reason"])) {
                    catalogueEntry.disabledReason = disabled["reason"];
                }
                if (isNonEmptyString(disabled["disabledAt"])) {
                    catalogueEntry.disabledAt = disabled["disabledAt"];
                }
                if (isNonEmptyString(disabled["disabledBy"])) {
                    catalogueEntry.disabledBy = disabled["disabledBy"];
                }
            }
            if (hostProfile) {
                for (const error of validateHostCompatibility(widget, hostProfile)) {
                    errors.push(`${label}: ${error}`);
                }
            }
            entries.push(catalogueEntry);
        }
    }
    entries.sort(
        (first, second) =>
            first.metadata.category.localeCompare(second.metadata.category) ||
            first.metadata.name.localeCompare(second.metadata.name) ||
            first.widgetType.localeCompare(second.widgetType),
    );
    return {
        snapshot: {
            environment,
            catalogueRevision: revision,
            generatedAt: generatedAt ?? null,
            entries,
        },
        errors,
    };
}
