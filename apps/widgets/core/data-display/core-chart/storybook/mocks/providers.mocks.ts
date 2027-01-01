import type { Provider } from "@angular/core";
import {
    CoreDemoService,
    type OrderPage,
    type OrderPageQuery,
    type OrderQuery,
    type OrderQueryOptions,
    type OrderStatusUpdate,
    type OrderUpdate,
    type SaveOrdersOptions,
} from "@core-demo-service/core-demo-service";
import {
    InstrumentService,
    type Instrument,
    type InstrumentQuery,
} from "@instrument-service/instrument-service";
import { NEVER, of, throwError } from "rxjs";
import type { Observable } from "rxjs";
import {
    CORE_CHART_FIXTURE_ORDERS,
    CORE_CHART_FIXTURE_QUOTES,
} from "./fixtures.mocks";
import {
    coreChartOrdersRequest,
    coreChartQuotesRequest,
} from "./spies.mocks";

export const CORE_CHART_PENDING_CONTENT_PROVIDERS: Provider[] = [
    {
        provide: CoreDemoService,
        useValue: {
            listOrders: (
                query: OrderQuery = {},
                options: OrderQueryOptions = {},
            ) => {
                coreChartOrdersRequest(query, options);
                return NEVER;
            },
        } as unknown as CoreDemoService,
    },
    {
        provide: InstrumentService,
        useValue: {
            listQuotes: () => {
                coreChartQuotesRequest();
                return NEVER;
            },
        } as unknown as InstrumentService,
    },
];

export const CORE_CHART_FAILING_CONTENT_PROVIDERS: Provider[] = [
    {
        provide: CoreDemoService,
        useValue: {
            listOrders: (
                query: OrderQuery = {},
                options: OrderQueryOptions = {},
            ) => {
                coreChartOrdersRequest(query, options);
                return throwError(
                    () => new Error("Mock chart orders failed to load."),
                );
            },
        } as unknown as CoreDemoService,
    },
    {
        provide: InstrumentService,
        useValue: {
            listQuotes: () => of(CORE_CHART_FIXTURE_QUOTES),
        } as unknown as InstrumentService,
    },
];

export const CORE_CHART_FIXTURE_PROVIDERS: Provider[] = [
    {
        provide: CoreDemoService,
        useValue: {
            listOrders: (
                query: OrderQuery = {},
                options: OrderQueryOptions = {},
            ) => {
                coreChartOrdersRequest(query, options);
                return of(CORE_CHART_FIXTURE_ORDERS);
            },
            listOrdersPage: (query: OrderPageQuery): Observable<OrderPage> =>
                of({
                    rows: CORE_CHART_FIXTURE_ORDERS.slice(
                        query.pageIndex * query.pageSize,
                        (query.pageIndex + 1) * query.pageSize,
                    ),
                    total: CORE_CHART_FIXTURE_ORDERS.length,
                }),
            saveOrders: (
                updates: readonly OrderUpdate[],
                options: SaveOrdersOptions = {},
            ) => {
                void updates;
                void options;
                return of(CORE_CHART_FIXTURE_ORDERS);
            },
            updateOrderStatus: (
                orderId: string,
                update: OrderStatusUpdate,
            ) => {
                void orderId;
                void update;
                return of(CORE_CHART_FIXTURE_ORDERS[0]);
            },
            getOrder: (orderId: string) =>
                of(
                    CORE_CHART_FIXTURE_ORDERS.find(
                        (order) => order.id === orderId,
                    ),
                ),
        } as unknown as CoreDemoService,
    },
    {
        provide: InstrumentService,
        useValue: {
            listQuotes: () => {
                coreChartQuotesRequest();
                return of(CORE_CHART_FIXTURE_QUOTES);
            },
            listInstruments: (query: InstrumentQuery = {}) => {
                void query;
                return of<readonly Instrument[]>([]);
            },
        } as unknown as InstrumentService,
    },
];
