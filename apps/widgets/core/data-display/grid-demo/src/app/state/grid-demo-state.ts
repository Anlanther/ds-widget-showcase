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
    GRID_DEMO_COLUMN_IDS,
    GRID_DEMO_EDITABLE_GRID_ID,
    GRID_DEMO_EDITABLE_ORDER_COLUMN_SPECS,
    GRID_DEMO_SERVER_GRID_ID,
} from "../constants/grid-demo.constants";

export function editableGridKey(host: WidgetHostInputs): string {
    return gridStateKey({
        appId: host.appId,
        workspaceId: host.workspaceId,
        widgetId: host.widgetId,
        gridId: GRID_DEMO_EDITABLE_GRID_ID,
    });
}

export function serverGridKey(host: WidgetHostInputs): string {
    return gridStateKey({
        appId: host.appId,
        workspaceId: host.workspaceId,
        widgetId: host.widgetId,
        gridId: GRID_DEMO_SERVER_GRID_ID,
    });
}

export function initialEditableColumnSpecs(
    widgetStateService: WidgetStateService,
    key: string,
): readonly GridColumnSpec<Order>[] {
    const snapshot = widgetStateService.stateFor(key);
    return restoreGridColumnSpecs(
        GRID_DEMO_EDITABLE_ORDER_COLUMN_SPECS,
        snapshot,
    );
}

export function initialGridState(
    widgetStateService: WidgetStateService,
    key: string,
) {
    return initialGridStateFromSnapshot(
        widgetStateService.stateFor(key),
        GRID_DEMO_COLUMN_IDS,
    );
}

export function ordersErrorMessage(error: unknown): string | null {
    return error
        ? error instanceof Error
            ? error.message
            : "Orders could not be loaded."
        : null;
}
