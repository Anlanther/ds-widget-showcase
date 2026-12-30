# Order Service

`order-service` (`@order-service/order-service`) provides a shared Angular service for querying and mocking order data in widgets and shared widget components.
The service imports and optionally injects `HttpClient` from `@angular/common/http`, so widgets and shared widget components can consume the mock data without registering an HTTP provider.
Its methods return cold RxJS `Observable`s that emit local fixture data after a random 1 to 3 second delay until backend endpoints are wired.
The library is owned by the `order-execution` project under `trading-execution` and carries `project:order-execution` and `domain:trading-execution` ownership tags.
The `order-blotter` widget and the seeded `Trading Execution` app demonstrate it for the trading execution domain, while the existing `core-grid` and `core-chart` examples continue to consume it cross-domain.

## Public API

Models exported from `@order-service/order-service`:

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
- `OrderPage` - `rows` and filtered `total`.
- `OrderUpdate` and `SaveOrdersOptions` - update fields and the `simulateFailure` option.

`OrderService` (`@Service()` singleton):

- `orders` - readonly signal of the current in-memory order list.
- `activeOrders` - computed signal of open and partially filled orders.
- `listOrders(query?, options?)` - returns an Observable that emits orders matching the query after the mock delay, or errors without reading state when `options.simulateFailure` is true.
- `getOrder(orderId)` - returns an Observable that emits a matching order or `undefined`.
- `searchOrders(term)` - returns an Observable that emits orders matching the reference, instrument, owner, or account text.
- `updateOrderStatus(orderId, update)` - updates the in-memory order and emits the updated order, erroring when the order does not exist.
- `cancelOrder(orderId)` - updates the order status to `"cancelled"` and emits the updated order.
- `listOrdersPage(query, options?)` - filters and sorts the full in-memory order set, then slices the requested page and returns `{ rows, total }` after the mock delay, or errors without reading state when `options.simulateFailure` is true.
- `saveOrders(updates, options?)` - validates and applies updates atomically, or throws without changing state when `options.simulateFailure` is true or an update is invalid.
- `resetOrders()` - restores the in-memory state to the mock fixtures.

`listOrders()` and `listOrdersPage()` reject with `Order service rejected the query.` when query failure simulation is enabled, so widgets can demonstrate load and server query error banners with retry.
The Core Grid widget exposes a Simulate query failure toggle that forwards this option.
`listOrdersPage()` applies filters and sorting before pagination so server-paged grids receive the correct total and rows for filtered or sorted full-dataset queries.
Text filters are case-insensitive and support contains, notContains, equals, notEqual, startsWith, endsWith, blank, and notBlank.
Number filters support equality, comparison, and inRange, and date filters parse ISO strings for createdAt comparisons.
`saveOrders()` updates only the listed orders, refreshes `updatedAt`, and emits the changed orders so callers can refresh their view.

## HttpClient usage

The service reserves `protected readonly http` via `inject(HttpClient, { optional: true })`.
The optional injection lets widgets import the service without adding `provideHttpClient()`, while giving future HTTP implementations access to the client.
Each method returns `Observable<T>`, matching `HttpClient` request signatures, so a real endpoint can replace `mockResponse(...)` with `this.http.get(...)`, `this.http.patch(...)`, or `this.http.post(...)` without changing consumers.

## Widget usage

For async loading, error, and retry state in widget remotes, use `resource()` from `@angular/core` and convert the service Observable at the boundary:

```ts
import { Component, inject, resource } from "@angular/core";
import { firstValueFrom } from "rxjs";
import { OrderService } from "@order-service/order-service";

@Component({ selector: "app-orders-panel", template: "..." })
export class OrdersPanel {
    private readonly orderService = inject(OrderService);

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
For server-paged grids, inject `OrderService` into the widget and pass `(query) => this.orders.listOrdersPage(toOrderPageQuery(query))` to `GridInfiniteQueryController` from `@widget-kit/grid`; see [grid-data.md](../../../libs/widget-kit/grid/docs/grid-data.md).
For atomic edits, map `GridEditController` changes to `OrderUpdate` records and call `saveOrders()`, forwarding the widget's failure simulation option during demos.

For a simple one-shot signal without resource loading state, use `toSignal` in an injection context with an initial value:

```ts
import { toSignal } from "@angular/core/rxjs-interop";

readonly orders = toSignal(this.orderService.listOrders(), {
    initialValue: [],
});
```

The service is listed as a workspace singleton in `createSharedConfig()` in `tools/module-federation/shared.ts`, so the showcase host, widget remotes, and shared widget components share one service instance and one in-memory mock order state.
Shared widget components in `@widget-kit/*` inject `OrderService` the same way and keep transport out of component classes.

## Validation

```sh
npx nx run-many -t lint -p order-service --skip-nx-cache
npx nx run-many -t build -p order-service --skip-nx-cache
```
