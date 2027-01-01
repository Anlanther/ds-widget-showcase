# Charts

This guide explains how widgets render charts with Highcharts through `@widget-kit/chart`.
The decision is recorded in [ADR 0004](./adr/0004-shared-widget-libraries-and-toolkits.md).
Detailed rendering, theme, licensing, date and state rules live in [charts-instructions.md](../.github/instructions/charts-instructions.md), the `chart-manager` skill and the [chart toolkit docs](../libs/widget-kit/chart/docs/index.md).

## Architecture

- `@widget-kit/chart` in `libs/widget-kit/chart` owns the `WkChart` component, theme, common option rules, Highcharts module registration, date axis formatting, licensing configuration and chart state helpers.
- Widgets render `<wk-chart>` and pass domain options only; they do not construct Highcharts charts directly.
- `@widget-kit/chart` imports Highcharts v13 ESM and registers `accessibility` and `no-data-to-display` once.
- Additional Highcharts modules are opt-in per widget and documented when added.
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

## Date handling

Use `createDsChartDateTimeLabelFormatter(format)` from `@widget-kit/chart` for datetime axis labels so formatting goes through `DateService`.

## Persisted chart state

`chartStateKey()`, `ChartStateController` and the generic `WidgetStateService` persist series visibility, pie point visibility and x-axis zoom per placement.
See [chart state](../libs/widget-kit/chart/docs/charts-state.md) for controller lifecycle and payload rules.

## Core Chart widget

`apps/widgets/core/data-display/core-chart` demonstrates the toolkit with Order flow (area), Quote volume (column) and Order mix (donut) modes.
It reuses `CoreDemoService` and `InstrumentService`, persists the selected mode and per-mode chart state, and publishes selected chart points through interop.
The seeded `core-dashboard` app places `core-chart` alongside `core-filter` and `core-grid` in its `typical-dashboard` workspace.

## Documentation map

- [Chart toolkit docs](../libs/widget-kit/chart/docs/index.md)
- [Chart theming and licensing](../libs/widget-kit/chart/docs/charts-theming.md)
- [Chart state](../libs/widget-kit/chart/docs/charts-state.md)
- [Core Chart widget](../apps/widgets/core/data-display/core-chart/docs/core-chart.md)
- [ADR 0004](./adr/0004-shared-widget-libraries-and-toolkits.md)
