import { HttpClient } from "@angular/common/http";
import { Service, computed, inject, signal } from "@angular/core";
import { DateService } from "@date-service/date-service";
import {
    asyncScheduler,
    concatMap,
    last,
    map,
    observeOn,
    of,
    range,
    switchMap,
    throwError,
} from "rxjs";
import type { Observable } from "rxjs";
import type {
    CoreDemoQueryOptions,
    Employee,
    FinancePosition,
    InventoryAlbum,
    PerformanceQuery,
    PerformanceRow,
} from "./demo-data.types";
import type {
    AccountRoutingProfile,
    CoreDemoChartConfig,
    CoreDemoGridConfig,
    FilterOption,
    FilterOptionQueryOptions,
    Order,
    OrderAccount,
    OrderAllocationTargetNode,
    OrderConfiguration,
    OrderFilter,
    OrderPage,
    OrderPageQuery,
    OrderQuery,
    OrderQueryOptions,
    OrderRoutingPreview,
    OrderRoutingPreviewRequest,
    OrderRoutingRecord,
    OrderRoutingResult,
    OrderRoutingSubmission,
    OrderSort,
    OrderStatus,
    OrderStatusUpdate,
    OrderUpdate,
    OrderActivityCell,
    SaveOrdersOptions,
    VenueCapabilities,
} from "./core-demo-service.types";
import type {
    ChartReportFormat,
    ChartReportRecord,
    ChartReportRecipient,
    ChartReportRequest,
    SaveChartReportOptions,
} from "./chart-report.types";
import {
    isCoreDemoConfigChartEndpointUrl,
    isCoreDemoConfigGridEndpointUrl,
} from "./core-demo-service.endpoints";
import { mockResponse } from "./internal/mock-response";
import {
    createMockChartReportRecipients,
    findMockChartReportRecipient,
} from "./internal/mock-chart-reports";
import {
    createMockAllocationTargets,
    createMockOrderAccounts,
} from "./internal/mock-order-configuration";
import {
    findMockRoutingProfile,
    findMockVenueCapabilities,
} from "./internal/mock-order-routing";
import { createMockDemoOrders } from "./internal/mock-demo-orders";
import { createMockFinancePositions } from "./internal/mock-finance-demo";
import { createMockEmployees } from "./internal/mock-hr-demo";
import { createMockInventoryAlbums } from "./internal/mock-inventory-demo";
import {
    clampPerformanceQuery,
    createPerformanceRow,
    createPerformanceSeed,
} from "./internal/mock-performance-demo";
import { createMockOrderActivity } from "./internal/mock-order-activity";
import {
    createMockCountryOptions,
    createMockIndustryOptions,
} from "./internal/mock-filter-options";
import { pickRandomChartConfig } from "./internal/mock-config-chart";
import { pickRandomGridConfig } from "./internal/mock-config-grid";

const ORDER_QUERY_FAILURE_MESSAGE = "Core demo service rejected the query.";
const FILTER_OPTIONS_QUERY_FAILURE_MESSAGE =
    "Core demo service rejected the filter options query.";
const CONFIG_ENDPOINT_FAILURE_MESSAGE =
    "Core demo service rejected the config endpoint.";

const CHART_REPORT_CHART_MODES: readonly string[] = [
    "line",
    "column",
    "bar",
    "pie",
    "donut",
    "gauge",
    "bubble",
    "scatter",
    "heatmap",
];
const CHART_REPORT_FORMATS: readonly ChartReportFormat[] = [
    "pdf",
    "png",
    "csv",
];
const CHART_REPORT_CHANNELS: readonly string[] = ["email", "chat", "webhook"];
const CHART_REPORT_FREQUENCIES: readonly string[] = [
    "once",
    "daily",
    "weekly",
    "monthly",
];
const CHART_REPORT_WEEKDAYS: readonly string[] = [
    "mon",
    "tue",
    "wed",
    "thu",
    "fri",
    "sat",
    "sun",
];
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

function assertQueryAllowed(
    options: { readonly simulateFailure?: boolean },
    message = ORDER_QUERY_FAILURE_MESSAGE,
): void {
    if (options.simulateFailure) {
        throw new Error(message);
    }
}

