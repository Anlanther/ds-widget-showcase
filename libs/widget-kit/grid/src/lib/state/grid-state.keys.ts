import {
    widgetInstanceStatePrefix,
    widgetStateKey,
} from "@shared-state/shared-state";
import type { WidgetInstanceStateKey } from "@shared-state/shared-state";

/**
 * Identity of a single grid inside a widget instance.
 * The widget instance identity isolates multiple placements of the same widget type.
 */
export interface GridInstanceStateKey extends WidgetInstanceStateKey {
    readonly gridId: string;
}

export type GridWidgetInstanceKey = WidgetInstanceStateKey;

export function gridStateKey(parts: GridInstanceStateKey): string {
    return widgetStateKey({
        appId: parts.appId,
        workspaceId: parts.workspaceId,
        widgetId: parts.widgetId,
        key: parts.gridId,
    });
}

export function gridWidgetStatePrefix(parts: GridWidgetInstanceKey): string {
    return widgetInstanceStatePrefix(parts);
}
