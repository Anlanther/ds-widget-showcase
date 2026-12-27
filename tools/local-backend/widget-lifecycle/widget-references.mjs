import { isRecord } from "../../shared/validation/validation.mjs";

export function findCatalogueEntry(state, environment, widgetType) {
    const snapshot = state.catalogues?.snapshots?.[environment];
    return snapshot?.entries?.find((entry) => entry.widgetType === widgetType);
}

export function compositionReferences(state, widgetType) {
    const definitions = state.compositions?.definitions ?? [];
    const publishedEnvironments =
        state.compositionPublications?.environments ?? {};
    const references = [];
    let placementCount = 0;
    for (const definition of definitions) {
        let placements = 0;
        for (const workspace of definition.workspaces ?? []) {
            for (const placement of workspace.placements ?? []) {
                if (placement.widgetType === widgetType) {
                    placements += 1;
                }
            }
        }
        if (placements === 0) {
            continue;
        }
        placementCount += placements;
        const environments = [];
        for (const [environment, record] of Object.entries(
            publishedEnvironments,
        )) {
            if (
                record?.publications?.some(
                    (publication) =>
                        publication.workflowId === definition.workflowId,
                )
            ) {
                environments.push(environment);
            }
        }
        references.push({
            workflowId: definition.workflowId,
            placements,
            publishedEnvironments: environments.sort(),
        });
    }
    references.sort((first, second) =>
        first.workflowId.localeCompare(second.workflowId),
    );
    return { references, placementCount };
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
    compositions,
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
    if (compositions.placementCount > 0) {
        blockers.push(
            `${compositions.placementCount} composition placement${compositions.placementCount === 1 ? "" : "s"} still reference the widget.`,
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
