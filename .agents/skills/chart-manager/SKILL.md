---
name: chart-manager
description: Creates, edits, themes, reviews, and debugs showcase widget charts built with Highcharts and @widget-kit/chart. Covers the WkChart component, design-system chart theme and palette, common option rules, Highcharts module registration, credits and licensing configuration, DateService datetime axes, persisted chart state, responsive and mobile behavior, and chart validation. Use when adding or changing widget charts, chart options, chart theming, chart state, Highcharts modules, or chart tests anywhere in apps/widgets or libs/widget-kit/chart.
---

# Chart Manager

This skill owns Highcharts chart work for showcase widgets through `@widget-kit/chart`.
The guiding principle is that widgets render `<wk-chart>`, pass domain options, and inherit shared theme, rules, state, date, accessibility, and licensing behavior from one library.

Read `AGENTS.md`, `.github/instructions/angular-instructions.md`, `.github/instructions/mobile-instructions.md`, and `.github/instructions/charts-instructions.md` first.
Read `docs/adr/0004-shared-widget-libraries-and-toolkits.md` and `libs/widget-kit/chart/docs/index.md` before changing chart APIs, theme rules, or licensing behavior.
Read `libs/widget-kit/grid/docs/index.md` only when comparing toolkit patterns; AG Grid stays owned by `ag-dev`.
Shared widget components and library placement belong to `widget-kit-manager`, styling rules to `styling-manager`, widget remotes to `widget-manager`, state ownership to `state-management`, docs and indexes to `doc-manager`, package READMEs to `readme-manager`, and decision records to `adr-creator`.
Every path is relative to the project root.

## Index

| File                                | Read when                                                                                     |
| ----------------------------------- | --------------------------------------------------------------------------------------------- |
| `references/implementing-charts.md` | Adding a chart to a widget, choosing modes, wiring state, loading, errors, and point actions. |

## 1. Identify the chart task

- Widget chart behavior: work in `apps/widgets/<domain>/<widget-group>/<name>` and use `@widget-kit/chart`; never import one widget from another.
- Shared chart API, theme, option rules, modules, credits, date formatting, or state: work in `libs/widget-kit/chart`.
- Generic chart-less UI belongs to `@design-system/*`; domain data and API calls belong to `libs/<domain>-service`.
- If the chart function needs a new shared capability, add it to `@widget-kit/chart` rather than styling around it in a widget.

## 2. Implement widget charts

Follow `.github/instructions/charts-instructions.md` for rendering, theme, date, state, accessibility and licensing rules.
Open `references/implementing-charts.md` for chart views, options builders, loading and error states, state wiring and validation hooks.
Use `<wk-chart>` from `@widget-kit/chart`; never render Highcharts directly, add a second wrapper, or style around the shared theme.
Render one chart view per mode when modes have distinct chart state so keys, controllers and restore behavior stay isolated.

## 3. Change shared chart behavior

- Highcharts integration lives in `libs/widget-kit/chart/src/lib/chart/`; `WkChart` owns chart creation, update, reflow, loading and destroy.
- Shared theme rules live in `libs/widget-kit/chart/src/lib/theme/ds-chart-theme.ts`; option merging lives in `libs/widget-kit/chart/src/lib/options/resolve-chart-options.ts`.
- Keep Highcharts modules minimal: `accessibility` and `no-data-to-display` are imported by the toolkit; add other Highcharts Core modules only for a concrete chart feature through `wk-chart-modules.ts` and the `WkChart` `[modules]` input, and update shared config with the exact module specifier. Never add separately licensed Stock, Maps, or Gantt modules while no license is held.
- Keep chart state payload types, parser and controller in `libs/widget-kit/chart/src/lib/state/`; never add chart state types to `@shared-state/shared-state`.
- Keep the package and Highcharts ESM module specifiers shared in `tools/module-federation/shared.ts`.
- Update `libs/widget-kit/chart/docs/` and `docs/charts.md` when chart APIs or rules change.

## 4. Handle credits and licensing

Highcharts credits stay enabled unless a license is active.
`WK_CHART_LICENSE_ACTIVE` in `libs/widget-kit/chart/src/lib/config/wk-chart-config.ts` is the single license switch and `provideWkChartConfig({ credits: false })` is the runtime override; follow `charts-instructions.md` for the full licensing policy.

## 5. Implement and validate charts

1. Run style lint and affected builds:

    ```sh
    npm run lint:styles
    npx nx run-many -t lint -p widget-kit-chart,widgets-<name>,showcase --skip-nx-cache
    npx nx run-many -t build -p widget-kit-chart,widgets-<name>,showcase --skip-nx-cache
    ```

2. Run widget-local and showcase tests that cover charts:

    ```sh
    npx nx run widgets-<name>:e2e
    npx playwright test tests/widgets/<chart-spec>.spec.ts
    ```

3. Treat Highcharts console errors and warnings as test failures.
4. Verify in showcase and standalone preview:
    - every mode renders chart SVG and readable titles and descriptions
    - point or legend interactions work and persisted state restores after reload and remount
    - token libraries, light and dark schemes, and `sm`, `md`, and `lg` density update chart colors and typography
    - chart reflows after Gridster or sidebar resizing
    - keyboard accessibility, reduced motion, coarse pointer, and 320px width hold
    - credits appear while no license is active
5. Update docs with `doc-manager`, package and widget READMEs with `readme-manager`, and the ADR when the decision changes.
6. Run `showcase-rubric` when the chart change completes a widget or shared chart change, and include its scores and core or owner requests in the report.

## 6. Report

- Skill or toolkit placement and chart API, theme, option, or state changes.
- Widget files and test IDs added or changed.
- Highcharts modules and shared config updates.
- Licensing or credits behavior changes.
- Validation run and any visual, theme, mobile, or persistence checks not run.
