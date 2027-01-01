# Core Chart Widget

`apps/widgets/core/data-display/core-chart` is a showcase widget remote that demonstrates the shared Highcharts toolkit from `@widget-kit/chart`.
It is exposed as `./Widget` and `./Metadata`, registered in `apps/showcase/public/module-federation.manifest.json` as `widgets_core_chart` on port `4208`, and seeded into the `core-dashboard` app beside `core-grid`.
The widget metadata is defined in [core-chart.metadata.ts](../src/app/constants/core-chart.metadata.ts).

## Layout

```text
apps/widgets/core/data-display/core-chart/
  playwright.config.ts
  tests/core-chart.spec.ts
  storybook/
    core-chart.stories.ts
    tsconfig.json
    docs/
    mocks/
  src/app/
    core-chart.{ts,html,scss}
    components/core-chart-view/core-chart-view.{ts,html,scss}
    state/core-chart.store.ts
    state/core-chart-options.ts
    models/core-chart.model.ts
    constants/core-chart.constants.ts
    constants/core-chart.metadata.ts
```

`CoreChart` is the content-only widget shell, with the `host` input, mode toolbar, error banner and Retry action, selected-point readout, dialog context readout, interop publishing, and one `CoreChartView` per mode.
`CoreChartView` renders `<wk-chart>` and owns the per-mode `ChartStateController`.
`CoreChartStore` is component-provided and owns the data resource, loading and error signals, and persisted mode.
`buildCoreChartOptions()` is a pure helper that maps widget data and mode to `WkChartOptions`.

## Modes

- **Order flow** - area chart of orders placed per day, with date buckets and labels formatted through `DateService`.
- **Quote volume** - column chart of quote volume by symbol, sorted by volume.
- **Order mix** - donut chart of orders grouped by status with legend items per slice.

Each mode has its own chart id and `ChartStateController`, so legend visibility and zoom state stay separate per mode.

## Data and state

`CoreChartStore` loads orders and quotes together with a single `resource()` and `firstValueFrom(forkJoin(...))`.
Errors surface through a danger `ds-banner` with Retry.
The selected mode persists through `PersistedWidgetState<CoreChartState>` under local key `state`.
Per-mode chart state uses `chartStateKey({ appId, workspaceId, widgetId, chartId })` and `ChartStateController` over the generic `WidgetStateService`; removing the widget prunes all snapshots for the placement.

`WkChart` defers initial chart creation while loading, so restored pie point visibility applies to real chart points after data arrives.
Point clicks publish a structured `InteropMessageType.CoreDemo` message with `core.demo.v1` payload through `injectInterop()`, emit a host `notify` action, and update a transient selected-point readout.

## Dialog context

`CoreChart` reads optional read-only context from `host().dialog?.context` without subscribing to any dialog-specific interop message type.
When dialog context carries `orderId`, `reference`, `instrumentId`, or `symbol`, the widget labels its heading readout and subtitles with the order or instrument identifiers and scopes chart data to the matching order and instrument records.
When `dialog` is absent, or when context identifiers do not match loaded data, the widget renders its normal full dataset and remains usable in workspace placements and the standalone preview.
Because dialog context is optional and the widget is content-only under host contract `2.0.0`, `core-chart` declares `hostContractRange: "^2.0.0"`; the host renders the frame and window chrome.
The host dialog behavior lives in [widget-dialogs.md](../../../../../../apps/showcase/docs/widget-dialogs.md).

## Features

- Order flow area chart, quote volume column chart, and order mix donut chart modes.
- Shared Highcharts theming, credits configuration, and design-system chart palette through `WkChart`.
- Point selection publishes a structured CoreDemo interop message, emits a notify host action, and updates a transient readout.
- Data loads through a single resource with `forkJoin` of orders and quotes, a loading chart overlay, and an error banner with Retry.
- Selected chart mode persists per placement and per-mode chart state persists through `ChartStateController`.
- Optional host dialog context scopes chart data and labels the context readout without affecting workspace placements.

## Design system components

