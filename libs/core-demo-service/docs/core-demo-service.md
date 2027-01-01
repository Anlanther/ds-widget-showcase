# Core Demo Service

`core-demo-service` (`@core-demo-service/core-demo-service`) is the shared Angular reference implementation for mock domain services used by workspace widgets and shared widget components.
The service imports and optionally injects `HttpClient` from `@angular/common/http`, so widgets and shared widget components can consume the mock data without registering an HTTP provider.
Its methods return cold RxJS `Observable`s that emit local fixture data after a random 1 to 3 second delay until backend endpoints are wired.
The library is owned by the `showcase-examples` project under `core` and carries `project:showcase-examples` and `domain:core` ownership tags.
It is the canonical template for future mock services: expose narrow typed contracts, cold Observables, optional HttpClient injection, deterministic reset and failure simulation, and singleton registration through Module Federation.
The `grid-demo` and `chart-demo` widgets consume it as demo data through a shared singleton, and `core-filter` loads its country and industry options from it.
The grid demo also uses finance positions, employees, inventory albums, and generated performance rows.

## Public API

Models exported from `@core-demo-service/core-demo-service`:

- `Order` - order identity, instrument reference, side, type, status, quantities, prices, account, owner, and timestamps.
- `OrderSide` - `"buy"` or `"sell"`.
- `OrderType` - `"market"`, `"limit"`, or `"stop"`.
- `OrderStatus` - `"open"`, `"partiallyFilled"`, `"filled"`, `"cancelled"`, or `"rejected"`.
- `OrderQuery` - optional search, side, status, instrument, account, and owner filters.
- `OrderStatusUpdate` - status, filled quantity, and average fill price updates.
- `OrderTextField`, `OrderNumberField`, and `OrderSortField` - allowed field names for server queries.
- `OrderSort` - field and `asc` or `desc` direction.
- `OrderFilter` - text, number, or date filter with operator and value or range.
- `OrderPageQuery` - page index, page size, optional sorts, and optional filters.
- `OrderQueryOptions` - `simulateFailure` option for mock load and server query failures.
- `FilterOption` - filter option `value` and `label` pair.
- `FilterOptionQueryOptions` - `simulateFailure` option for filter option queries.
- `OrderPage` - `rows` and filtered `total`.
- `OrderUpdate` and `SaveOrdersOptions` - update fields including side, type, status, quantity, and limit price and the `simulateFailure` option.
- `OrderAccount`, `OrderAllocationTargetNode`, `OrderExecutionMode`, `OrderRecurrenceFrequency`, `OrderScheduleConfiguration`, `OrderAllocationConfiguration`, and `OrderConfiguration` - order configuration and allocation models.
- `RoutingVenue`, `AccountRoutingProfile`, `VenueCapabilities`, `OrderRoutingPreviewRequest`, `OrderRoutingPreview`, `OrderRoutingSubmission`, `OrderRoutingRecord`, and `OrderRoutingResult` - routing profile, venue capability, preview, and submission models.
- `ChartReportChartMode`, `ChartReportFormat`, `ChartReportFrequency`, `ChartReportChannel`, `ChartReportWeekday`, `ChartReportRecipient`, `ChartReportOptions`, `ChartReportScope`, `ChartReportDelivery`, `ChartReportSchedule`, `ChartReportRequest`, `ChartReportRecord`, and `SaveChartReportOptions` - chart report scheduling models.
- `OrderActivityWeekday`, `OrderActivitySession`, and `OrderActivityCell` - weekday and session keys with an order count for the chart demo heatmap.
- `createMockDemoOrders()` - returns a fresh copy of the demo order fixtures for Storybook story fixtures and test setup without awaiting the mock latency.
- `createMockOrderActivity()` - returns a fresh copy of the order activity heatmap fixture for Storybook story fixtures and test setup without awaiting the mock latency.
- `CoreDemoQueryOptions` - `simulateFailure` option for the finance, employee, inventory, and performance queries.
- `FinancePosition` and `FinanceInstrumentType` - ticker, name, instrument, quantity, purchase date, purchase price, price, and timeline points.
- `Employee`, `EmploymentType`, `PaymentMethod`, `PaymentStatus`, and `EmployeeDepartment` - HR hierarchy, contact, job, salary, location, and payment fields without image or flag assets.
- `InventoryAlbum`, `InventoryVariant`, and `InventoryStatus` - album, stock, pricing, and nested variant details.
- `PerformanceRow`, `PerformanceGame`, `PerformanceQuery`, `PerformanceExtraColumn`, `PerformanceExtraDataType`, `PERFORMANCE_MONTHS`, `PERFORMANCE_DEFAULT_COLUMN_COUNT`, and `PERFORMANCE_EXTRA_COLUMNS` - generated performance dataset models and column metadata.
- `createMockFinancePositions()`, `createMockEmployees()`, `createMockInventoryAlbums()`, and `createMockPerformanceRows(query)` - fixture factories for Storybook mocks and tests without mock latency.
- `createMockCountryOptions()` and `createMockIndustryOptions()` - return fresh copies of the country and industry filter options for Storybook story fixtures and test setup without awaiting the mock latency.
- `createMockOrderAccounts()`, `createMockAllocationTargets()`, `createMockAccountRoutingProfiles()`, `createMockVenueCapabilities()`, `createMockChartReportRecipients()`, and `createMockChartReports()` - configuration, routing, and chart report fixture factories.
- `CoreDemoGridConfig`, `CoreDemoGridColumnDef`, `CoreDemoGridRow`, `CoreDemoGridOptions` and related grid config types - serializable grid column definitions, row data and feature options returned by the config grid endpoint.
- `CoreDemoChartConfig`, `CoreDemoChartSeries`, `CoreDemoChartAxis`, `CoreDemoChartPoint` and related chart config types - serializable chart type, axes, tooltip, legend and series data returned by the config chart endpoint.

