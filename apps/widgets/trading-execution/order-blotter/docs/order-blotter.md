# Order Blotter

`order-blotter` is the example widget of the `order-execution` project under `trading-execution`.
It loads mock orders from `@order-service/order-service` with `resource()` and `firstValueFrom(...)`, shows execution summary counts, and renders the orders in the shared design-system table.

## Behavior

- The widget loads the full mock order set from `OrderService.listOrders()` and keeps no persisted state.
- Summary counts cover open, partially filled, filled, cancelled and rejected orders.
- The table shows reference, instrument, side, type, status, quantity, filled quantity and limit or market price.
- Loading, error, retry and empty states are explicit and do not block other placements.
- The widget owns no interop channels and publishes or subscribes to no messages.

## Test IDs

`ordblot-root`, `ordblot-summary`, `ordblot-table`, `ordblot-loading`, `ordblot-error`, `ordblot-retry`, `ordblot-ref-<orderId>`, `ordblot-inst-<orderId>`, `ordblot-side-<orderId>` and `ordblot-status-<orderId>`.

## Key paths

- `src/app/order-blotter.ts` - component, order resource, summary and row mapping.
- `src/app/order-blotter.html` - framed widget template, summary, table and states.
- `src/app/order-blotter.scss` - minimal layout composition using design-system mixins.
- `src/app/constants/order-blotter.constants.ts` - table columns, status labels, status variants and type labels.
- `src/app/constants/order-blotter.metadata.ts` - widget metadata and capabilities.
- `src/app/models/order-blotter.model.ts` - summary and table row models.
