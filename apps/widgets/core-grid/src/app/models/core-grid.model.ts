import type { OrderStatus } from "@order-service/order-service";

export type CoreGridMode = "editable" | "server";

export type CoreGridBulkColumn = "status" | "quantity";

export interface CoreGridBulkEditPlan {
    readonly columnId: CoreGridBulkColumn;
    readonly field: CoreGridBulkColumn;
    readonly value: OrderStatus | number;
}

export interface CoreGridBulkEditResolution {
    readonly plan: CoreGridBulkEditPlan | null;
    readonly error: string | null;
}