function assertSaveAllowed(
    options: SaveOrdersOptions | SaveChartReportOptions,
): void {
    if (options.simulateFailure) {
        throw new Error("Core demo service rejected the update.");
    }
}

function isTerminalOrderStatus(status: OrderStatus): boolean {
    return (
        status === "filled" || status === "cancelled" || status === "rejected"
    );
}

export function isOrderStatusTransitionAllowed(
    from: OrderStatus,
    to: OrderStatus,
): boolean {
    if (from === to) {
        return true;
    }
    return !isTerminalOrderStatus(from);
}

function validateOrderUpdate(current: Order, update: OrderUpdate): void {
    if (update.quantity !== undefined && update.quantity < 1) {
        throw new Error("Quantity must be at least 1.");
    }
    if (
        update.status !== undefined &&
        !isOrderStatusTransitionAllowed(current.status, update.status)
    ) {
        throw new Error(
            `Order status cannot change from "${current.status}" to "${update.status}".`,
        );
    }
    if (update.type !== undefined) {
        const effectiveLimit =
            update.limitPrice !== undefined
                ? update.limitPrice
                : current.limitPrice;
        if (update.type === "market" && effectiveLimit !== null) {
            throw new Error("Market orders cannot have a limit price.");
        }
        if (
            (update.type === "limit" || update.type === "stop") &&
            (effectiveLimit === null || effectiveLimit <= 0)
        ) {
            throw new Error(
                "Limit and stop orders require a positive limit price.",
            );
        }
    }
}

function cloneOrderConfiguration(
    configuration: OrderConfiguration,
): OrderConfiguration {
    return {
        schedule: { ...configuration.schedule },
        allocation: {
            ...configuration.allocation,
            ...(configuration.allocation.targets
                ? { targets: [...configuration.allocation.targets] }
                : {}),
        },
    };
}

function defaultOrderConfiguration(order: Order): OrderConfiguration {
    return {
        schedule: { mode: "immediate" },
        allocation: {
            splitEnabled: false,
            accountId: order.accountId,
            targets: [],
            requiresApproval: false,
            riskThreshold: 50,
        },
    };
}

function cloneOrderRoutingRecord(
    record: OrderRoutingRecord,
): OrderRoutingRecord {
    return { ...record };
}

function cloneChartReportRecord(record: ChartReportRecord): ChartReportRecord {
    return {
        ...record,
        options: { ...record.options },
        scope: {
            ...record.scope,
            ...(record.scope.statuses
                ? { statuses: [...record.scope.statuses] }
                : {}),
            ...(record.scope.sides ? { sides: [...record.scope.sides] } : {}),
            ...(record.scope.symbols
                ? { symbols: [...record.scope.symbols] }
                : {}),
            ...(record.scope.weekdays
                ? { weekdays: [...record.scope.weekdays] }
                : {}),
            ...(record.scope.sessions
                ? { sessions: [...record.scope.sessions] }
                : {}),
        },
        delivery: {
            ...record.delivery,
            recipientIds: [...record.delivery.recipientIds],
            channels: [...record.delivery.channels],
        },
        schedule: {
            ...record.schedule,
            ...(record.schedule.weekdays
                ? { weekdays: [...record.schedule.weekdays] }
                : {}),
        },
        ...(record.context ? { context: { ...record.context } } : {}),
    };
}

function assertIsoDate(value: string, label: string): void {
    if (!DateService.parseISODate(value).isValid) {
        throw new Error(`${label} is not a valid date.`);
    }
}

function assertDateNotBeforeToday(value: string, label: string): void {
    assertIsoDate(value, label);
    const today = DateService.toISODate(DateService.nowISO());
    if (today && DateService.isBefore(value, today)) {
        throw new Error(`${label} cannot be in the past.`);
    }
}

function assertTime(value: string, label: string): void {
    if (!TIME_PATTERN.test(value)) {
        throw new Error(`${label} must use HH:mm format.`);
    }
}

function scheduleRunAt(date: string, time: string): string {
    const parsed = DateService.parse(`${date}T${time}:00`);
    if (!parsed.isValid) {
        throw new Error("Schedule date and time are invalid.");
    }
    const iso = DateService.toISOString(parsed);
    if (!iso) {
        throw new Error("Schedule date and time are invalid.");
    }
    return iso;
}

