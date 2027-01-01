import { HttpClient } from "@angular/common/http";
import { Service, computed, inject, signal } from "@angular/core";
import { DateService } from "@date-service/date-service";
import type { Observable } from "rxjs";
import type {
    Order,
    OrderFilter,
    OrderPage,
    OrderPageQuery,
    OrderQuery,
    OrderQueryOptions,
    OrderSort,
    OrderStatusUpdate,
    OrderUpdate,
    OrderActivityCell,
    SaveOrdersOptions,
} from "./core-demo-service.types";
import { mockResponse } from "./internal/mock-response";
import { createMockDemoOrders } from "./internal/mock-demo-orders";
import { createMockOrderActivity } from "./internal/mock-order-activity";

const ORDER_QUERY_FAILURE_MESSAGE = "Core demo service rejected the query.";

function assertQueryAllowed(options: OrderQueryOptions): void {
    if (options.simulateFailure) {
        throw new Error(ORDER_QUERY_FAILURE_MESSAGE);
    }
}

function compareOrderField(
    first: Order,
    second: Order,
    field: OrderSort["field"],
): number {
    const firstValue = first[field];
    const secondValue = second[field];
    if (typeof firstValue === "number" && typeof secondValue === "number") {
        return firstValue - secondValue;
    }
    return String(firstValue ?? "").localeCompare(String(secondValue ?? ""));
}

function matchesOrderFilter(order: Order, filter: OrderFilter): boolean {
    if (filter.kind === "text") {
        const raw = order[filter.field];
        const value = raw === null || raw === undefined ? "" : String(raw);
        const needle = (filter.value ?? "").toLowerCase();
        const haystack = value.toLowerCase();
        switch (filter.operator) {
            case "contains":
                return haystack.includes(needle);
            case "notContains":
                return !haystack.includes(needle);
            case "equals":
                return haystack === needle;
            case "notEqual":
                return haystack !== needle;
            case "startsWith":
                return haystack.startsWith(needle);
            case "endsWith":
                return haystack.endsWith(needle);
            case "blank":
                return value.trim().length === 0;
            case "notBlank":
                return value.trim().length > 0;
        }
    }
    if (filter.kind === "number") {
        const raw = order[filter.field];
        if (typeof raw !== "number") {
            return false;
        }
        switch (filter.operator) {
            case "equals":
                return raw === filter.value;
            case "notEqual":
                return raw !== filter.value;
            case "lessThan":
                return raw < filter.value;
            case "lessThanOrEqual":
                return raw <= filter.value;
            case "greaterThan":
                return raw > filter.value;
            case "greaterThanOrEqual":
                return raw >= filter.value;
            case "inRange":
                return (
                    filter.valueTo !== undefined &&
                    raw >= filter.value &&
                    raw <= filter.valueTo
                );
        }
    }
    if (filter.kind === "date") {
        const raw = DateService.parse(order[filter.field]);
        const from = DateService.parse(filter.value);
        if (!raw.isValid || !from.isValid) {
            return false;
        }
        switch (filter.operator) {
            case "equals":
                return DateService.isSame(raw, from);
            case "notEqual":
                return !DateService.isSame(raw, from);
            case "lessThan":
                return DateService.isBefore(raw, from);
            case "greaterThan":
                return DateService.isAfter(raw, from);
            case "inRange": {
                if (filter.valueTo === undefined) {
                    return false;
                }
                const to = DateService.parse(filter.valueTo);
                return (
                    to.isValid &&
                    !DateService.isBefore(raw, from) &&
                    !DateService.isAfter(raw, to)
                );
            }
        }
    }
    return true;
}

function queryOrdersPage(
    orders: readonly Order[],
    query: OrderPageQuery,
): OrderPage {
    const filters = query.filters ?? [];
    const filtered = orders.filter((order) =>
        filters.every((filter) => matchesOrderFilter(order, filter)),
    );
    const sorted = [...filtered];
    const sort = query.sort ?? [];
    if (sort.length > 0) {
        sorted.sort((first, second) => {
            for (const item of sort) {
                const compared = compareOrderField(first, second, item.field);
                if (compared !== 0) {
                    return item.direction === "asc" ? compared : -compared;
                }
            }
            return 0;
        });
    }
    const pageSize = Math.max(1, Math.floor(query.pageSize));
    const pageIndex = Math.max(0, Math.floor(query.pageIndex));
    const start = pageIndex * pageSize;
    return {
        rows: sorted
            .slice(start, start + pageSize)
            .map((order) => ({ ...order })),
        total: filtered.length,
    };
}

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
 * Core demo mock data service and reference implementation for workspace widgets.
 * Methods return cold Observables that emit local fixture data until HTTP endpoints are wired.
 */
@Service()
export class CoreDemoService {
    /**
     * Reserved for the future HTTP transport.
     * Injected optionally so widgets can consume the mock service without providing HttpClient.
     */
    protected readonly http = inject(HttpClient, { optional: true });

    private readonly ordersState = signal<readonly Order[]>(
        createMockDemoOrders(),
    );

    readonly orders = this.ordersState.asReadonly();
    readonly activeOrders = computed(() =>
        this.ordersState().filter(
            (order) =>
                order.status === "open" || order.status === "partiallyFilled",
        ),
    );

    listOrders(
        query: OrderQuery = {},
        options: OrderQueryOptions = {},
    ): Observable<readonly Order[]> {
        return mockResponse(() => {
            assertQueryAllowed(options);
            return filterOrders(this.ordersState(), query);
        });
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
                throw new Error(`Demo order "${orderId}" was not found.`);
            }

            const updated: Order = {
                ...current,
                status: update.status,
                filledQuantity: update.filledQuantity ?? current.filledQuantity,
                averageFillPrice:
                    update.averageFillPrice === undefined
                        ? current.averageFillPrice
                        : update.averageFillPrice,
                updatedAt: DateService.nowISO(),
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

    listOrdersPage(
        query: OrderPageQuery,
        options: OrderQueryOptions = {},
    ): Observable<OrderPage> {
        return mockResponse(() => {
            assertQueryAllowed(options);
            return queryOrdersPage(this.ordersState(), query);
        });
    }

    saveOrders(
        updates: readonly OrderUpdate[],
        options: SaveOrdersOptions = {},
    ): Observable<readonly Order[]> {
        return mockResponse(() => {
            if (options.simulateFailure) {
                throw new Error("Core demo service rejected the update.");
            }
            const current = this.ordersState();
            const updated: Order[] = [];
            const next = current.map((order) => {
                const update = updates.find((item) => item.id === order.id);
                if (!update) {
                    return order;
                }
                if (update.quantity !== undefined && update.quantity < 1) {
                    throw new Error("Quantity must be at least 1.");
                }
                const changed: Order = {
                    ...order,
                    ...(update.status !== undefined
                        ? { status: update.status }
                        : {}),
                    ...(update.quantity !== undefined
                        ? { quantity: update.quantity }
                        : {}),
                    ...(update.limitPrice !== undefined
                        ? { limitPrice: update.limitPrice }
                        : {}),
                    updatedAt: DateService.nowISO(),
                };
                updated.push({ ...changed });
                return changed;
            });
            this.ordersState.set(next);
            return updated;
        });
    }

    listOrderActivity(): Observable<readonly OrderActivityCell[]> {
        return mockResponse(() => createMockOrderActivity());
    }

    resetDemoData(): void {
        this.ordersState.set(createMockDemoOrders());
    }
}
