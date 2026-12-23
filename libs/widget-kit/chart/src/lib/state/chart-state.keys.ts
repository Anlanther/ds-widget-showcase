import {
    widgetInstanceStatePrefix,
    widgetStateKey,
} from "@shared-state/shared-state";
import type { WidgetInstanceStateKey } from "@shared-state/shared-state";

/**
 * Identity of a single chart inside a widget instance.
 * The widget instance identity isolates multiple placements of the same widget type.
 */
export interface ChartInstanceStateKey extends WidgetInstanceStateKey {
    readonly chartId: string;
}

export type ChartWidgetInstanceKey = WidgetInstanceStateKey;

export function chartStateKey(parts: ChartInstanceStateKey): string {
    return widgetStateKey({
        appId: parts.appId,
        workspaceId: parts.workspaceId,
        widgetId: parts.widgetId,
        key: parts.chartId,
    });
}

export function chartWidgetStatePrefix(
    parts: ChartWidgetInstanceKey,
): string {
    return widgetInstanceStatePrefix(parts);
}
