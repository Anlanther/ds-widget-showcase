# Chart State

Chart interaction state persists per widget placement through the generic `WidgetStateService` and follows the same ownership model as grid state.

## Keys

`chartStateKey({ appId, workspaceId, widgetId, chartId })` builds a placement-scoped key from widget identity and a widget-local chart id.
Multiple charts in one widget use different `chartId` values.
Removing a widget prunes all keys under its placement prefix through showcase's `WidgetStateStore`.

## Payload

The persisted payload contains:

- `seriesVisibility` - hidden series keyed by series `id`, then series `name`, then index.
- `pointVisibility` - hidden pie or point-based slices keyed by series key and point `id`, `name`, or `category`.
- `xAxis` - optional `{ min, max }` user x-axis zoom extremes.

Payload helpers validate the schema version, filter booleans, and reject non-finite axis values.
Do not add chart state types to `@shared-state/shared-state`; keep them with the chart toolkit.

## Controller

```ts
import {
    ChartStateController,
    chartStateKey,
    type WkChartInstance,
} from "@widget-kit/chart";

function bindChart(
    chart: WkChartInstance,
    widgetStateService: WidgetStateService,
    host: WidgetHostInputs,
): ChartStateController {
    const key = chartStateKey({
        appId: host.appId,
        workspaceId: host.workspaceId,
        widgetId: host.widgetId,
        chartId: "orders-flow",
    });
    const controller = new ChartStateController({
        chart,
        key,
        widgetStateService,
    });
    controller.restore(widgetStateService.stateFor(key));
    return controller;
}
```

`ChartStateController` restores visibility and zoom, listens for chart redraws, debounces writes, and flushes pending state synchronously on `dispose()`.
Call `dispose()` from widget or child component cleanup and render the chart only after data is available or defer creation while loading so restored pie point visibility can be applied to real points.
`WkChart` defers initial chart creation while `loading` is true for this reason.
