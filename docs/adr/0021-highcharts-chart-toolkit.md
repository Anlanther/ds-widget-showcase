# ADR 0021: Highcharts Chart Toolkit

## Status

Accepted

## Date

2026-12-23

## Scope

- `widget-kit`
- `widgets`
- `showcase`
- `highcharts`
- `agent-guidance`

## Context

Widgets had no shared chart capability, and adding charts widget by widget would duplicate theme values, chart option setup, resize handling, accessibility, date formatting, persisted view state, and licensing configuration.
Charts must follow the active design-system token library, light and dark color scheme, and density scale without per-widget rebuild logic.
AG Grid uses a composable toolkit in `@widget-kit/grid`, but the requested chart abstraction is a reusable chart component that any widget can render while shared rules still apply at scale.
Highcharts was chosen as the charting engine.
No Highcharts license is held at the moment, so credits must remain visible by default while a licensed configuration stays a single easy change.
Highcharts v13 ships ESM entry points and a palette system driven by CSS custom properties, which makes design-system palette integration practical.
Chart state such as hidden series, hidden pie slices, and x-axis zoom should persist per widget placement through the existing generic widget state store.
The chart toolkit and Highcharts must be shared singletons so the host and multiple widget remotes do not register duplicate Highcharts modules or duplicate chart CSS and palette state.

## Decision

### Shared chart library

- Add `libs/widget-kit/chart` packaged as `@widget-kit/chart` with tags `scope:widgets` and `type:widget-lib`.
- Register `@widget-kit/chart`, `highcharts`, `highcharts/esm/highcharts`, `highcharts/esm/modules/accessibility`, and `highcharts/esm/modules/no-data-to-display` in `createSharedConfig()`.
- Import Highcharts v13 ESM directly inside the toolkit instead of using `highcharts-angular`, so the toolkit owns lifecycle, updates, resize, theme refresh, accessibility, and cleanup.
- Import only the shared Highcharts modules required by every chart: `accessibility` and `no-data-to-display`.
- Keep additional Highcharts modules opt-in per widget and document them in the chart skill and instructions.

### `WkChart` component and common rules

- Expose `wk-chart` as the shared chart component with required `options` typed as `WkChartOptions`, optional `loading`, and a `chartInstance` output.
- Defer initial chart creation while `loading` is true so persisted state is restored after real series data exists.
- Update the live chart when widget options or resolved design-system theme change, destroy it on component destroy, and reflow it with `ResizeObserver`.
- Build the chart palette from semantic tokens: `primary`, `accent`, `info`, `success`, `warning`, `danger`, plus background, neutral, highlight, positive, and negative colors.
- Use the active resolved tokens for both light and dark palette entries so token library and color scheme changes update deterministically through `DsDesignSystemService`.
- Build shared theme rules with `createDsChartTheme()` for typography, density-aware font sizes, titles, subtitles, axes, grid lines, legends, tooltips, credits, data labels, radii, series defaults, `noData`, narrow responsive behavior, and reduced motion.
- Merge rules beneath widget options with `resolveChartOptions()`: scalars override, objects merge, series and color arrays replace, axis objects and arrays inherit shared styling, and responsive rules concatenate shared rules first.
- Disable chart animations through `DsMediaQueryService` when reduced motion is preferred.
- Reflow with `ResizeObserver` and give chart hosts a definite height from the widget.

### Credits and licensing

- Keep Highcharts credits enabled by default with token-styled text while no license is held.
- Export `WK_CHART_LICENSE_ACTIVE = false` as the single source for the license state in `libs/widget-kit/chart/src/lib/config/wk-chart-config.ts`.
- When a Highcharts license is acquired, set `WK_CHART_LICENSE_ACTIVE = true` and rebuild, or override credits through `provideWkChartConfig({ credits: false })`.
- Document that Highcharts v13 has no runtime license key and that disabling credits is the licensed configuration.

### Date handling and persisted chart state

- Export `createDsChartDateTimeLabelFormatter()` backed by `DateService` and require it for datetime axis labels so chart dates follow workspace date rules.
- Export `chartStateKey({ appId, workspaceId, widgetId, chartId })`, payload helpers, and `ChartStateController`.
- Persist series visibility, pie point visibility, and x-axis zoom extremes through the generic `WidgetStateService`; do not add chart state types to `@shared-state/shared-state`.
- Restore saved state after chart creation, debounce writes on redraw, and flush and dispose synchronously when a chart view is destroyed.

### Core Chart widget and Orders placement

