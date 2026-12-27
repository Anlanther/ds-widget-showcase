import { publicUsage, widgetUsageRecord } from "./widget-usage-state.mjs";
import {
    compositionReferences,
    findCatalogueEntry,
    retirementBlockers,
    savedPlacements,
} from "./widget-references.mjs";

export function buildWidgetLifecycleReport({
    state,
    environment,
    generatedAt,
    inventory,
    lifecycleRegistry,
    projectRegistry,
    domainGroups,
}) {
    const widgets = inventory.widgets
        .map((widget) => {
            const metadata = widget.metadata;
            const lifecycleRecord = lifecycleRegistry.get(metadata.type);
            if (!lifecycleRecord) {
                return null;
            }
            const lifecycle = lifecycleRecord.lifecycle;
            const project = projectRegistry.get(widget.projectId);
            const catalogueEntry = findCatalogueEntry(
                state,
                environment,
                metadata.type,
            );
            const compositions = compositionReferences(state, metadata.type);
            const saved = savedPlacements(state, metadata.type);
            const usage = publicUsage(
                widgetUsageRecord(state, environment, metadata.type),
            );
            return {
                widgetType: metadata.type,
                name: metadata.name,
                description: metadata.description,
                category: metadata.category,
                tags: [...metadata.tags],
                capabilities: {
                    publishes: [...(metadata.publishes ?? [])],
                    subscribes: [...(metadata.subscribes ?? [])],
                    stateSchemaVersion: metadata.stateSchemaVersion ?? null,
                },
                projectId: widget.projectId,
                domainId: widget.domainId,
                widgetGroupId: widget.widgetGroupDirectory,
                directory: widget.directory,
                lifecycle: {
                    status: lifecycle.status,
                    since: lifecycle.since ?? null,
                    reviewBy: lifecycle.reviewBy ?? null,
                    disposition: lifecycle.disposition ?? null,
                    notes: lifecycle.notes ?? null,
                },
                ownership: {
                    maintainers: [...(project?.maintainers ?? [])],
                    reviewers: [...(project?.reviewers ?? [])],
                    supportedEnvironments: [
                        ...(project?.supportedEnvironments ?? []),
                    ],
                    supportRunbook: project?.supportRunbook ?? null,
                },
                release: catalogueEntry
                    ? {
                          releaseId: catalogueEntry.releaseId,
                          version: catalogueEntry.version,
                          available: !catalogueEntry.disabled,
                          disabled: Boolean(catalogueEntry.disabled),
                          disabledReason: catalogueEntry.disabledReason ?? null,
                      }
                    : null,
                compositions: {
                    placementCount: compositions.placementCount,
                    workflows: compositions.references,
                },
                saved,
                usage,
                retirementBlockers: retirementBlockers({
                    lifecycle,
                    catalogueEntry,
                    compositions,
                    saved,
                    usage,
                }),
            };
        })
        .filter(Boolean)
        .sort(
            (first, second) =>
                first.domainId.localeCompare(second.domainId) ||
                first.widgetGroupId.localeCompare(second.widgetGroupId) ||
                first.name.localeCompare(second.name),
        );

    const summary = {
        total: widgets.length,
        active: widgets.filter((widget) => widget.lifecycle.status === "active")
            .length,
        experimental: widgets.filter(
            (widget) => widget.lifecycle.status === "experimental",
        ).length,
        deprecated: widgets.filter(
            (widget) => widget.lifecycle.status === "deprecated",
        ).length,
        retired: widgets.filter(
            (widget) => widget.lifecycle.status === "retired",
        ).length,
        available: widgets.filter((widget) => widget.release?.available).length,
        unreleased: widgets.filter((widget) => !widget.release).length,
        withUsage: widgets.filter((widget) => widget.usage.renders > 0).length,
        savedPlacements: widgets.reduce(
            (total, widget) => total + widget.saved.placements,
            0,
        ),
    };

    return {
        schemaVersion: 1,
        generatedAt,
        environment,
        groups: Object.fromEntries(
            Array.from(domainGroups.entries()).map(([domainId, groups]) => [
                domainId,
                Array.from(groups.values()).sort((first, second) =>
                    first.id.localeCompare(second.id),
                ),
            ]),
        ),
        summary,
        widgets,
    };
}
