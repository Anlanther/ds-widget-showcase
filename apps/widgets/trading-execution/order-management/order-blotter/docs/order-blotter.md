# Order Blotter

`order-blotter` is the example widget of the `order-execution` project under `trading-execution`.
It loads mock orders from `@order-service/order-service` with `resource()` and `firstValueFrom(...)`, shows execution summary counts, and renders the orders in the shared design-system table.

## Behavior

- The widget loads the full mock order set from `OrderService.listOrders()` and keeps no persisted state.
- Summary counts cover open, partially filled, filled, cancelled and rejected orders.
- The table shows reference, instrument, side, type, status, quantity, filled quantity and limit or market price.
- Loading, error, retry and empty states are explicit and do not block other placements.
- The widget owns no interop channels and publishes or subscribes to no messages.

## Storybook

Widget Storybook files live under [storybook](../storybook/) and render the real `OrderBlotter` with `WidgetStoryHost` from `@workspace/storybook`.
[order-blotter.mocks.ts](../storybook/order-blotter.mocks.ts) owns Order Blotter story args, frame presets, and the `order-blotter.host.onAction` Actions spy.
[order-blotter.stories.ts](../storybook/order-blotter.stories.ts) surfaces the widget under `Widgets/Trading Execution/Order Management/Order Blotter` with global autodocs, a `ResizableWidgetFrame` story, `WindowFrame`, `CompactFrame`, `Collapsed`, `Manageable`, and `MobileViewport` stories.
`ResizableWidgetFrame` exposes pixel `frameWidth` and `frameHeight` controls, a canvas drag-resize handle, independent `cols` and `rows` controls for the frame header size readout, and frame chrome controls so summary wrapping, table horizontal overflow, and internal scrolling can be inspected at different frame sizes.
Host intents emitted by the widget content appear in Storybook's Actions panel through the mock `onAction` spy.
Stories import the widget directly and need no backend or Module Federation runtime; the mock order service runs in memory and the table loads its order rows after the simulated response delay.
Run `npx nx run design-system:storybook` and see [storybook.md](../../../../../../docs/storybook.md) for the shared catalog, docs addon, and validation conventions.

## Test IDs

`ordblot-root`, `ordblot-summary`, `ordblot-table`, `ordblot-loading`, `ordblot-error`, `ordblot-retry`, `ordblot-ref-<orderId>`, `ordblot-inst-<orderId>`, `ordblot-side-<orderId>` and `ordblot-status-<orderId>`.

## Key paths

- `src/app/order-blotter.ts` - component, order resource, summary and row mapping.
- `src/app/order-blotter.html` - framed widget template, summary, table and states.
- `src/app/order-blotter.scss` - minimal layout composition using design-system mixins.
- `src/app/constants/order-blotter.constants.ts` - table columns, status labels, status variants and type labels.
- `src/app/constants/order-blotter.metadata.ts` - widget metadata and capabilities.
- `src/app/models/order-blotter.model.ts` - summary and table row models.
