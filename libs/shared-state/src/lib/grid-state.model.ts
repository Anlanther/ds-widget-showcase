/**
 * Identity of a single grid inside a widget instance.
 * The widget instance identity isolates multiple placements of the same widget type.
 */
export interface GridInstanceStateKey {
    readonly appId: string;
    readonly workspaceId: string;
    readonly widgetId: string;
    readonly gridId: string;
}

export type GridWidgetInstanceKey = Omit<GridInstanceStateKey, "gridId">;

/**
 * Generic persisted snapshot envelope shared by the host and widget remotes.
 * The host persists the envelope without knowing AG Grid or domain types.
 * The owning widget-kit library validates and migrates the inner payload.
 */
export interface GridStateSnapshot {
    readonly schemaVersion: number;
    readonly state: unknown;
}

export interface GridStatePersistenceHandler {
    persist(states: ReadonlyMap<string, GridStateSnapshot>): void;
}

export function gridStateKey(parts: GridInstanceStateKey): string {
    return [parts.appId, parts.workspaceId, parts.widgetId, parts.gridId]
        .map((part) => encodeURIComponent(part))
        .join(":");
}

export function gridWidgetStatePrefix(parts: GridWidgetInstanceKey): string {
    return [parts.appId, parts.workspaceId, parts.widgetId]
        .map((part) => encodeURIComponent(part))
        .join(":");
}
