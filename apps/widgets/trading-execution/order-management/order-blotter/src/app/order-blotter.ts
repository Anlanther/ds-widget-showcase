import { Component, computed, inject, input, resource } from "@angular/core";
import { DsTableCell, DsTable } from "@design-system/data";
import { DsBadge, DsButton, DsEmptyState } from "@design-system/ui";
import { OrderService } from "@order-service/order-service";
import type { Order } from "@order-service/order-service";
import type { WidgetHostInputs } from "@shared-state/shared-state";
import { WidgetFrame } from "@widget-frame/widget-frame";
import { firstValueFrom } from "rxjs";
import {
    ORDER_BLOTTER_COLUMNS,
    ORDER_BLOTTER_STATUS_LABELS,
    ORDER_BLOTTER_STATUS_VARIANTS,
    ORDER_BLOTTER_TYPE_LABELS,
} from "./constants/order-blotter.constants";
import type {
    OrderBlotterRow,
    OrderBlotterSummary,
} from "./models/order-blotter.model";

function toOrderBlotterRow(order: Order): OrderBlotterRow {
    return {
        id: order.id,
        reference: order.reference,
        instrument: `${order.instrumentSymbol} - ${order.instrumentName}`,
        sideLabel: order.side === "buy" ? "Buy" : "Sell",
        sideVariant: order.side === "buy" ? "success" : "danger",
        typeLabel: ORDER_BLOTTER_TYPE_LABELS[order.type],
        status: order.status,
        statusLabel: ORDER_BLOTTER_STATUS_LABELS[order.status],
        statusVariant: ORDER_BLOTTER_STATUS_VARIANTS[order.status],
        quantity: String(order.quantity),
        filled: String(order.filledQuantity),
        limitPrice:
            order.limitPrice === null
                ? "Market"
                : `${order.limitPrice} ${order.currency}`,
    };
}

@Component({
    selector: "app-order-blotter",
    imports: [
        DsBadge,
        DsButton,
        DsEmptyState,
        DsTable,
        DsTableCell,
        WidgetFrame,
    ],
    templateUrl: "./order-blotter.html",
    styleUrl: "./order-blotter.scss",
    host: {
        "data-test": "ordblot-root",
    },
})
export class OrderBlotter {
    readonly host = input.required<WidgetHostInputs>();

    private readonly orders = inject(OrderService);

    protected readonly columns = ORDER_BLOTTER_COLUMNS;
    protected readonly ordersResource = resource({
        loader: () => firstValueFrom(this.orders.listOrders()),
        debugName: "orderBlotter.orders",
    });
    protected readonly orderRows = computed<readonly OrderBlotterRow[]>(
        () => (this.ordersResource.value() ?? []).map(toOrderBlotterRow),
        { debugName: "orderBlotter.orderRows" },
    );
    protected readonly summary = computed<OrderBlotterSummary>(() => {
        const orders = this.ordersResource.value() ?? [];
        return {
            total: orders.length,
            open: orders.filter((order) => order.status === "open").length,
            partiallyFilled: orders.filter(
                (order) => order.status === "partiallyFilled",
            ).length,
            filled: orders.filter((order) => order.status === "filled").length,
            cancelled: orders.filter((order) => order.status === "cancelled")
                .length,
            rejected: orders.filter((order) => order.status === "rejected")
                .length,
        };
    });
    protected readonly summaryText = computed(() => {
        const summary = this.summary();
        const label = summary.total === 1 ? "order" : "orders";
        return `${summary.total} ${label}: ${summary.open} open, ${summary.partiallyFilled} partially filled, ${summary.filled} filled, ${summary.cancelled} cancelled, ${summary.rejected} rejected`;
    });
    protected readonly errorMessage = computed(() => {
        const error = this.ordersResource.error();
        if (!error) {
            return null;
        }
        return error instanceof Error
            ? error.message
            : "The order blotter could not be loaded.";
    });

    protected reload(): void {
        this.ordersResource.reload();
    }

    protected requestEdit(): void {
        this.host().onAction({ type: "edit" });
    }

    protected requestRemove(): void {
        this.host().onAction({ type: "remove" });
    }

    protected requestToggleCollapse(): void {
        this.host().onAction({ type: "toggle-collapse" });
    }
}
