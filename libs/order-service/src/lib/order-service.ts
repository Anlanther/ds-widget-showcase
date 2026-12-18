import { HttpClient } from "@angular/common/http";
import { Service, computed, inject, signal } from "@angular/core";
import type { Observable } from "rxjs";
import type {
    Order,
    OrderQuery,
    OrderStatusUpdate,
} from "./order-service.types";
import { mockResponse } from "./internal/mock-response";
import { createMockOrders } from "./internal/mock-orders";

function filterOrders(
    orders: readonly Order[],
    query: OrderQuery,
): readonly Order[] {
    const term = query.search?.trim().toLowerCase() ?? "";

    return orders
        .filter((order) => {
            if (query.side && order.side !== query.side) {
                return false;
            }
            if (query.status && order.status !== query.status) {
                return false;
            }
            if (
                query.instrumentId &&
                order.instrumentId !== query.instrumentId
            ) {
                return false;
            }
            if (query.accountId && order.accountId !== query.accountId) {
                return false;
            }
            if (query.ownerUserId && order.ownerUserId !== query.ownerUserId) {
                return false;
            }
            if (!term) {
                return true;
            }
            return [
                order.reference,
                order.instrumentSymbol,
                order.instrumentName,
                order.ownerUserId,
                order.accountId,
            ].some((value) => value.toLowerCase().includes(term));
        })
        .map((order) => ({ ...order }));
}

/**
 * Mock order data service for widgets.
 * Methods return cold Observables that emit local fixture data until HTTP endpoints are wired.
 */
@Service()
export class OrderService {
    /**
     * Reserved for the future HTTP transport.
     * Injected optionally so widgets can consume the mock service without providing HttpClient.
     */
    protected readonly http = inject(HttpClient, { optional: true });

    private readonly ordersState = signal<readonly Order[]>(createMockOrders());

    readonly orders = this.ordersState.asReadonly();
    readonly activeOrders = computed(() =>
        this.ordersState().filter(
            (order) =>
                order.status === "open" || order.status === "partiallyFilled",
        ),
    );

    listOrders(query: OrderQuery = {}): Observable<readonly Order[]> {
        return mockResponse(() => filterOrders(this.ordersState(), query));
    }

    getOrder(orderId: string): Observable<Order | undefined> {
        return mockResponse(() => {
            const order = this.ordersState().find(
                (candidate) => candidate.id === orderId,
            );
            return order ? { ...order } : undefined;
        });
    }

    searchOrders(term: string): Observable<readonly Order[]> {
        return this.listOrders({ search: term });
    }

    updateOrderStatus(
        orderId: string,
        update: OrderStatusUpdate,
    ): Observable<Order> {
        return mockResponse(() => {
            const current = this.ordersState().find(
                (order) => order.id === orderId,
            );
            if (!current) {
                throw new Error(`Order "${orderId}" was not found.`);
            }

            const updated: Order = {
                ...current,
                status: update.status,
                filledQuantity: update.filledQuantity ?? current.filledQuantity,
                averageFillPrice:
                    update.averageFillPrice === undefined
                        ? current.averageFillPrice
                        : update.averageFillPrice,
                updatedAt: new Date().toISOString(),
            };

            this.ordersState.update((orders) =>
                orders.map((order) => (order.id === orderId ? updated : order)),
            );
            return { ...updated };
        });
    }

    cancelOrder(orderId: string): Observable<Order> {
        return this.updateOrderStatus(orderId, { status: "cancelled" });
    }

    resetOrders(): void {
        this.ordersState.set(createMockOrders());
    }
}
