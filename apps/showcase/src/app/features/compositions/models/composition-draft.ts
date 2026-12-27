import { createUuid } from "../../../core/utils/create-uuid";
import type { CatalogApp } from "../../apps/models/catalog-app.model";
import type {
    CatalogueSearchEntry,
    CompositionDefinition,
    CompositionLink,
    CompositionPlacement,
    CompositionWorkspace,
    PortableCompositionDefinition,
} from "./composition.model";

const MAX_COLUMNS = 12;

export type CatalogueEntryLookup = ReadonlyMap<string, CatalogueSearchEntry>;

export function catalogueEntryLookup(
    entries: readonly CatalogueSearchEntry[],
): CatalogueEntryLookup {
    return new Map(entries.map((entry) => [entry.widgetType, entry]));
}

function clampSize(value: number, fallback: number): number {
    if (!Number.isFinite(value) || value <= 0) {
        return fallback;
    }
    return Math.min(MAX_COLUMNS, Math.max(1, Math.floor(value)));
}

function nextRowY(placements: readonly CompositionPlacement[]): number {
    let bottom = 0;
    for (const placement of placements) {
        bottom = Math.max(bottom, placement.y + placement.rows);
    }
    return bottom;
}

export function appendPlacements(
    existing: readonly CompositionPlacement[],
    widgetTypes: readonly string[],
    entries: CatalogueEntryLookup,
): readonly CompositionPlacement[] {
    const placed = new Set(existing.map((placement) => placement.widgetType));
    const missing = widgetTypes.filter((widgetType) => !placed.has(widgetType));
    if (missing.length === 0) {
        return existing;
    }
    const placements = [...existing];
    let x = 0;
    let y = nextRowY(existing);
    let rowHeight = 0;
    for (const widgetType of missing) {
        const metadata = entries.get(widgetType)?.metadata;
        const cols = clampSize(metadata?.defaultCols ?? 4, 4);
        const rows = clampSize(metadata?.defaultRows ?? 5, 5);
        if (x + cols > MAX_COLUMNS) {
            x = 0;
            y += rowHeight;
            rowHeight = 0;
        }
        placements.push({
            placementId: createUuid(),
            widgetType,
            x,
            y,
            cols,
            rows,
        });
        x += cols;
        rowHeight = Math.max(rowHeight, rows);
    }
    return placements;
}

export function addWidgetToWorkspace(
    workspace: CompositionWorkspace,
    widgetType: string,
    entries: CatalogueEntryLookup,
): CompositionWorkspace {
    if (workspace.widgetTypes.includes(widgetType)) {
        return workspace;
    }
    const widgetTypes = [...workspace.widgetTypes, widgetType];
    return {
        ...workspace,
        widgetTypes,
        placements: appendPlacements(
            workspace.placements,
            [widgetType],
            entries,
        ),
        requiredLinks: mergeDerivedLinks(
            workspace.requiredLinks,
            deriveRequiredLinks(widgetTypes, entries),
        ),
    };
}

export function removePlacementFromWorkspace(
    workspace: CompositionWorkspace,
    placementId: string,
): CompositionWorkspace {
    const placement = workspace.placements.find(
        (item) => item.placementId === placementId,
    );
    if (!placement) {
        return workspace;
    }
    const widgetTypes = workspace.widgetTypes.filter(
        (widgetType) => widgetType !== placement.widgetType,
    );
    return {
        ...workspace,
        widgetTypes,
        placements: workspace.placements.filter(
            (item) => item.placementId !== placementId,
        ),
        requiredLinks: pruneLinks(workspace.requiredLinks, widgetTypes),
    };
}

export function deriveRequiredLinks(
    widgetTypes: readonly string[],
    entries: CatalogueEntryLookup,
): readonly CompositionLink[] {
    const messages = new Set<string>();
    for (const widgetType of widgetTypes) {
        const metadata = entries.get(widgetType)?.metadata;
        for (const message of metadata?.publishes ?? []) {
            messages.add(message);
        }
        for (const message of metadata?.subscribes ?? []) {
            messages.add(message);
        }
    }
    const links: CompositionLink[] = [];
    for (const message of [...messages].sort()) {
        const publishers = widgetTypes.filter((widgetType) =>
            entries.get(widgetType)?.metadata.publishes.includes(message),
        );
        const subscribers = widgetTypes.filter((widgetType) =>
            entries.get(widgetType)?.metadata.subscribes.includes(message),
        );
        for (const publisher of publishers) {
            const targets = subscribers.filter(
                (subscriber) => subscriber !== publisher,
            );
            if (targets.length > 0) {
                links.push({
                    message,
                    publisher,
                    subscribers: targets,
                });
            }
        }
    }
    return links;
}

export function mergeDerivedLinks(
    existing: readonly CompositionLink[],
    derived: readonly CompositionLink[],
): readonly CompositionLink[] {
    const seen = new Set(
        existing.map((link) => `${link.message}::${link.publisher}`),
    );
    const next = [...existing];
    for (const link of derived) {
        const key = `${link.message}::${link.publisher}`;
        if (!seen.has(key)) {
            seen.add(key);
            next.push(link);
        }
    }
    return next;
}

export function pruneLinks(
    links: readonly CompositionLink[],
    widgetTypes: readonly string[],
): readonly CompositionLink[] {
    const placed = new Set(widgetTypes);
    return links.flatMap((link) => {
        if (!placed.has(link.publisher)) {
            return [];
        }
        const subscribers = link.subscribers.filter((subscriber) =>
            placed.has(subscriber),
        );
        return subscribers.length > 0 ? [{ ...link, subscribers }] : [];
    });
}

export function workspaceFromAppWorkspace(
    workspace: CatalogApp["workspaces"][number],
    entries: CatalogueEntryLookup,
): CompositionWorkspace {
    const widgetTypes = [...workspace.widgetTypes];
    return {
        key: workspace.key,
        widgetTypes,
        placements: appendPlacements([], widgetTypes, entries),
        requiredLinks: [],
    };
}

export function createDraftDefinition(
    app: CatalogApp | undefined,
    entries: CatalogueEntryLookup,
): CompositionDefinition {
    return {
        schemaVersion: 1,
        workflowId: "",
        appId: app?.id ?? "",
        ownerProjectId: "",
        workspaces: app
            ? app.workspaces.map((workspace) =>
                  workspaceFromAppWorkspace(workspace, entries),
              )
            : [],
        revision: 0,
        updatedAt: "",
    };
}

export function workspacesForApp(
    app: CatalogApp,
    current: readonly CompositionWorkspace[],
    entries: CatalogueEntryLookup,
): readonly CompositionWorkspace[] {
    const currentByKey = new Map(
        current.map((workspace) => [workspace.key, workspace]),
    );
    return app.workspaces.map((workspace) => {
        const existing = currentByKey.get(workspace.key);
        if (existing) {
            const widgetTypes = workspace.widgetTypes.filter((widgetType) =>
                existing.widgetTypes.includes(widgetType),
            );
            const placements = existing.placements.filter((placement) =>
                widgetTypes.includes(placement.widgetType),
            );
            return {
                key: workspace.key,
                widgetTypes,
                placements,
                requiredLinks: pruneLinks(existing.requiredLinks, widgetTypes),
            };
        }
        return workspaceFromAppWorkspace(workspace, entries);
    });
}

export function portableDefinition(
    definition: CompositionDefinition,
): PortableCompositionDefinition {
    return {
        schemaVersion: definition.schemaVersion,
        workflowId: definition.workflowId,
        appId: definition.appId,
        ownerProjectId: definition.ownerProjectId,
        workspaces: definition.workspaces,
    };
}
