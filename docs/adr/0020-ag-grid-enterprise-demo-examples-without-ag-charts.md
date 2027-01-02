# ADR 0020: AG Grid Enterprise Demo Examples Without AG Charts

## Status

Accepted

## Date

2027-01-02

## Scope

- `widget`
- `showcase`
- `widget-kit`
- `services`
- `decision-record`

## Context

The `grid-demo` widget needs Finance, HR, Inventory, and Performance examples ported from the AG Grid reference demos.
Those references use AG Grid Enterprise features and AG Charts for sparklines and integrated charts.
The workspace previously used AG Grid Community only and has no AG Grid Enterprise licence key available yet.
AG Charts must not be used in this workspace, including its optional dependency packages.

## Decision

- Adopt `ag-grid-enterprise@36.3.0` as a shared singleton and keep `ag-grid-community@36.3.0` and `ag-grid-angular@36.3.0`.
- Never import, register, configure, or bundle `ag-charts-*`, `IntegratedChartsModule`, or `SparklinesModule`.
- Initialize Enterprise licences through `initializeGridEnterpriseLicense()` from `@widget-kit/grid`, reading `AG_GRID_LICENSE_KEY` at build time only when non-empty and safe in Storybook/Vite.
- Run Enterprise examples in trial mode without a key; the widget-local test helper allows only the exact licence diagnostic while all other AG Grid errors and warnings fail tests.
- Replace AG Grid sparklines with a shared lightweight token-based SVG `WkSparklineCellRenderer`.
- Replace AG Grid integrated charts with a Highcharts chart panel through `@widget-kit/chart` using the design-system chart theme and credits configuration.
- Load all example data through `CoreDemoService` with cold Observables, random 1 to 3 second latency, failure simulation, chunked performance generation, fixture factories, and `resetDemoData()`.
- Apply project practices instead of reference demo literals: design-system controls and tokens, no third-party image or flag assets, no demo theme pickers or URL state, local-only HR and inventory edits, and responsive large-dataset caps.

## Alternatives considered

- **Install AG Charts Enterprise for full reference parity** - rejected because AG Charts must not be used in this workspace.
- **Use Community-only substitutes for all Enterprise features** - rejected because the examples target full feature parity for non-AG-Charts Enterprise capabilities.
- **Hand-roll sparklines with Highcharts in every cell** - rejected because of per-cell render cost and chart credits; a lightweight SVG cell renderer is used instead.
- **Put demo fixtures in the widget** - rejected in favor of extending the shared mock service contract and fixture factories.

## Consequences

- The widget demonstrates AG Grid Enterprise features without AG Charts; sparklines and charts use design-system-compatible token and Highcharts approaches.
- Enterprise trials show a watermark and licence console diagnostic until `AG_GRID_LICENSE_KEY` is provided.
- AG Charts optional packages may be present in the install tree but are not imported or bundled.

## References

- [Grid toolkit docs](../../libs/widget-kit/grid/docs/grid.md)
- [Grid Demo docs](../../apps/widgets/core/data-display/grid-demo/docs/grid-demo.md)
- [Core Demo Service docs](../../libs/core-demo-service/docs/core-demo-service.md)
