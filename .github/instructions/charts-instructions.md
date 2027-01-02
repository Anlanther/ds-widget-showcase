# Charts Instructions

Applies to widget charts, chart options, chart theming, chart state, Highcharts modules, and chart tests in `apps/widgets` and `libs/widget-kit/chart`.

## Rendering and imports

- Render charts with `<wk-chart>` from `@widget-kit/chart`; do not construct Highcharts charts or import Highcharts runtime modules directly in widgets.
- Use `WkChartOptions` and `WkChartInstance` exported from `@widget-kit/chart` instead of importing Highcharts types in widget code.
- Do not add a second chart wrapper, chart directive, or global Highcharts setup.
- Keep Highcharts module imports inside `libs/widget-kit/chart`; widgets opt into extra modules through the `WkChart` `[modules]` input (`more` for gauge and bubble, `heatmap` for heatmap) instead of importing Highcharts modules directly.
- Add every opt-in module and its exact ESM specifier to `libs/widget-kit/chart/src/lib/chart/wk-chart-modules.ts` and `createSharedConfig()`.
- Import only the modules a chart needs; do not register a global Highcharts module bundle.
- Put widget chart options in a pure builder under `src/app/state/` and give each series a stable `id`.

## Theme and common rules

- Let `WkChart` resolve options with `resolveChartOptions()` and `createDsChartTheme()`; do not set palette colors, font families, radii, grid lines, tooltips, legends, or credits in widget options unless a widget intentionally overrides a documented domain behavior.
- Use semantic design tokens and `createDsChartTheme()` for shared chart styling; keep reusable chart styling in `libs/widget-kit/chart`, not in widget SCSS or `::ng-deep`.
- Keep widget SCSS to chart host sizing and layout and give chart hosts a definite height.
- Disable chart animations through the toolkit reduced-motion support; do not add separate motion media queries for charts.

## Credits and licensing

- Keep Highcharts credits enabled by default; do not disable them without a license.
- `WK_CHART_LICENSE_ACTIVE` in `libs/widget-kit/chart/src/lib/config/wk-chart-config.ts` is the single license switch; flip it to `true` and rebuild when a license is acquired, or use `provideWkChartConfig({ credits: false })` for a runtime override.
- Only use Highcharts Core modules marked for the `highcharts` product while no license is held; do not add Highcharts Stock, Maps, or Gantt modules.
- Never add a runtime license key mechanism; Highcharts v13 does not use one.
- Never remove, hide, or restyle credits to be unreadable in widget SCSS.

## Data, dates, and state

- Load chart data with `resource()` from `@angular/core` and `firstValueFrom(...)` in widget remotes; do not use `rxResource()`.
- Keep loading, error, retry, and empty states explicit; pass the loading signal to `[loading]` on `<wk-chart>`.
- Format datetime axis labels with `createDsChartDateTimeLabelFormatter()` backed by `DateService`.
- Persist series visibility, pie point visibility, and x-axis zoom with `chartStateKey()` and `ChartStateController` over generic `WidgetStateService`; do not add chart state types to `@shared-state/shared-state` or use `localStorage`.
- Restore chart state after chart creation, dispose controllers on view destroy, and use one chart id per chart or mode.

## Accessibility and responsive behavior

- Provide a chart `title.text` or `accessibility.description` for every chart.
- Keep the toolkit accessibility module enabled and the shared theme's accessibility options intact.
- Verify keyboard accessibility, reduced motion, coarse pointer, portrait and landscape mobile widths, and 320px width with no horizontal overflow.
- Verify chart reflow after Gridster and sidebar resizing and keep chart controls and selected-point readouts visible at narrow widths.

## Verification

- Run `npm run lint:styles`, affected `npx nx run-many -t lint`, and `npx nx run-many -t build` for `widget-kit-chart`, affected widgets, and `showcase`.
- Run `npx nx run widgets-<name>:e2e` and affected root Playwright specs.
- Treat Highcharts console errors and warnings as test failures.
- Verify token libraries, light and dark schemes, `sm`/`md`/`lg` density, credits default visibility, and persisted state after reload and widget remount.
