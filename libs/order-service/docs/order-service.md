# Order Service

`order-service` (`@order-service/order-service`) provides a shared Angular service for querying and mocking order data in widgets and shared widget components.
The service imports and optionally injects `HttpClient` from `@angular/common/http`, so widgets and shared widget components can consume the mock data without registering an HTTP provider.
Its methods return cold RxJS `Observable`s that emit local fixture data after a random 1 to 3 second delay until backend endpoints are wired.

## Public API

Models exported from `@order-service/order-service`:

- `Order` - order identity, instrument reference, side, type, status, quantities, prices, account, owner, and timestamps.
- `OrderSide` - `"buy"` or `"sell"`.
- `OrderType` - `"market"`, `"limit"`, or `"stop"`.
- `OrderStatus` - `"open"`, `"partiallyFilled"`, `"filled"`, `"cancelled"`, or `"rejected"`.
- `OrderQuery` - optional search, side, status, instrument, account, and owner filters.
- `OrderStatusUpdate` - status, filled quantity, and average fill price updates.

`OrderService` (`@Service()` singleton):

- `orders` - readonly signal of the current in-memory order list.
- `activeOrders` - computed signal of open and partially filled orders.
- `listOrders(query?)` - returns an Observable that emits orders matching the query after the mock delay.
- `getOrder(orderId)` - returns an Observable that emits a matching order or `undefined`.
- `searchOrders(term)` - returns an Observable that emits orders matching the reference, instrument, owner, or account text.
- `updateOrderStatus(orderId, update)` - updates the in-memory order and emits the updated order, erroring when the order does not exist.
- `cancelOrder(orderId)` - updates the order status to `"cancelled"` and emits the updated order.
- `resetOrders()` - restores the in-memory state to the mock fixtures.

## HttpClient usage

The service reserves `protected readonly http` via `inject(HttpClient, { optional: true })`.
The optional injection lets widgets import the service without adding `provideHttpClient()`, while giving future HTTP implementations access to the client.
Each method returns `Observable<T>`, matching `HttpClient` request signatures, so a real endpoint can replace `mockResponse(...)` with `this.http.get(...)`, `this.http.patch(...)`, or `this.http.post(...)` without changing consumers.

## Widget usage

For async loading, error, and retry state, wrap the Observable methods with `rxResource`:

```ts
import { Service, inject } from "@angular/core";
import { rxResource } from "@angular/core/rxjs-interop";
import { OrderService } from "@order-service/order-service";

@Service()
export class OrdersPanelState {
    private readonly orderService = inject(OrderService);

    readonly recentOrders = rxResource({
        stream: () => this.orderService.listOrders({ status: "open" }),
    });

    reload(): void {
        this.recentOrders.reload();
    }
}
```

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
