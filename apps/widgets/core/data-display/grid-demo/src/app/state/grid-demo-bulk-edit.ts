import type { OrderStatus } from "@core-demo-service/core-demo-service";
import { GRID_DEMO_ORDER_STATUS_VALUES } from "../constants/grid-demo.constants";
import type {
    GridDemoBulkColumn,
    GridDemoBulkEditResolution,
} from "../models/grid-demo.model";

export function defaultBulkColumnValue(column: GridDemoBulkColumn): string {
    return column === "status" ? "filled" : "100";
}

export function resolveGridDemoBulkEditPlan(
    columnId: GridDemoBulkColumn,
    rawValue: string,
): GridDemoBulkEditResolution {
    const raw = rawValue.trim();
    if (columnId === "status") {
        if (!GRID_DEMO_ORDER_STATUS_VALUES.includes(raw as OrderStatus)) {
            return {
                plan: null,
                error: `Status must be one of: ${GRID_DEMO_ORDER_STATUS_VALUES.join(", ")}.`,
            };
        }
        return {
            plan: { columnId, field: "status", value: raw as OrderStatus },
            error: null,
        };
    }
    const quantity = Number(raw);
    if (!Number.isFinite(quantity) || quantity < 1 || quantity > 1_000_000) {
        return {
            plan: null,
            error: "Quantity must be between 1 and 1,000,000.",
        };
    }
    return {
        plan: { columnId, field: "quantity", value: quantity },
        error: null,
    };
}
