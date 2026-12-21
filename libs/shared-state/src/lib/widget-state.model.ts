/**
 * Identity of one widget placement across apps and workspaces.
 * Widget-owned persisted state is keyed by this identity plus a widget-local
 * state key.
 */
export interface WidgetInstanceStateKey {
    readonly appId: string;
    readonly workspaceId: string;
    readonly widgetId: string;
}

export interface WidgetStateKeyParts extends WidgetInstanceStateKey {
    readonly key: string;
}

/**
 * Generic persisted widget state envelope shared by the host and widget remotes.
 * The host persists the envelope without knowing widget-specific state types.
 * The owning widget validates and migrates the inner payload.
 */
export interface WidgetStateSnapshot {
    readonly schemaVersion: number;
    readonly state: unknown;
}

export interface WidgetStatePersistenceHandler {
    persist(states: ReadonlyMap<string, WidgetStateSnapshot>): void;
}

function encodeParts(parts: readonly string[]): string {
    return parts.map((part) => encodeURIComponent(part)).join(":");
}

export function widgetStateKey(parts: WidgetStateKeyParts): string {
    return encodeParts([
        parts.appId,
        parts.workspaceId,
        parts.widgetId,
        parts.key,
    ]);
}

export function widgetInstanceStatePrefix(
    parts: WidgetInstanceStateKey,
): string {
    return encodeParts([parts.appId, parts.workspaceId, parts.widgetId]);
}