Endpoint constants exported from `@core-demo-service/core-demo-service`:

- `CORE_DEMO_CONFIG_GRID_ENDPOINT` - `/api/core-demo/config-grid`, the config grid endpoint path.
- `CORE_DEMO_CONFIG_CHART_ENDPOINT` - `/api/core-demo/config-chart`, the config chart endpoint path.
- `isCoreDemoConfigGridEndpointUrl(url)`, `isCoreDemoConfigChartEndpointUrl(url)` and `isCoreDemoConfigEndpointUrl(url)` - match relative or absolute URLs by pathname, ignoring trailing slashes and query strings.

`CoreDemoService` (`@Service()` singleton):

- `orders` - readonly signal of the current in-memory order list.
- `activeOrders` - computed signal of open and partially filled orders.
- `listOrders(query?, options?)` - returns an Observable that emits orders matching the query after the mock delay, or errors without reading state when `options.simulateFailure` is true.
- `getOrder(orderId)` - returns an Observable that emits a matching order or `undefined`.
- `searchOrders(term)` - returns an Observable that emits orders matching the reference, instrument, owner, or account text.
- `listCountries(options?)` - returns an Observable that emits the country filter options after the mock delay, or errors without reading fixtures when `options.simulateFailure` is true.
- `listIndustries(options?)` - returns an Observable that emits the industry filter options after the mock delay, or errors without reading fixtures when `options.simulateFailure` is true.
- `updateOrderStatus(orderId, update)` - updates the in-memory order and emits the updated order, erroring when the order does not exist.
- `cancelOrder(orderId)` - updates the order status to `"cancelled"` and emits the updated order.
- `listOrdersPage(query, options?)` - filters and sorts the full in-memory order set, then slices the requested page and returns `{ rows, total }` after the mock delay, or errors without reading state when `options.simulateFailure` is true.
- `getGridConfig(url)` - validates that `url` matches the config grid endpoint and emits a cloned copy of one of five grid configurations chosen at random after the mock delay.
- `getChartConfig(url)` - validates that `url` matches the config chart endpoint and emits a cloned copy of one of five chart configurations chosen at random after the mock delay.
- `saveOrders(updates, options?)` - validates and applies side, type, status, quantity, and limit price updates atomically, enforcing status transitions and limit price rules when type changes, or throws without changing state when `options.simulateFailure` is true or an update is invalid.
- `listOrderAccounts(options?)`, `listAllocationTargets(options?)`, `getOrderConfiguration(orderId, options?)`, and `saveOrderConfiguration(orderId, configuration, options?)` - order configuration and allocation queries and saves with schedule, target, approver, and threshold validation.
- `getAccountRoutingProfile(accountId, options?)`, `getVenueCapabilities(venueId, options?)`, `previewOrderRouting(request, options?)`, and `submitOrderRouting(request, options?)` - dependent routing lookups, previews, and atomic submissions that update order account, quantity, limit price, and timestamps.
- `listChartReportRecipients(options?)` and `saveChartReport(request, options?)` - chart report recipient lookup and validated report scheduling with computed next run timestamp.
- `isOrderStatusTransitionAllowed(from, to)` - shared pure helper used by the UI and mock saves to gate terminal status transitions.
- `listOrderActivity()` - returns an Observable that emits order counts by weekday and session after the mock delay for the chart demo heatmap.
- `listFinancePositions(options?)` - returns cloned finance positions after the mock delay, or errors when failure simulation is enabled.
- `listEmployees(options?)` - returns cloned employees after the mock delay, or errors when failure simulation is enabled.
- `listInventoryAlbums(options?)` - returns cloned albums and variant details after the mock delay, or errors when failure simulation is enabled.
- `listPerformanceRows(query, options?)` - waits for the mock delay, then generates rows in scheduled chunks with RxJS after clamping sizes to 1-100,000 rows and 1-100 columns; cancels generation on unsubscribe and errors when failure simulation is enabled.
- `resetDemoData()` - restores the in-memory order, finance, employee, inventory, order configuration, routing, and chart report state to the mock fixtures.

