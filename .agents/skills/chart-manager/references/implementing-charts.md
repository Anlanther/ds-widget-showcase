# Implementing Charts in Widgets

This reference covers a typical widget chart implementation with `@widget-kit/chart`.

## Component shape

- Keep the widget shell in `src/app/<name>.{ts,html,scss}` and create a widget-local chart view under `src/app/components/<chart-view>/` when a widget has multiple chart modes or needs isolated chart state.
- The chart view renders `<wk-chart>`, computes `WkChartOptions` from store data, and owns its `ChartStateController`.
- The view emits point selections as an `output()`, and the widget shell adapts them to `injectInterop()` and `host().onAction`.
- Keep `WkChart` out of store code; stores own data, mode, and persisted widget state.

## Options builder

- Put pure option builders in `src/app/state/<name>-options.ts`.
- Use `WkChartOptions` from `@widget-kit/chart` and set only chart-specific options: `title`, `subtitle`, `accessibility`, axes, `series`, `tooltip`, `plotOptions` interactions, and per-chart legend on/off.
- Give every series a stable `id` for persisted visibility.
- Do not set palette colors, typography, radii, grid lines, tooltips, or credits; the toolkit theme supplies them.
- Point click handlers may be passed from the view into the builder, but avoid inline data with functions when the same options can be built from signals and recomputed cleanly.

## Loading, error, and empty states

- Use `resource()` from `@angular/core` with `firstValueFrom(...)` and pass its `isLoading` signal to `[loading]` on `<wk-chart>`.
- `WkChart` shows the loading overlay and defers initial chart creation while loading, so state restoration applies after real series and pie points exist.
- Show service errors with `ds-banner` and a Retry action calling `resource.reload()`.
- Let empty series produce Highcharts `noData` text; do not fake a chart with placeholder values.

## State wiring

- Build one chart id per mode or chart instance and compute the key with `chartStateKey({ appId, workspaceId, widgetId, chartId })`.
- On `(chartInstance)` create `ChartStateController`, call `restore(widgetStateService.stateFor(key))`, and store the controller.
- Dispose the controller in `DestroyRef.onDestroy` so pending writes flush before chart destruction.
- Keep mode selection in `PersistedWidgetState` under a widget-local key such as `state`, separate from per-chart interaction snapshots.

## Validation hooks

- Add `data-test="<widget>-root"` on the widget host and meaningful test IDs for mode controls and toggle options, error banner, Retry, and selected-point readout.
- The shared component exposes `wkchart-root` and `wkchart-loading`.
- Tests should assert Highcharts SVG presence, chart titles, mode switching, point or legend interactions, persisted state after switching or reload, and no console diagnostics.
