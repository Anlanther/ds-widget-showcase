import { isRecord } from "../../shared/validation/validation.mjs";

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
