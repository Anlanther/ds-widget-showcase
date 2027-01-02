import type { Order, OrderStatus } from "@core-demo-service/core-demo-service";

export type GridDemoMode =
    "editable" | "server" | "finance" | "hr" | "inventory" | "performance";

export type GridDemoBulkColumn = "status" | "quantity";

export interface GridDemoBulkEditPlan {
    readonly columnId: GridDemoBulkColumn;
    readonly field: GridDemoBulkColumn;
    readonly value: OrderStatus | number;
}

export interface GridDemoBulkEditResolution {
    readonly plan: GridDemoBulkEditPlan | null;
    readonly error: string | null;
}

export interface GridDemoCellActionMessage {
    readonly actionId: string;
    readonly reference: string;
}

export type GridDemoStepDialogKind = "quickEdit" | "configure" | "route";

export interface GridDemoStepDialogState {
    readonly kind: GridDemoStepDialogKind;
    readonly order: Order;
}
