import { GRID_DEMO_ACTION_COLUMN_IDS } from "../constants/grid-demo.constants";
import type { GridDemoStepDialogKind } from "../models/grid-demo.model";

export function isGridDemoActionColumn(columnId: string | undefined): boolean {
    return columnId !== undefined && GRID_DEMO_ACTION_COLUMN_IDS.has(columnId);
}

export function gridDemoStepDialogKindForAction(
    actionId: string,
): GridDemoStepDialogKind | null {
    switch (actionId) {
        case "order-quick-edit":
            return "quickEdit";
        case "order-configure":
            return "configure";
        case "order-route":
            return "route";
        default:
            return null;
    }
}