function assertDateRange(
    from: string | undefined,
    to: string | undefined,
    fromLabel: string,
    toLabel: string,
): void {
    if (from !== undefined) {
        assertIsoDate(from, fromLabel);
    }
    if (to !== undefined) {
        assertIsoDate(to, toLabel);
    }
    if (
        from !== undefined &&
        to !== undefined &&
        DateService.isAfter(from, to)
    ) {
        throw new Error(`${toLabel} cannot be before ${fromLabel}.`);
    }
}

function orderReferencePrice(
    order: Order,
    capabilities: VenueCapabilities,
    limitPrice: number | null,
): number {
    if (limitPrice !== null && limitPrice > 0) {
        return limitPrice;
    }
    return capabilities.referencePrice > 0 ? capabilities.referencePrice : 1;
}

function maxTradableQuantity(
    account: OrderAccount,
    capabilities: VenueCapabilities,
    price: number,
): number {
    const byBuyingPower = Math.floor(account.buyingPower / price);
    const byOrderValue = Math.floor(account.maxOrderValue / price);
    return Math.max(
        0,
        Math.min(capabilities.maxQuantity, byBuyingPower, byOrderValue),
    );
}

function buildRoutingPreview(
    current: Order,
    account: OrderAccount,
    capabilities: VenueCapabilities,
    request: OrderRoutingPreviewRequest,
): OrderRoutingPreview {
    const price = orderReferencePrice(
        current,
        capabilities,
        request.limitPrice,
    );
    const maxTradable = maxTradableQuantity(account, capabilities, price);
    const warnings: string[] = [];
    if (!capabilities.supportedOrderTypes.includes(current.type)) {
        warnings.push(
            `Order type "${current.type}" is not supported by ${capabilities.venueName}.`,
        );
    }
    if (request.scheduledAt && !capabilities.supportsScheduled) {
        warnings.push(
            `${capabilities.venueName} does not support scheduled execution.`,
        );
    }
    if (request.quantity < capabilities.minQuantity) {
        warnings.push(
            `Quantity is below the venue minimum of ${capabilities.minQuantity}.`,
        );
    }
    if (request.quantity > maxTradable) {
        warnings.push(
            `Quantity exceeds the maximum tradable quantity of ${maxTradable}.`,
        );
    }
    if (capabilities.requiresSettlementDate && !request.settlementDate) {
        warnings.push(`${capabilities.venueName} requires a settlement date.`);
    }
    const notional = Math.round(request.quantity * price * 100) / 100;
    const fee =
        Math.round(((notional * capabilities.feeBps) / 10_000) * 100) / 100;
    return {
        estimatedNotional: notional,
        estimatedFee: fee,
        maxTradableQuantity: maxTradable,
        warnings,
    };
}

function cloneFinancePosition(position: FinancePosition): FinancePosition {
    return { ...position, timeline: [...position.timeline] };
}

function cloneEmployee(employee: Employee): Employee {
    return { ...employee, orgHierarchy: [...employee.orgHierarchy] };
}

function cloneInventoryAlbum(album: InventoryAlbum): InventoryAlbum {
    return {
        ...album,
        variantDetails: album.variantDetails.map((variant) => ({
            ...variant,
        })),
    };
}

