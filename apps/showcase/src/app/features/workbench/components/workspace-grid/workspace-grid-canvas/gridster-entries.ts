import type { GridsterItemConfig } from "angular-gridster2";
import type { WorkspaceWidget } from "../../../models/workbench.model";
import type { WorkspaceWidgetView } from "../workspace-grid.model";

export interface GridsterWidgetEntry {
    readonly widget: WorkspaceWidget;
    readonly item: GridsterItemConfig;
    readonly locked: boolean;
}

export function buildGridsterEntries(
    views: readonly WorkspaceWidgetView[],
    canManageWidgets: boolean,
    previous: readonly GridsterWidgetEntry[] = [],
): readonly GridsterWidgetEntry[] {
    const previousByUuid = new Map(
        previous.map((entry) => [entry.widget.metadata.uuid, entry]),
    );
    return views.map(({ widget, locked }) => {
        const uuid = widget.metadata.uuid;
        const existing = previousByUuid.get(uuid);
        const editable = canManageWidgets && !locked;
        const { layout } = widget;
        if (
            existing &&
            existing.item.dragEnabled === editable &&
            existing.item.resizeEnabled === editable &&
            existing.item.x === layout.x &&
            existing.item.y === layout.y &&
            existing.item.cols === layout.cols &&
            existing.item.rows === layout.rows
        ) {
            return { widget, item: existing.item, locked };
        }
        return {
            widget,
            locked,
            item: {
                x: layout.x,
                y: layout.y,
                cols: layout.cols,
                rows: layout.rows,
                id: uuid,
                dragEnabled: editable,
                resizeEnabled: editable,
            },
        };
    });
}
