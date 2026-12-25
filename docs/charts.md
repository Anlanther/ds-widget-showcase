# Charts

This guide explains how widgets render charts with Highcharts through `@widget-kit/chart`.
The decision is recorded in [ADR 0021](./adr/0021-highcharts-chart-toolkit.md).
For agent-facing rules, see [charts-instructions.md](../.github/instructions/charts-instructions.md) and the `chart-manager` skill.

## Architecture

- `@widget-kit/chart` in `libs/widget-kit/chart` owns the chart component, theme, common option rules, Highcharts module registration, date axis formatting, licensing configuration, and chart state helpers.
- Widgets render `<wk-chart>` and pass domain options only; they do not construct Highcharts charts directly.
- `@widget-kit/chart` imports Highcharts v13 ESM and registers `accessibility` and `no-data-to-display` modules once.
- Additional Highcharts modules are opt-in per widget and documented when added.
- The toolkit package and the Highcharts ESM specifiers are shared singletons in `tools/module-federation/shared.ts` so the host and remotes use one Highcharts instance.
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

## Rendering charts in widgets

- Use `<wk-chart [options]="chartOptions()" [loading]="loading()" />` from `@widget-kit/chart`.
- Provide a chart `title.text` or `accessibility.description` for screen readers.
- Give the chart host a definite height; inside a flex layout use `flex: 1 1 auto`, `align-self: stretch`, `min-inline-size: 0`, and `min-block-size: 0`.
- Keep widget SCSS to chart host sizing and layout; theme comes from `@widget-kit/chart`.
- Load data with `resource()` from `@angular/core` and `firstValueFrom(...)` in widget remotes, not `rxResource()`.
- Keep loading, error, retry, and empty states explicit; `WkChart` defers initial chart creation while loading and shows a token-styled loading overlay.
- Click or point interactions adapt to `injectInterop()` messages and `host().onAction`; chart components do not depend on widget state services.

## Common rules and theme

`WkChart` resolves options with `resolveChartOptions(widgetOptions, createDsChartTheme(...))`.

- `createDsChartPalette()` derives series colors and palette neutrals from active semantic tokens.
- `createDsChartTheme()` applies token typography, density font sizes, radii, transparent background, title and subtitle alignment, axes, grid lines, legend, tooltip, credits, data labels, series defaults, `noData`, a narrow responsive rule, and reduced-motion animation rules.
- `resolveChartOptions()` merges widget options over shared rules: scalars override, objects merge, series and color arrays replace, axes inherit shared styling, and responsive rules concatenate shared rules first.
- `WkChart` recomputes theme options when tokens, color scheme, density, or density scales change and updates the live chart.
- `DsMediaQueryService` disables animations when reduced motion is preferred.

## Licensing and credits

Highcharts credits stay enabled by default because no license is held.
`WK_CHART_LICENSE_ACTIVE = false` in `libs/widget-kit/chart/src/lib/config/wk-chart-config.ts` is the single license switch.
When a license is acquired, set it to `true` and rebuild; every chart in the host and widget remotes then hides credits.
`provideWkChartConfig({ credits: false })` remains available for runtime or host-specific overrides.
Never disable credits without a license.

## Date handling

Use `createDsChartDateTimeLabelFormatter(format)` from `@widget-kit/chart` for every datetime axis label so formatting goes through `DateService`.

## Persisted chart state

- `chartStateKey({ appId, workspaceId, widgetId, chartId })` creates placement-scoped keys.
- The payload persists series visibility, pie point visibility, and optional x-axis zoom extremes.
- `ChartStateController` restores saved state, listens to chart redraws, debounces writes, and flushes synchronously on dispose.
- State uses the generic `WidgetStateService`; showcase loads it before widgets mount and prunes it when a widget is removed.
- Multiple charts in one widget use different chart ids and separate controllers.

## Core Chart widget

`apps/widgets/core/core-chart` demonstrates the toolkit with Order flow (area), Quote volume (column), and Order mix (donut) modes.
It reuses `OrderService` and `InstrumentService`, persists the selected mode and per-mode chart state, and publishes selected chart points through interop.
The built-in `Orders` app seeds `core-chart` alongside `core-grid` in its `Orders` workspace.

## Agent guidance

- Skill: `.agents/skills/chart-manager/SKILL.md` owns Highcharts chart work.
- Instructions: `.github/instructions/charts-instructions.md` covers chart rendering, theme, licensing, date, state, accessibility, and validation rules.
- `AGENTS.md`, `.github/copilot-instructions.md`, `widget-manager`, `widget-kit-manager`, `styling-manager`, `state-management`, `test-ids-instructions.md`, `nx-instructions.md`, and `styling-instructions.md` reference the chart toolkit and chart workflow.
- `ag-dev` remains scoped to AG Grid and AG Charts; Highcharts work uses `chart-manager`.

## Documentation map

- [Chart toolkit docs](../libs/widget-kit/chart/docs/index.md)
- [Chart theming and licensing](../libs/widget-kit/chart/docs/charts-theming.md)
- [Chart state](../libs/widget-kit/chart/docs/charts-state.md)
- [Core Chart widget](../apps/widgets/core/core-chart/docs/core-chart.md)
- [ADR 0021](./adr/0021-highcharts-chart-toolkit.md)
