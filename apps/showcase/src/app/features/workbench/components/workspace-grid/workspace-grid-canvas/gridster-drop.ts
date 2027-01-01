import type { Gridster } from "angular-gridster2";
import type { WidgetMetadata } from "@shared-state/shared-state";
import { WIDGET_GRID_MARGIN } from "../../../constants/widget-grid.constants";
import type { WidgetLayout } from "../../../models/workbench.model";
import type { WidgetPlacementDropPreview } from "../../../state/widget-placement-drag/widget-placement-drag.model";
import {
    findNearestAvailableLayout,
    widgetDefaultSize,
} from "../../../state/workbench/widget-layout";

export interface GridsterDropInput {
    readonly gridster: Gridster;
    readonly workspaceId: string;
    readonly occupiedLayouts: readonly WidgetLayout[];
    readonly definition: WidgetMetadata;
    readonly clientX: number;
    readonly clientY: number;
}

export function resolveGridDrop(
    input: GridsterDropInput,
): WidgetPlacementDropPreview | null {
    const { gridster, workspaceId, occupiedLayouts, definition } = input;
    if (gridster.curColWidth <= 0 || gridster.curRowHeight <= 0) {
        return null;
    }
    const rect = gridster.el.getBoundingClientRect();
    if (
        input.clientX < rect.left ||
        input.clientX > rect.right ||
        input.clientY < rect.top ||
        input.clientY > rect.bottom
    ) {
        return null;
    }
    const x = gridster.pixelsToPositionX(
        input.clientX - rect.left + gridster.el.scrollLeft,
        Math.floor,
        true,
    );
    const y = gridster.pixelsToPositionY(
        input.clientY - rect.top + gridster.el.scrollTop,
        Math.floor,
        true,
    );
    const layout = findNearestAvailableLayout(
        occupiedLayouts,
        widgetDefaultSize(definition),
        { x, y },
    );
    return {
        workspaceId,
        kind: "grid",
        layout,
        bounds: {
            left: layout.x * gridster.curColWidth,
            top: layout.y * gridster.curRowHeight,
            width: layout.cols * gridster.curColWidth - WIDGET_GRID_MARGIN,
            height: layout.rows * gridster.curRowHeight - WIDGET_GRID_MARGIN,
        },
    };
}
