import type { Provider } from "@angular/core";
import {
    CoreDemoService,
    type ChartReportRecord,
    type ChartReportRequest,
    type OrderPage,
    type OrderPageQuery,
    type OrderQuery,
    type OrderQueryOptions,
    type OrderStatusUpdate,
    type OrderUpdate,
    type SaveChartReportOptions,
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
    CHART_DEMO_FIXTURE_ACTIVITY,
    CHART_DEMO_FIXTURE_ORDERS,
    CHART_DEMO_FIXTURE_QUOTES,
    CHART_DEMO_FIXTURE_REPORT_RECIPIENTS,
} from "./fixtures.mocks";
import {
    chartDemoActivityRequest,
    chartDemoOrdersRequest,
    chartDemoQuotesRequest,
    chartDemoReportRecipientsRequest,
    chartDemoReportSaveRequest,
} from "./spies.mocks";

export const CHART_DEMO_PENDING_CONTENT_PROVIDERS: Provider[] = [
    {
        provide: CoreDemoService,
        useValue: {
            listOrders: (
                query: OrderQuery = {},
                options: OrderQueryOptions = {},
            ) => {
                chartDemoOrdersRequest(query, options);
                return NEVER;
            },
            listOrderActivity: () => {
                chartDemoActivityRequest();
                return NEVER;
            },
            listChartReportRecipients: () => {
                chartDemoReportRecipientsRequest();
                return NEVER;
            },
            saveChartReport: () => {
                chartDemoReportSaveRequest();
                return NEVER;
            },
        } as unknown as CoreDemoService,
    },
    {
        provide: InstrumentService,
        useValue: {
            listQuotes: () => {
                chartDemoQuotesRequest();
                return NEVER;
            },
        } as unknown as InstrumentService,
    },
];

export const CHART_DEMO_FAILING_CONTENT_PROVIDERS: Provider[] = [
    {
        provide: CoreDemoService,
        useValue: {
            listOrders: (
                query: OrderQuery = {},
                options: OrderQueryOptions = {},
            ) => {
                chartDemoOrdersRequest(query, options);
                return throwError(
                    () => new Error("Mock chart orders failed to load."),
                );
            },
            listOrderActivity: () => of(CHART_DEMO_FIXTURE_ACTIVITY),
            listChartReportRecipients: () =>
                throwError(
                    () => new Error("Mock chart report recipients failed."),
                ),
            saveChartReport: () =>
                throwError(() => new Error("Mock chart report save failed.")),
        } as unknown as CoreDemoService,
    },
    {
        provide: InstrumentService,
        useValue: {
            listQuotes: () => of(CHART_DEMO_FIXTURE_QUOTES),
        } as unknown as InstrumentService,
    },
];

export const CHART_DEMO_FIXTURE_PROVIDERS: Provider[] = [
    {
        provide: CoreDemoService,
        useValue: {
            listOrders: (
                query: OrderQuery = {},
                options: OrderQueryOptions = {},
            ) => {
                chartDemoOrdersRequest(query, options);
                return of(CHART_DEMO_FIXTURE_ORDERS);
            },
            listOrderActivity: () => {
                chartDemoActivityRequest();
                return of(CHART_DEMO_FIXTURE_ACTIVITY);
            },
            listChartReportRecipients: () => {
                chartDemoReportRecipientsRequest();
                return of(CHART_DEMO_FIXTURE_REPORT_RECIPIENTS);
            },
            saveChartReport: (
                request: ChartReportRequest,
                options: SaveChartReportOptions = {},
            ) => {
                chartDemoReportSaveRequest(request, options);
                if (options.simulateFailure) {
                    return throwError(
                        () =>
                            new Error("Core demo service rejected the update."),
                    );
                }
                const record: ChartReportRecord = {
                    ...request,
                    id: "chart-report-1",
                    createdAt: "2027-01-02T09:00:00.000Z",
                    nextRunAt: "2027-01-03T09:00:00.000Z",
                };
                return of(record);
            },
            listOrdersPage: (query: OrderPageQuery): Observable<OrderPage> =>
                of({
                    rows: CHART_DEMO_FIXTURE_ORDERS.slice(
                        query.pageIndex * query.pageSize,
                        (query.pageIndex + 1) * query.pageSize,
                    ),
                    total: CHART_DEMO_FIXTURE_ORDERS.length,
                }),
            saveOrders: (
                updates: readonly OrderUpdate[],
                options: SaveOrdersOptions = {},
            ) => {
                void updates;
                void options;
                return of(CHART_DEMO_FIXTURE_ORDERS);
            },
            updateOrderStatus: (orderId: string, update: OrderStatusUpdate) => {
                void orderId;
                void update;
                return of(CHART_DEMO_FIXTURE_ORDERS[0]);
            },
            getOrder: (orderId: string) =>
                of(
                    CHART_DEMO_FIXTURE_ORDERS.find(
                        (order) => order.id === orderId,
                    ),
                ),
        } as unknown as CoreDemoService,
    },
    {
        provide: InstrumentService,
        useValue: {
            listQuotes: () => {
                chartDemoQuotesRequest();
                return of(CHART_DEMO_FIXTURE_QUOTES);
            },
            listInstruments: (query: InstrumentQuery = {}) => {
                void query;
                return of<readonly Instrument[]>([]);
            },
        } as unknown as InstrumentService,
    },
];
