import type { Provider } from "@angular/core";
import {
    CoreDemoService,
    createMockEmployees,
    createMockFinancePositions,
    createMockInventoryAlbums,
    createMockPerformanceRows,
    type Order,
    type OrderPage,
    type OrderPageQuery,
    type OrderQuery,
    type OrderQueryOptions,
    type OrderStatusUpdate,
    type OrderUpdate,
    type PerformanceQuery,
    type SaveOrdersOptions,
} from "@core-demo-service/core-demo-service";
import { NEVER, of, throwError } from "rxjs";
import type { Observable } from "rxjs";
import {
    GRID_DEMO_FIXTURE_ORDERS,
    applyOrderUpdates,
    sliceOrdersPage,
} from "./fixtures.mocks";
import {
    gridDemoOrdersPageRequest,
    gridDemoOrdersRequest,
    gridDemoSaveRequest,
} from "./spies.mocks";

interface CoreDemoServiceLoaders {
    readonly listOrders: (
        query: OrderQuery,
        options: OrderQueryOptions,
    ) => Observable<readonly Order[]>;
    readonly listOrdersPage: (
        query: OrderPageQuery,
        options: OrderQueryOptions,
    ) => Observable<OrderPage>;
    readonly saveOrders: (
        updates: readonly OrderUpdate[],
        options: SaveOrdersOptions,
    ) => Observable<readonly Order[]>;
}

function createCoreDemoServiceStub(
    loaders: CoreDemoServiceLoaders,
): CoreDemoService {
    const stub = {
        listOrders: (
            query: OrderQuery = {},
            options: OrderQueryOptions = {},
        ) => {
            gridDemoOrdersRequest(query, options);
            return loaders.listOrders(query, options);
        },
        listOrdersPage: (
            query: OrderPageQuery,
            options: OrderQueryOptions = {},
        ) => {
            gridDemoOrdersPageRequest(query, options);
            return loaders.listOrdersPage(query, options);
        },
        saveOrders: (
            updates: readonly OrderUpdate[],
            options: SaveOrdersOptions = {},
        ) => {
            gridDemoSaveRequest(updates, options);
            return loaders.saveOrders(updates, options);
        },
        getOrder: (orderId: string) =>
            of(GRID_DEMO_FIXTURE_ORDERS.find((order) => order.id === orderId)),
        searchOrders: (term: string) =>
            loaders.listOrders({ search: term }, {}),
        updateOrderStatus: (orderId: string, update: OrderStatusUpdate) =>
            of({
                ...(GRID_DEMO_FIXTURE_ORDERS.find(
                    (order) => order.id === orderId,
                ) ?? GRID_DEMO_FIXTURE_ORDERS[0]),
                status: update.status,
            }),
        cancelOrder: (orderId: string) =>
            of({
                ...(GRID_DEMO_FIXTURE_ORDERS.find(
                    (order) => order.id === orderId,
                ) ?? GRID_DEMO_FIXTURE_ORDERS[0]),
                status: "cancelled" as const,
            }),
        listFinancePositions: () => of(createMockFinancePositions()),
        listEmployees: () => of(createMockEmployees()),
        listInventoryAlbums: () => of(createMockInventoryAlbums()),
        listPerformanceRows: (query: PerformanceQuery) =>
            of(createMockPerformanceRows(query)),
        resetDemoData: () => undefined,
    };
    return stub as unknown as CoreDemoService;
}

const FIXTURE_LOADERS: CoreDemoServiceLoaders = {
    listOrders: () => of(GRID_DEMO_FIXTURE_ORDERS),
    listOrdersPage: (query) => of(sliceOrdersPage(query)),
    saveOrders: (updates) => of(applyOrderUpdates(updates)),
};

const PENDING_LOADERS: CoreDemoServiceLoaders = {
    listOrders: () => NEVER,
    listOrdersPage: () => NEVER,
    saveOrders: () => NEVER,
};

const FAILING_CONTENT_LOADERS: CoreDemoServiceLoaders = {
    listOrders: () =>
        throwError(
            () => new Error("Mock orders service failed to load orders."),
        ),
    listOrdersPage: () =>
        throwError(
            () => new Error("Mock orders service failed to load orders."),
        ),
    saveOrders: (updates) => of(applyOrderUpdates(updates)),
};

const PENDING_SAVE_LOADERS: CoreDemoServiceLoaders = {
    ...FIXTURE_LOADERS,
    saveOrders: () => NEVER,
};

const FAILING_SAVE_LOADERS: CoreDemoServiceLoaders = {
    ...FIXTURE_LOADERS,
    saveOrders: () =>
        throwError(() => new Error("Core demo service rejected the update.")),
};

function gridDemoCoreDemoProvider(loaders: CoreDemoServiceLoaders): Provider {
    return {
        provide: CoreDemoService,
        useValue: createCoreDemoServiceStub(loaders),
    };
}

export const GRID_DEMO_FIXTURE_PROVIDERS: Provider[] = [
    gridDemoCoreDemoProvider(FIXTURE_LOADERS),
];

export const GRID_DEMO_PENDING_CONTENT_PROVIDERS: Provider[] = [
    gridDemoCoreDemoProvider(PENDING_LOADERS),
];

export const GRID_DEMO_FAILING_CONTENT_PROVIDERS: Provider[] = [
    gridDemoCoreDemoProvider(FAILING_CONTENT_LOADERS),
];

export const GRID_DEMO_PENDING_SAVE_PROVIDERS: Provider[] = [
    gridDemoCoreDemoProvider(PENDING_SAVE_LOADERS),
];

export const GRID_DEMO_FAILING_SAVE_PROVIDERS: Provider[] = [
    gridDemoCoreDemoProvider(FAILING_SAVE_LOADERS),
];