- Add `apps/widgets/core/data-display/core-chart` (`widgets-core-chart`) exposing `./Widget` and `./Metadata` on port `4208`.
- Reuse `OrderService` and `InstrumentService` and load data with `resource()` from `@angular/core` and `firstValueFrom()`.
- Provide three modes: order flow as an area chart, quote volume as a column chart, and order mix as a donut chart.
- Persist the selected mode with `PersistedWidgetState<CoreChartState>` and keep per-mode chart state through `chartStateKey()` and `ChartStateController`.
- Publish a typed `InteropMessageType.Info` message and host `notify` action when a chart point is selected.
- Seed `core-chart` into the existing built-in `Orders` app workspace alongside `core-grid` rather than creating a separate Charts app.
- Update Orders and workbench tests and visual expectations affected by the second seeded widget.

### Agent guidance

- Add `.agents/skills/chart-manager/SKILL.md` owning Highcharts and `WkChart` chart work.
- Add `.github/instructions/charts-instructions.md` for scoped chart editing rules.
- Add the chart decision to `AGENTS.md`, add `charts-instructions.md` to `.github/copilot-instructions.md`, and update `widget-manager`, `widget-kit-manager`, `styling-manager`, `state-management`, `test-ids-instructions.md`, `nx-instructions.md`, and `styling-instructions.md`.
- Leave the locked external `ag-dev` skill scoped to AG Grid and AG Charts; Highcharts work uses `chart-manager`.

## Consequences

### Positive

- Every widget gets the same token-driven chart theme, option rules, accessibility defaults, resize behavior, date handling, and state persistence from one library.
- Design-system token library, color scheme, and density changes update live charts without remote-specific code.
- Highcharts modules and chart code are shared across the host and remotes, avoiding duplicate module registration and duplicated bundle code.
- Keeping credits enabled by default avoids a licensing violation, and the single `WK_CHART_LICENSE_ACTIVE` switch makes a future license change straightforward.
- Chart work has explicit skill and instruction routing instead of relying on general Angular or AG Grid guidance.

### Negative

- Highcharts adds a large third-party dependency to remotes that render charts, and additional Highcharts modules must be imported deliberately.
- The chart toolkit takes ownership of theme values and option merging, so new design tokens or chart types require extending `@widget-kit/chart` rather than styling ad hoc.
- Persisted chart state supports series and pie point visibility plus x-axis zoom only; other Highcharts interactions require extending the payload and controller.
- The Orders workspace now has two seeded widgets, so workspace layout and visual checks must account for both.

### Neutral

- Chart docs live in `libs/widget-kit/chart/docs/`, with a root cross-package guide in `docs/charts.md`.
- `core-chart` uses existing mock services, so no new service library is required.
- Highcharts credits remain visible until a license is acquired.

## Rejected alternatives

- **AG Charts** - a natural companion to AG Grid, but the user explicitly requested Highcharts and AG Charts would add another AG product and licensing surface.
- **Chart.js or ECharts** - capable and permissively licensed, but rejected because Highcharts was requested.
- **Direct Highcharts usage in each widget** - rejected because every widget would repeat theme, responsive, accessibility, date, state, and credits rules, and would drift as tokens change.
- **A toolkit of helpers without a shared component, mirroring `@widget-kit/grid` exactly** - rejected because the requested abstraction is a chart component, and Highcharts lifecycle, resize, theme updates, and cleanup are best owned by one component; the toolkit still exports pure theme, option, date, and state APIs.
- **`highcharts-angular`** - rejected because it adds a wrapper dependency and provider/async module setup while the toolkit still needs its own theme, rules, state, and license configuration; direct ESM integration is smaller and gives full lifecycle control.
- **Disabling Highcharts credits by default** - rejected because no license is held; credits stay enabled until a license is purchased.
- **Adding a separate seeded Charts app** - rejected in favour of placing `core-chart` in the existing Orders workspace beside `core-grid`, which already demonstrates order data.
- **Putting chart state or chart models in `@shared-state/shared-state`** - rejected because chart state types are widget/toolkit concerns and belong with `@widget-kit/chart` over the generic widget state service.

## References

- [Charts guide](../charts.md)
- [Shared widget components](../shared-widget-components.md)
- [Chart toolkit docs](../../libs/widget-kit/chart/docs/index.md)
- [Chart toolkit theming](../../libs/widget-kit/chart/docs/charts-theming.md)
- [Chart toolkit state](../../libs/widget-kit/chart/docs/charts-state.md)
- [Core Chart widget](../../apps/widgets/core/data-display/core-chart/docs/core-chart.md)
- [ADR 0006](./0006-shared-widget-libraries-and-grid-toolkit.md)
- [ADR 0017](./0017-generic-widget-state-persistence.md)
- [Chart manager skill](../../.agents/skills/chart-manager/SKILL.md)
- [Charts instructions](../../.github/instructions/charts-instructions.md)
