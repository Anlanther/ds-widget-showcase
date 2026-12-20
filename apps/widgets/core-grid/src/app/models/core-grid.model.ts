import type { Signal } from "@angular/core";
import type { OrderStatus } from "@order-service/order-service";
import type { WidgetActionHandler } from "@shared-state/shared-state";

export type CoreGridMode = "editable" | "server";

export type CoreGridBulkColumn = "status" | "quantity";

export interface CoreGridHostContext {
    readonly appId: Signal<string>;
    readonly workspaceId: Signal<string>;
    readonly widgetId: Signal<string>;
    readonly onAction: Signal<WidgetActionHandler | undefined>;
}

export interface CoreGridBulkEditPlan {
    readonly columnId: CoreGridBulkColumn;
    readonly field: CoreGridBulkColumn;
    readonly value: OrderStatus | number;
}

export interface CoreGridBulkEditResolution {
    readonly plan: CoreGridBulkEditPlan | null;
    readonly error: string | null;
}
