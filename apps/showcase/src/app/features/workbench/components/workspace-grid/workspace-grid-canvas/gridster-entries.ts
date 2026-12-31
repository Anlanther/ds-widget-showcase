import type { GridsterItemConfig } from "angular-gridster2";
import { WIDGET_GRID_COLLAPSED_ROWS } from "../../../constants/widget-grid.constants";
import type { WorkspaceWidget } from "../../../models/workbench.model";
import type { WorkspaceWidgetView } from "../workspace-grid.model";

export interface GridsterWidgetEntry {
    readonly widget: WorkspaceWidget;
    readonly item: GridsterItemConfig;
    readonly locked: boolean;
    readonly readOnly: boolean;
    readonly lockReason?: string;
    readonly readOnlyReason?: string;
    readonly collapsed: boolean;
}

export function buildGridsterEntries(
    views: readonly WorkspaceWidgetView[],
    canManageWidgets: boolean,
    previous: readonly GridsterWidgetEntry[] = [],
    maximized = false,
): readonly GridsterWidgetEntry[] {
    const previousByUuid = new Map(
        previous.map((entry) => [entry.widget.metadata.uuid, entry]),
    );
    return views.map(
        ({
            widget,
            locked,
            readOnly,
            lockReason,
            readOnlyReason,
            collapsed,
        }) => {
            const uuid = widget.metadata.uuid;
            const existing = previousByUuid.get(uuid);
            const editable =
                canManageWidgets && !locked && !readOnly && !maximized;
            const dragEnabled = editable && !collapsed;
            const resizeEnabled = editable && !collapsed;
            const { layout } = widget;
            const rows = collapsed ? WIDGET_GRID_COLLAPSED_ROWS : layout.rows;
            const item: GridsterItemConfig = {
                x: layout.x,
                y: layout.y,
                cols: layout.cols,
                rows,
                id: uuid,
                dragEnabled,
                resizeEnabled,
                ...(collapsed
                    ? {
                          minItemRows: WIDGET_GRID_COLLAPSED_ROWS,
                          maxItemRows: WIDGET_GRID_COLLAPSED_ROWS,
                      }
                    : {}),
            };
            if (
                existing &&
                existing.collapsed === collapsed &&
                existing.item.dragEnabled === dragEnabled &&
                existing.item.resizeEnabled === resizeEnabled &&
                existing.item.x === item.x &&
                existing.item.y === item.y &&
                existing.item.cols === item.cols &&
                existing.item.rows === item.rows &&
                existing.item.minItemRows === item.minItemRows &&
                existing.item.maxItemRows === item.maxItemRows
            ) {
                return {
                    widget,
                    item: existing.item,
                    locked,
                    readOnly,
                    lockReason,
                    readOnlyReason,
                    collapsed,
                };
            }
            return {
                widget,
                item,
                locked,
                readOnly,
                lockReason,
                readOnlyReason,
                collapsed,
            };
        },
    );
}