| Package             | Class            | Selector           |
| ------------------- | ---------------- | ------------------ |
| `@design-system/ui` | `DsBanner`       | `ds-banner`        |
| `@design-system/ui` | `DsBannerAction` | `[dsBannerAction]` |
| `@design-system/ui` | `DsButton`       | `ds-button`        |

## Custom components

| Component               | Path                                                            | Purpose                                                                                        |
| ----------------------- | --------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `CoreChart`             | `src/app/core-chart.ts`                                         | Widget shell with mode toolbar, error banner, readouts, and interop adaptation.                |
| `CoreChartView`         | `src/app/components/core-chart-view/core-chart-view.ts`         | Chart view that renders `WkChart` and owns the per-mode `ChartStateController`.                |
| `CoreChartStore`        | `src/app/state/core-chart.store.ts`                             | Component-provided store for the data resource, loading and error signals, and persisted mode. |
| `buildCoreChartOptions` | `src/app/state/core-chart-options.ts`                           | Pure helper mapping mode, data, and dialog context to `WkChartOptions`.                        |
| `WkChart`               | `libs/widget-kit/chart/src/lib/chart/wk-chart.ts`               | Shared Highcharts component with design-system theme, loading overlay, and credits handling.   |
| `ChartStateController`  | `libs/widget-kit/chart/src/lib/state/chart-state.controller.ts` | Shared controller restoring and persisting chart view state.                                   |

## Storybook

Widget Storybook files live under [storybook](../storybook/) and render the real `CoreChart` with `WidgetStoryHost` from `@workspace/storybook`.
[storybook/docs](../storybook/docs/index.ts) splits the widget documentation content into section files composed by `index.ts` with `buildWidgetStoryDocs` from `@workspace/storybook`.
[storybook/mocks](../storybook/mocks/index.ts) splits story args, presets, the seeded `CORE_CHART_DIALOG_CONTEXT` fixture, fixture orders and quotes, deferred and failing service providers, and the Actions spies into concept files re-exported through `index.ts`.
[core-chart.stories.ts](../storybook/core-chart.stories.ts) surfaces the widget under `Widgets/Core/Data Display/Core Chart` with global autodocs, a `ResizableWidgetFrame` story, `WindowFrame`, `DialogContext`, `CompactFrame`, `Collapsed`, `Manageable`, `MobileViewport`, `LoadingWorkspace`, `LoadingWindow`, `LoadingPreview`, `LoadingContent`, `MockData`, `ErrorWorkspace`, `ErrorWindow`, and `ContentError` stories.
`ResizableWidgetFrame` exposes pixel `frameWidth` and `frameHeight` controls, a canvas drag-resize handle, independent `cols` and `rows` controls for the frame header size readout, and frame chrome controls so chart modes, toolbar wrapping, and chart resizing can be inspected at different frame sizes.
Host intents emitted by the widget content appear in Storybook's Actions panel through the mock `onAction` spy.
Stories import the widget directly and need no backend or Module Federation runtime; root services run in memory and widget state stays session-only.
Run `npx nx run design-system:storybook` and see [storybook.md](../../../../../../docs/storybook.md) for the shared catalog, docs addon, and validation conventions.

## Seeded placement and tests

The built-in `Orders` app's `Orders` workspace seeds both `core-grid` and `core-chart`.
Widget-local coverage lives in [tests/core-chart.spec.ts](../tests/core-chart.spec.ts) and runs with `npx nx run widgets-core-chart:e2e`.
It verifies chart rendering in all modes, Highcharts credits visibility, point selection, pie legend persistence across mode switches, and empty Highcharts console diagnostics.
Showcase coverage lives in [tests/core-chart.spec.ts](../../../../../../tests/widgets/core-chart.spec.ts) and runs with the root Playwright suite.
Widget dialog coverage in [tests/shell/widget-dialogs.spec.ts](../../../../../../tests/shell/widget-dialogs.spec.ts) verifies that a dialog-mounted `core-chart` receives order context, labels its context readout, keeps workspace channel behavior, and leaves no dialog state after close.
