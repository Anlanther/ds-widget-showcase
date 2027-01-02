# Charts

This guide explains how widgets render charts with Highcharts through `@widget-kit/chart`.
The decision is recorded in [ADR 0004](./adr/0004-shared-widget-libraries-and-toolkits.md).
Detailed rendering, theme, licensing, date and state rules live in [charts-instructions.md](../.github/instructions/charts-instructions.md), the `chart-manager` skill and the [chart toolkit docs](../libs/widget-kit/chart/docs/index.md).

## Architecture

- `@widget-kit/chart` in `libs/widget-kit/chart` owns the `WkChart` component, theme, common option rules, Highcharts module registration, date axis formatting, licensing configuration and chart state helpers.
- Widgets render `<wk-chart>` and pass domain options only; they do not construct Highcharts charts directly.
- `@widget-kit/chart` imports Highcharts v13 ESM and registers `accessibility` and `no-data-to-display` once.
- Additional Highcharts modules are opt-in per chart through the `WkChart` `[modules]` input, which currently supports `more` for `highcharts/esm/highcharts-more` and `heatmap` for `highcharts/esm/modules/heatmap`; the toolkit loads them lazily and widgets never import Highcharts runtime modules.
- Highcharts Stock, Maps, and Gantt modules stay out of the toolkit while no Highcharts license is held.
- The toolkit package and Highcharts ESM specifiers are shared singletons in `tools/module-federation/shared.ts` so the host and remotes use one Highcharts instance.
- Generic UI primitives stay in `@design-system/*`; chart composition and third-party chart ownership stay in `@widget-kit/chart`.

```mermaid
graph TD
  widget["apps/widgets/<domain>/*"] --> chart["@widget-kit/chart"]
  widget --> ds["@design-system/*"]
  chart --> hc["highcharts 13 ESM"]
  chart --> tokens["@design-system/tokens"]
  chart --> ui["@design-system/ui"]
  chart --> date["@date-service/date-service"]
  chart --> state["@shared-state/shared-state"]
  chart --> shared["tools/module-federation/shared.ts"]
```

## Rendering contract

Widgets supply a pure options builder with stable series ids, give the chart host a definite height, and load data with `resource()` and `firstValueFrom(...)`.
`WkChart` applies `resolveChartOptions()` and `createDsChartTheme()` from active design tokens, handles loading overlays and chart lifecycle, and keeps animations aligned with reduced-motion preferences.
See [chart toolkit](../libs/widget-kit/chart/docs/charts.md) and [chart theming and licensing](../libs/widget-kit/chart/docs/charts-theming.md) for the component API, option merge rules and theme behavior.

## Licensing and credits

Highcharts credits stay enabled by default because no license is held.
`WK_CHART_LICENSE_ACTIVE` in `libs/widget-kit/chart/src/lib/config/wk-chart-config.ts` is the single license switch; `provideWkChartConfig({ credits: false })` provides a runtime or host-specific override.
Set the switch only when a license is active and never hide credits without one.
Only Highcharts Core modules marked for the `highcharts` product are used, including `highcharts-more` and `heatmap`; separately licensed Highcharts Stock, Maps, and Gantt modules stay excluded until a license is held.

## Date handling

Use `createDsChartDateTimeLabelFormatter(format)` from `@widget-kit/chart` for datetime axis labels so formatting goes through `DateService`.

## Persisted chart state

`chartStateKey()`, `ChartStateController` and the generic `WidgetStateService` persist series visibility, pie point visibility and x-axis zoom per placement.
See [chart state](../libs/widget-kit/chart/docs/charts-state.md) for controller lifecycle and payload rules.

## Chart Demo widget

`apps/widgets/core/data-display/chart-demo` demonstrates the toolkit with line, column, bar, pie, donut, gauge, bubble, scatter, and heatmap modes selected through a `ds-select` chart type control.
It reuses `CoreDemoService` orders and order activity plus `InstrumentService` quotes, opts into the `more` and `heatmap` modules per mode, persists the selected mode at schema version 2 and per-mode chart state, and publishes selected chart points through interop.
The seeded `core-dashboard` app places `chart-demo` alongside `core-filter` and `grid-demo` in its `typical-dashboard` workspace.

## Config Chart widget

`apps/widgets/core/data-display/config-chart` subscribes to `core.config-endpoint.v1` messages, loads the chart endpoint from `CoreDemoService`, and maps endpoint-provided chart configurations to `<wk-chart>` options.
The seeded `core-dashboard` app places `config-chart` beside `core-filter` and `config-grid` in its `config-demos` workspace.
See [Config Chart widget](../apps/widgets/core/data-display/config-chart/docs/config-chart.md).

## Documentation map

- [Chart toolkit docs](../libs/widget-kit/chart/docs/index.md)
- [Chart theming and licensing](../libs/widget-kit/chart/docs/charts-theming.md)
- [Chart state](../libs/widget-kit/chart/docs/charts-state.md)
- [Chart Demo widget](../apps/widgets/core/data-display/chart-demo/docs/chart-demo.md)
- [Config Chart widget](../apps/widgets/core/data-display/config-chart/docs/config-chart.md)
- [ADR 0004](./adr/0004-shared-widget-libraries-and-toolkits.md)
