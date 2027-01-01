import type { Order } from "@core-demo-service/core-demo-service";
import type {
    WidgetHostInputs,
    WidgetStateService,
} from "@shared-state/shared-state";
import {
    gridStateKey,
    initialGridStateFromSnapshot,
    restoreGridColumnSpecs,
    type GridColumnSpec,
} from "@widget-kit/grid";

import {
    CORE_GRID_COLUMN_IDS,
    CORE_GRID_EDITABLE_GRID_ID,
    CORE_GRID_ORDER_COLUMN_SPECS,
    CORE_GRID_SERVER_GRID_ID,
} from "../constants/core-grid.constants";

export function editableGridKey(host: WidgetHostInputs): string {
    return gridStateKey({
        appId: host.appId,
        workspaceId: host.workspaceId,
        widgetId: host.widgetId,
        gridId: CORE_GRID_EDITABLE_GRID_ID,
    });
}

export function serverGridKey(host: WidgetHostInputs): string {
    return gridStateKey({
        appId: host.appId,
        workspaceId: host.workspaceId,
        widgetId: host.widgetId,
        gridId: CORE_GRID_SERVER_GRID_ID,
    });
}

export function initialEditableColumnSpecs(
    widgetStateService: WidgetStateService,
    key: string,
): readonly GridColumnSpec<Order>[] {
    const snapshot = widgetStateService.stateFor(key);
    return restoreGridColumnSpecs(CORE_GRID_ORDER_COLUMN_SPECS, snapshot);
}

export function initialGridState(
    widgetStateService: WidgetStateService,
    key: string,
) {
    return initialGridStateFromSnapshot(
        widgetStateService.stateFor(key),
        CORE_GRID_COLUMN_IDS,
    );
}

export function ordersErrorMessage(error: unknown): string | null {
    return error
        ? error instanceof Error
            ? error.message
            : "Orders could not be loaded."
        : null;
}
