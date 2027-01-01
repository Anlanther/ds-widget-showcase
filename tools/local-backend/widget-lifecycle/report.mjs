import { publicUsage, widgetUsageRecord } from "./usage-state.mjs";
import { isRecord } from "../../shared/validation/validation.mjs";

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

                saved,
                usage,
                retirementBlockers: retirementBlockers({
                    lifecycle,
                    catalogueEntry,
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

export function findCatalogueEntry(state, environment, widgetType) {
    const snapshot = state.catalogues?.snapshots?.[environment];
    return snapshot?.entries?.find((entry) => entry.widgetType === widgetType);
}

export function savedPlacements(state, widgetType) {
    let placements = 0;
    let users = 0;
    for (const userState of Object.values(state.users ?? {})) {
        if (!isRecord(userState) || !isRecord(userState["workspaceWidgets"])) {
            continue;
        }
        let userPlacements = 0;
        for (const widgets of Object.values(userState["workspaceWidgets"])) {
            if (!Array.isArray(widgets)) {
                continue;
            }
            for (const widget of widgets) {
                if (isRecord(widget) && widget["type"] === widgetType) {
                    userPlacements += 1;
                }
            }
        }
        if (userPlacements > 0) {
            placements += userPlacements;
            users += 1;
        }
    }
    return { placements, users };
}

export function retirementBlockers({
    lifecycle,
    catalogueEntry,
    saved,
    usage,
}) {
    const blockers = [];
    if (lifecycle.status !== "deprecated" && lifecycle.status !== "retired") {
        blockers.push("Lifecycle status is still active or experimental.");
    }
    if (catalogueEntry) {
        blockers.push(
            `An active release is still published in the selected environment (${catalogueEntry.version}).`,
        );
    }

    if (saved.placements > 0) {
        blockers.push(
            `${saved.placements} saved user placement${saved.placements === 1 ? "" : "s"} still use the widget.`,
        );
    }
    if (usage.activeUsers > 0) {
        blockers.push(
            `${usage.activeUsers} active user${usage.activeUsers === 1 ? "" : "s"} recorded in the selected environment.`,
        );
    }
    return blockers;
}