`listOrders()` and `listOrdersPage()` reject with `Core demo service rejected the query.` when query failure simulation is enabled, so widgets can demonstrate load and server query error banners with retry.
`listCountries()` and `listIndustries()` reject with `Core demo service rejected the filter options query.` when option failure simulation is enabled, so filter widgets can demonstrate per-filter option loading errors with retry.
Filter option fixtures are immutable and copied on every emission, so `resetDemoData()` only restores the order fixtures.
The Grid Demo widget exposes a Simulate query failure toggle that forwards this option.
The Config Grid and Config Chart widgets load the URL-routed grid and chart config endpoints through injected `CoreDemoService` methods.
`listOrdersPage()` applies filters and sorting before pagination so server-paged grids receive the correct total and rows for filtered or sorted full-dataset queries.
Text filters are case-insensitive and support contains, notContains, equals, notEqual, startsWith, endsWith, blank, and notBlank.
Number filters support equality, comparison, and inRange, and date filters parse ISO strings for createdAt comparisons.
`saveOrders()` updates only the listed orders, refreshes `updatedAt`, and emits the changed orders so callers can refresh their view.
Order configuration, routing previews and submissions, and chart report saves validate references and inputs before mutating state and throw descriptive errors without partial writes.

## Config demo endpoints

`getGridConfig(url)` and `getChartConfig(url)` simulate config-driven demo endpoints owned by this service.
Each call rejects with `Core demo service rejected the config endpoint.` when the URL does not match its endpoint.
Each successful call selects one configuration at random and clones it so callers cannot mutate fixture state:

- Grid configs: `orders-blotter` (paginated multi-select editable quantities), `editable-budget` (inline editing, checkbox editors and a pinned totals row), `compact-watchlist` (compact height, quick filter and pinned change column), `risk-matrix` (pinned top summary row and click multi-selection) and `trade-journal` (inline select and text editors with pinned P&L).
- Chart configs: `revenue-line` (multi-series line), `regional-bar` (horizontal bar with data labels), `allocation-pie` (donut), `risk-scatter` (scatter with numeric x axis) and `traffic-area` (stacked area).

Config grid responses contain serializable `columnDefs`, `rowData` and `gridOptions` that the `config-grid` widget maps to AG Grid definitions and options; config chart responses contain a chart type and serializable series, axis, legend, data label and tooltip settings that the `config-chart` widget maps to `WkChartOptions`.

## HttpClient usage

The service reserves `protected readonly http` via `inject(HttpClient, { optional: true })`.
The optional injection lets widgets import the service without adding `provideHttpClient()`, while giving future HTTP implementations access to the client.
Each method returns `Observable<T>`, matching `HttpClient` request signatures, so a real endpoint can replace `mockResponse(...)` with `this.http.get(...)`, `this.http.patch(...)`, or `this.http.post(...)` without changing consumers.

## Widget usage

For async loading, error, and retry state in widget remotes, use `resource()` from `@angular/core` and convert the service Observable at the boundary:

```ts
import { Component, inject, resource } from "@angular/core";
import { firstValueFrom } from "rxjs";
import { CoreDemoService } from "@core-demo-service/core-demo-service";

@Component({ selector: "app-orders-panel", template: "..." })
export class OrdersPanel {
    private readonly orderService = inject(CoreDemoService);

    readonly recentOrders = resource({
        loader: () =>
            firstValueFrom(this.orderService.listOrders({ status: "open" })),
    });

    reload(): void {
        this.recentOrders.reload();
    }
}
```

Widget remotes avoid `rxResource()` from `@angular/core/rxjs-interop` because Module Federation does not share the internal Angular chunks it imports, which breaks the injection context in the host.
Host applications may continue to use `rxResource()`.
For server-paged grids, inject `CoreDemoService` into the widget and pass `(query) => this.orders.listOrdersPage(toOrderPageQuery(query))` to `GridInfiniteQueryController` from `@widget-kit/grid`; see [grid-data.md](../../../libs/widget-kit/grid/docs/grid-data.md).
For atomic edits, map `GridEditController` changes to `OrderUpdate` records and call `saveOrders()`, forwarding the widget's failure simulation option during demos.

For a simple one-shot signal without resource loading state, use `toSignal` in an injection context with an initial value:

```ts
import { toSignal } from "@angular/core/rxjs-interop";

readonly orders = toSignal(this.orderService.listOrders(), {
    initialValue: [],
});
```

The service is listed as a workspace singleton in `createSharedConfig()` in `tools/module-federation/shared.ts`, so the showcase host, widget remotes, and shared widget components share one service instance and one in-memory mock order state.
Shared widget components in `@widget-kit/*` inject `CoreDemoService` the same way and keep transport out of component classes.

## Validation

```sh
npx nx run-many -t lint -p core-demo-service --skip-nx-cache
npx nx run-many -t build -p core-demo-service --skip-nx-cache
```