function generatePerformanceRowsChunked(
    query: PerformanceQuery,
): Observable<readonly PerformanceRow[]> {
    const normalized = clampPerformanceQuery(query);
    const chunkSize = normalized.rowCount > 5000 ? 1000 : normalized.rowCount;
    const chunks = Math.ceil(normalized.rowCount / Math.max(1, chunkSize));
    const seed = createPerformanceSeed();
    const rows: PerformanceRow[] = [];
    return range(0, chunks).pipe(
        concatMap((chunkIndex) =>
            of(chunkIndex).pipe(observeOn(asyncScheduler)),
        ),
        map((chunkIndex) => {
            const start = chunkIndex * chunkSize;
            const end = Math.min(normalized.rowCount, start + chunkSize);
            for (let row = start; row < end; row += 1) {
                rows.push(
                    createPerformanceRow(row, normalized.columnCount, seed),
                );
            }
            return rows;
        }),
        last(),
    );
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
 * Filter option methods supply country and industry choices for filter widgets.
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
    private readonly financePositionsState = signal<readonly FinancePosition[]>(
        createMockFinancePositions(),
    );
    private readonly employeesState = signal<readonly Employee[]>(
        createMockEmployees(),
    );
    private readonly inventoryAlbumsState = signal<readonly InventoryAlbum[]>(
        createMockInventoryAlbums(),
    );
    private readonly orderConfigurationsState = signal<
        ReadonlyMap<string, OrderConfiguration>
    >(new Map());
    private readonly orderRoutingState = signal<
        ReadonlyMap<string, OrderRoutingRecord>
    >(new Map());
    private readonly chartReportsState = signal<readonly ChartReportRecord[]>(
        [],
    );
    private chartReportCounter = 0;

    readonly orders = this.ordersState.asReadonly();
    readonly chartReports = this.chartReportsState.asReadonly();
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

    listCountries(
        options: FilterOptionQueryOptions = {},
    ): Observable<readonly FilterOption[]> {
        return mockResponse(() => {
            assertQueryAllowed(options, FILTER_OPTIONS_QUERY_FAILURE_MESSAGE);
            return createMockCountryOptions();
        });
    }

    listIndustries(
        options: FilterOptionQueryOptions = {},
    ): Observable<readonly FilterOption[]> {
        return mockResponse(() => {
            assertQueryAllowed(options, FILTER_OPTIONS_QUERY_FAILURE_MESSAGE);
            return createMockIndustryOptions();
        });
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

    getGridConfig(url: string): Observable<CoreDemoGridConfig> {
        return mockResponse(() => {
            if (!isCoreDemoConfigGridEndpointUrl(url)) {
                throw new Error(CONFIG_ENDPOINT_FAILURE_MESSAGE);
            }
            return pickRandomGridConfig();
        });
    }

    getChartConfig(url: string): Observable<CoreDemoChartConfig> {
        return mockResponse(() => {
            if (!isCoreDemoConfigChartEndpointUrl(url)) {
                throw new Error(CONFIG_ENDPOINT_FAILURE_MESSAGE);
            }
            return pickRandomChartConfig();
        });
    }

    saveOrders(
        updates: readonly OrderUpdate[],
        options: SaveOrdersOptions = {},
    ): Observable<readonly Order[]> {
        return mockResponse(() => {
            assertSaveAllowed(options);
            const current = this.ordersState();
            const currentById = new Map(
                current.map((order) => [order.id, order]),
            );
            const updatesById = new Map<string, OrderUpdate>();
            for (const update of updates) {
                const existing = currentById.get(update.id);
                if (!existing) {
                    throw new Error(`Demo order "${update.id}" was not found.`);
                }
                validateOrderUpdate(existing, update);
                updatesById.set(update.id, update);
            }
            const updated: Order[] = [];
            const next = current.map((order) => {
                const update = updatesById.get(order.id);
                if (!update) {
                    return order;
                }
                const changed: Order = {
                    ...order,
                    ...(update.side !== undefined ? { side: update.side } : {}),
                    ...(update.type !== undefined ? { type: update.type } : {}),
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

    listFinancePositions(
        options: CoreDemoQueryOptions = {},
    ): Observable<readonly FinancePosition[]> {
        return mockResponse(() => {
            assertQueryAllowed(options);
            return this.financePositionsState().map(cloneFinancePosition);
        });
    }

    listEmployees(
        options: CoreDemoQueryOptions = {},
    ): Observable<readonly Employee[]> {
        return mockResponse(() => {
            assertQueryAllowed(options);
            return this.employeesState().map(cloneEmployee);
        });
    }

    listInventoryAlbums(
        options: CoreDemoQueryOptions = {},
    ): Observable<readonly InventoryAlbum[]> {
        return mockResponse(() => {
            assertQueryAllowed(options);
            return this.inventoryAlbumsState().map(cloneInventoryAlbum);
        });
    }

    listPerformanceRows(
        query: PerformanceQuery,
        options: CoreDemoQueryOptions = {},
    ): Observable<readonly PerformanceRow[]> {
        return mockResponse(() => {
            assertQueryAllowed(options);
            return query;
        }).pipe(
            switchMap((request) => {
                try {
                    return generatePerformanceRowsChunked(request);
                } catch (error: unknown) {
                    return throwError(() => error);
                }
            }),
        );
    }

    listOrderAccounts(
        options: CoreDemoQueryOptions = {},
    ): Observable<readonly OrderAccount[]> {
        return mockResponse(() => {
            assertQueryAllowed(options);
            return createMockOrderAccounts();
        });
    }

    listAllocationTargets(
        options: CoreDemoQueryOptions = {},
    ): Observable<readonly OrderAllocationTargetNode[]> {
        return mockResponse(() => {
            assertQueryAllowed(options);
            return createMockAllocationTargets();
        });
    }

    getOrderConfiguration(
        orderId: string,
        options: CoreDemoQueryOptions = {},
    ): Observable<OrderConfiguration> {
        return mockResponse(() => {
            assertQueryAllowed(options);
            const order = this.ordersState().find(
                (candidate) => candidate.id === orderId,
            );
            if (!order) {
                throw new Error(`Demo order "${orderId}" was not found.`);
            }
            const stored = this.orderConfigurationsState().get(orderId);
            return cloneOrderConfiguration(
                stored ?? defaultOrderConfiguration(order),
            );
        });
    }

    saveOrderConfiguration(
        orderId: string,
        configuration: OrderConfiguration,
        options: SaveOrdersOptions = {},
    ): Observable<OrderConfiguration> {
        return mockResponse(() => {
            assertSaveAllowed(options);
            const order = this.ordersState().find(
                (candidate) => candidate.id === orderId,
            );
            if (!order) {
                throw new Error(`Demo order "${orderId}" was not found.`);
            }
            const schedule = configuration.schedule;
            if (
                schedule.mode !== "immediate" &&
                schedule.mode !== "scheduled" &&
                schedule.mode !== "recurring"
            ) {
                throw new Error("Execution mode is not supported.");
            }
            if (
                schedule.mode === "scheduled" ||
                schedule.mode === "recurring"
            ) {
                if (!schedule.startDate) {
                    throw new Error("Start date is required.");
                }
                assertDateNotBeforeToday(schedule.startDate, "Start date");
                if (!schedule.startTime) {
                    throw new Error("Start time is required.");
                }
                assertTime(schedule.startTime, "Start time");
            }
            if (schedule.mode === "recurring") {
                if (
                    schedule.frequency !== "daily" &&
                    schedule.frequency !== "weekly" &&
                    schedule.frequency !== "monthly"
                ) {
                    throw new Error("Recurrence frequency is required.");
                }
                if (
                    schedule.interval === undefined ||
                    !Number.isInteger(schedule.interval) ||
                    schedule.interval < 1 ||
                    schedule.interval > 30
                ) {
                    throw new Error(
                        "Recurrence interval must be an integer between 1 and 30.",
                    );
                }
                if (!schedule.activeFrom || !schedule.activeTo) {
                    throw new Error("Active period range is required.");
                }
                assertDateRange(
                    schedule.activeFrom,
                    schedule.activeTo,
                    "Active from",
                    "Active to",
                );
            }
            const allocation = configuration.allocation;
            if (allocation.splitEnabled) {
                if (!allocation.targets || allocation.targets.length === 0) {
                    throw new Error("Select at least one allocation target.");
                }
                if (!allocation.selectedTargetId) {
                    throw new Error("Select an allocation target.");
                }
            } else {
                if (!allocation.accountId) {
                    throw new Error("Select an account.");
                }
                const accounts = createMockOrderAccounts();
                if (
                    !accounts.some(
                        (account) => account.id === allocation.accountId,
                    )
                ) {
                    throw new Error(
                        `Account "${allocation.accountId}" was not found.`,
                    );
                }
            }
            if (allocation.requiresApproval && !allocation.approverId) {
                throw new Error("Select an approver.");
            }
            if (
                allocation.riskThreshold !== undefined &&
                (allocation.riskThreshold < 0 || allocation.riskThreshold > 100)
            ) {
                throw new Error("Risk threshold must be between 0 and 100.");
            }
            const saved = cloneOrderConfiguration(configuration);
            this.orderConfigurationsState.update((current) => {
                const next = new Map(current);
                next.set(orderId, saved);
                return next;
            });
            return cloneOrderConfiguration(saved);
        });
    }

    getAccountRoutingProfile(
        accountId: string,
        options: CoreDemoQueryOptions = {},
    ): Observable<AccountRoutingProfile> {
        return mockResponse(() => {
            assertQueryAllowed(options);
            const profile = findMockRoutingProfile(accountId);
            if (!profile) {
                throw new Error(
                    `Account "${accountId}" has no routing profile.`,
                );
            }
            return profile;
        });
    }

    getVenueCapabilities(
        venueId: string,
        options: CoreDemoQueryOptions = {},
    ): Observable<VenueCapabilities> {
        return mockResponse(() => {
            assertQueryAllowed(options);
            const capabilities = findMockVenueCapabilities(venueId);
            if (!capabilities) {
                throw new Error(`Venue "${venueId}" was not found.`);
            }
            return capabilities;
        });
    }

    previewOrderRouting(
        request: OrderRoutingPreviewRequest,
        options: CoreDemoQueryOptions = {},
    ): Observable<OrderRoutingPreview> {
        return mockResponse(() => {
            assertQueryAllowed(options);
            const context = this.routingContext(request);
            return buildRoutingPreview(
                context.order,
                context.account,
                context.capabilities,
                request,
            );
        });
    }

    submitOrderRouting(
        request: OrderRoutingSubmission,
        options: SaveOrdersOptions = {},
    ): Observable<OrderRoutingResult> {
        return mockResponse(() => {
            assertSaveAllowed(options);
            const { order, account, capabilities } =
                this.routingContext(request);
            if (
                !capabilities.supportedOrderTypes.includes(order.type) &&
                !request.overrideOrderType
            ) {
                throw new Error(
                    `Order type "${order.type}" is not supported by ${capabilities.venueName}.`,
                );
            }
            if (order.type === "market" && request.limitPrice !== null) {
                throw new Error("Market orders cannot have a limit price.");
            }
            if (
                (order.type === "limit" || order.type === "stop") &&
                (request.limitPrice === null || request.limitPrice <= 0)
            ) {
                throw new Error(
                    "Limit and stop orders require a positive limit price.",
                );
            }
            if (!Number.isInteger(request.quantity)) {
                throw new Error("Quantity must be a whole number.");
            }
            if (request.quantity < capabilities.minQuantity) {
                throw new Error(
                    `Quantity must be at least ${capabilities.minQuantity}.`,
                );
            }
            const price = orderReferencePrice(
                order,
                capabilities,
                request.limitPrice,
            );
            const maxTradable = maxTradableQuantity(
                account,
                capabilities,
                price,
            );
            if (request.quantity > maxTradable) {
                throw new Error(
                    `Quantity exceeds the maximum tradable quantity of ${maxTradable}.`,
                );
            }
            if (request.scheduledAt) {
                if (!capabilities.supportsScheduled) {
                    throw new Error(
                        `${capabilities.venueName} does not support scheduled execution.`,
                    );
                }
                const scheduled = DateService.parse(request.scheduledAt);
                if (!scheduled.isValid) {
                    throw new Error("Scheduled time is invalid.");
                }
                if (
                    DateService.isBefore(
                        request.scheduledAt,
                        DateService.nowISO(),
                    )
                ) {
                    throw new Error("Scheduled time cannot be in the past.");
                }
            }
            if (request.settlementDate) {
                assertIsoDate(request.settlementDate, "Settlement date");
                const earliest = DateService.toISODate(
                    DateService.addTenor(
                        DateService.nowISO(),
                        `${capabilities.settlementDays}D`,
                    ),
                );
                if (
                    earliest &&
                    DateService.isBefore(request.settlementDate, earliest)
                ) {
                    throw new Error(
                        `Settlement date must be at least ${capabilities.settlementDays} day(s) from today.`,
                    );
                }
            } else if (capabilities.requiresSettlementDate) {
                throw new Error(
                    `${capabilities.venueName} requires a settlement date.`,
                );
            }
            const updated: Order = {
                ...order,
                accountId: request.accountId,
                quantity: request.quantity,
                limitPrice: request.limitPrice,
                updatedAt: DateService.nowISO(),
            };
            const routing: OrderRoutingRecord = {
                orderId: order.id,
                accountId: request.accountId,
                venueId: request.venueId,
                quantity: request.quantity,
                limitPrice: request.limitPrice,
                ...(request.scheduledAt
                    ? { scheduledAt: request.scheduledAt }
                    : {}),
                ...(request.settlementDate
                    ? { settlementDate: request.settlementDate }
                    : {}),
                submittedAt: DateService.nowISO(),
            };
            this.ordersState.update((orders) =>
                orders.map((candidate) =>
                    candidate.id === updated.id ? updated : candidate,
                ),
            );
            this.orderRoutingState.update((current) => {
                const next = new Map(current);
                next.set(order.id, cloneOrderRoutingRecord(routing));
                return next;
            });
            return {
                order: { ...updated },
                routing: cloneOrderRoutingRecord(routing),
            };
        });
    }

    listChartReportRecipients(
        options: CoreDemoQueryOptions = {},
    ): Observable<readonly ChartReportRecipient[]> {
        return mockResponse(() => {
            assertQueryAllowed(options);
            return createMockChartReportRecipients();
        });
    }

    saveChartReport(
        request: ChartReportRequest,
        options: SaveChartReportOptions = {},
    ): Observable<ChartReportRecord> {
        return mockResponse(() => {
            assertSaveAllowed(options);
            const name = request.name.trim();
            if (name.length < 3 || name.length > 80) {
                throw new Error(
                    "Report name must be between 3 and 80 characters.",
                );
            }
            if (!CHART_REPORT_CHART_MODES.includes(request.chartMode)) {
                throw new Error("Chart mode is not supported.");
            }
            if (!CHART_REPORT_FORMATS.includes(request.format)) {
                throw new Error("Report format is not supported.");
            }
            const reportOptions = request.options;
            if (
                reportOptions.orientation !== undefined &&
                reportOptions.orientation !== "portrait" &&
                reportOptions.orientation !== "landscape"
            ) {
                throw new Error("Page orientation is not supported.");
            }
            if (
                reportOptions.resolution !== undefined &&
                reportOptions.resolution !== "1x" &&
                reportOptions.resolution !== "2x"
            ) {
                throw new Error("Image resolution is not supported.");
            }
            if (
                reportOptions.delimiter !== undefined &&
                reportOptions.delimiter !== "," &&
                reportOptions.delimiter !== ";"
            ) {
                throw new Error("CSV delimiter is not supported.");
            }
            if (
                request.format === "pdf" &&
                reportOptions.orientation === undefined
            ) {
                throw new Error("Page orientation is required.");
            }
            if (
                request.format === "png" &&
                reportOptions.resolution === undefined
            ) {
                throw new Error("Image resolution is required.");
            }
            if (
                request.format === "csv" &&
                reportOptions.delimiter === undefined
            ) {
                throw new Error("CSV delimiter is required.");
            }
            const delivery = request.delivery;
            if (!delivery.recipientIds || delivery.recipientIds.length === 0) {
                throw new Error("Select at least one recipient.");
            }
            for (const recipientId of delivery.recipientIds) {
                if (!findMockChartReportRecipient(recipientId)) {
                    throw new Error(
                        `Chart report recipient "${recipientId}" was not found.`,
                    );
                }
            }
            if (!delivery.channels || delivery.channels.length === 0) {
                throw new Error("Select at least one delivery channel.");
            }
            for (const channel of delivery.channels) {
                if (!CHART_REPORT_CHANNELS.includes(channel)) {
                    throw new Error("Delivery channel is not supported.");
                }
            }
            if (
                delivery.channels.includes("webhook") &&
                (!delivery.webhookUrl ||
                    !/^https?:\/\/\S+$/.test(delivery.webhookUrl))
            ) {
                throw new Error(
                    "Webhook URL must start with http:// or https://.",
                );
            }
            if (
                delivery.channels.includes("chat") &&
                !delivery.chatChannel?.trim()
            ) {
                throw new Error("Chat channel is required.");
            }
            const scope = request.scope;
            assertDateRange(
                scope.dateFrom,
                scope.dateTo,
                "Date from",
                "Date to",
            );
            const scopeArrays = [
                scope.statuses,
                scope.sides,
                scope.symbols,
                scope.weekdays,
                scope.sessions,
            ];
            for (const values of scopeArrays) {
                if (values !== undefined && values.length === 0) {
                    throw new Error("Selected filters cannot be empty.");
                }
            }
            if (
                scope.minVolume !== undefined &&
                (!Number.isFinite(scope.minVolume) || scope.minVolume < 0)
            ) {
                throw new Error("Minimum volume must not be negative.");
            }
            if (
                scope.gaugeTarget !== undefined &&
                (scope.gaugeTarget < 0 || scope.gaugeTarget > 100)
            ) {
                throw new Error("Gauge target must be between 0 and 100.");
            }
            const schedule = request.schedule;
            if (!CHART_REPORT_FREQUENCIES.includes(schedule.frequency)) {
                throw new Error("Schedule frequency is not supported.");
            }
            assertDateNotBeforeToday(schedule.startDate, "Start date");
            assertTime(schedule.time, "Start time");
            if (schedule.endDate !== undefined) {
                assertDateRange(
                    schedule.startDate,
                    schedule.endDate,
                    "Start date",
                    "End date",
                );
            }
            if (schedule.frequency === "weekly") {
                if (!schedule.weekdays || schedule.weekdays.length === 0) {
                    throw new Error("Select at least one weekday.");
                }
                for (const weekday of schedule.weekdays) {
                    if (!CHART_REPORT_WEEKDAYS.includes(weekday)) {
                        throw new Error("Weekday is not supported.");
                    }
                }
            }
            if (schedule.frequency === "monthly") {
                if (
                    schedule.dayOfMonth === undefined ||
                    !Number.isInteger(schedule.dayOfMonth) ||
                    schedule.dayOfMonth < 1 ||
                    schedule.dayOfMonth > 31
                ) {
                    throw new Error("Day of month must be between 1 and 31.");
                }
            }
            const nextRunAt = scheduleRunAt(schedule.startDate, schedule.time);
            this.chartReportCounter += 1;
            const record: ChartReportRecord = {
                ...request,
                name,
                id: `chart-report-${this.chartReportCounter}`,
                createdAt: DateService.nowISO(),
                nextRunAt,
                ...(request.context ? { context: { ...request.context } } : {}),
            };
            const saved = cloneChartReportRecord(record);
            this.chartReportsState.update((reports) => [...reports, saved]);
            return cloneChartReportRecord(saved);
        });
    }

    resetDemoData(): void {
        this.ordersState.set(createMockDemoOrders());
        this.financePositionsState.set(createMockFinancePositions());
        this.employeesState.set(createMockEmployees());
        this.inventoryAlbumsState.set(createMockInventoryAlbums());
        this.orderConfigurationsState.set(new Map());
        this.orderRoutingState.set(new Map());
        this.chartReportsState.set([]);
        this.chartReportCounter = 0;
    }

    private routingContext(request: OrderRoutingPreviewRequest): {
        readonly order: Order;
        readonly account: OrderAccount;
        readonly capabilities: VenueCapabilities;
    } {
        const order = this.ordersState().find(
            (candidate) => candidate.id === request.orderId,
        );
        if (!order) {
            throw new Error(`Demo order "${request.orderId}" was not found.`);
        }
        const account = createMockOrderAccounts().find(
            (candidate) => candidate.id === request.accountId,
        );
        if (!account) {
            throw new Error(`Account "${request.accountId}" was not found.`);
        }
        const profile = findMockRoutingProfile(request.accountId);
        if (!profile) {
            throw new Error(
                `Account "${request.accountId}" has no routing profile.`,
            );
        }
        if (!profile.venues.some((venue) => venue.id === request.venueId)) {
            throw new Error(
                `Venue "${request.venueId}" is not available for account "${request.accountId}".`,
            );
        }
        const capabilities = findMockVenueCapabilities(request.venueId);
        if (!capabilities) {
            throw new Error(`Venue "${request.venueId}" was not found.`);
        }
        return { order, account, capabilities };
    }
}
