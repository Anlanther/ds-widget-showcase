# Chart Demo Widget

`apps/widgets/core/data-display/chart-demo` is a showcase widget remote that demonstrates the shared Highcharts toolkit from `@widget-kit/chart`.
It is exposed as `./Widget` and `./Metadata`, registered in `apps/showcase/public/module-federation.manifest.json` as `widgets_chart_demo` on port `4208`, and seeded into the `core-dashboard` app beside `grid-demo`.
The widget metadata is defined in [chart-demo.metadata.ts](../src/app/constants/chart-demo.metadata.ts).

## Layout

```text
apps/widgets/core/data-display/chart-demo/
  playwright.config.ts
  tests/chart-demo.spec.ts
  tests/chart-demo-report-wizard.spec.ts
  storybook/
    chart-demo.stories.ts
    tsconfig.json
    docs/
    mocks/
  src/app/
    chart-demo.{ts,html,scss}
    components/chart-demo-view/chart-demo-view.{ts,html,scss}
    components/chart-demo-schedule-report-dialog/chart-demo-schedule-report-dialog.{ts,html}
    state/chart-demo.store.ts
    state/chart-demo-options.ts
    state/options/
    utils/
    models/chart-demo.model.ts
    constants/chart-demo.constants.ts
    constants/chart-demo-report.constants.ts
    constants/chart-demo.metadata.ts
```

`ChartDemo` is the content-only widget shell, with the `host` input, chart type `ds-select` selector, Schedule report action, error banner and Retry action, report success banner, selected-point readout, dialog context readout, interop publishing, the conditional `ChartDemoScheduleReportDialog`, and one `ChartDemoView` per mode.
`ChartDemoView` renders `<wk-chart>` with the mode's opt-in Highcharts modules and owns the per-mode `ChartStateController`.
`ChartDemoStore` is component-provided and owns the data resource, loading and error signals, and persisted mode.
`buildChartDemoOptions()` is a pure dispatcher that maps widget data and mode to `WkChartOptions` through chart-family builders under `src/app/state/options/`.
Pure context scoping, data shaping, and point interaction helpers live under `src/app/utils/`.

## Modes

- **Line** - line chart of orders placed per day, with date buckets and labels formatted through `DateService`.
- **Column** - column chart of quote volume by symbol, sorted by volume.
- **Bar** - horizontal bar chart of order count by account.
- **Pie** - pie chart of orders by side with legend items per slice.
- **Donut** - donut chart of orders grouped by status with legend items per slice.
- **Gauge** - gauge chart of order fill rate from filled quantity against total quantity.
- **Bubble** - bubble chart of quote change percent, volume, and bid/ask spread.
- **Scatter** - scatter plot of quote change percent against volume.
- **Heatmap** - heatmap of order activity by weekday and trading session, using the opt-in heatmap module.

Each mode has its own chart id and `ChartStateController`, so legend visibility, point visibility, and zoom state stay separate per mode.
The mode order lives in `CHART_DEMO_MODES`; labels, chart ids, and opt-in modules are derived from the same constants.

## Data and state

`ChartDemoStore` loads orders, quotes, and order activity together with a single `resource()` and `firstValueFrom(forkJoin(...))`.
Orders and order activity come from `CoreDemoService`; quotes come from `InstrumentService`.
Errors surface through a danger `ds-banner` with Retry.
The selected mode persists through `PersistedWidgetState<ChartDemoState>` under local key `state` at schema version 2, with `line` as the default mode.
Per-mode chart state uses `chartStateKey({ appId, workspaceId, widgetId, chartId })` and `ChartStateController` over the generic `WidgetStateService`; removing the widget prunes all snapshots for the placement.

`WkChart` defers initial chart creation while loading or while opt-in modules load, so restored pie point visibility applies to real chart points after data arrives.
`WkChart` loads `highcharts/esm/highcharts-more` for gauge and bubble and `highcharts/esm/modules/heatmap` for heatmap through its `[modules]` input; widgets do not import Highcharts runtime modules.
Point clicks publish a structured `InteropMessageType.CoreDemo` message with `core.demo.v1` payload through `injectInterop()`, emit a host `notify` action, and update a transient selected-point readout.

## Dialog context

`ChartDemo` reads optional read-only context from `host().dialog?.context` without subscribing to any dialog-specific interop message type.
When dialog context carries `orderId`, `reference`, `instrumentId`, or `symbol`, the widget labels its heading readout and subtitles with the order or instrument identifiers and scopes order and quote derived chart modes to the matching order and instrument records.
The order activity heatmap uses the full activity dataset because weekday and session cells are not keyed by order or instrument identifiers.
When `dialog` is absent, or when context identifiers do not match loaded data, the widget renders its normal full dataset and remains usable in workspace placements and the standalone preview.
Because dialog context is optional and the widget is content-only under host contract `2.0.0`, `chart-demo` declares `hostContractRange: "^2.0.0"`; the host renders the frame and window chrome.
The host dialog behavior lives in [widget-dialogs.md](../../../../../../apps/showcase/docs/widget-dialogs.md).

## Report wizard

The toolbar Schedule report button opens `ChartDemoScheduleReportDialog`, a `wk-stepper-dialog` mounted with `@if` so each open starts with fresh state.
It submits for the currently selected chart mode and passes the optional dialog context and quote symbols from the widget.
The five steps use Signal Forms validation, `WkStepperFlow` gating, and conditional step content:

- **Report** - report name and format radio group; PDF adds orientation and include-data-table controls, PNG adds resolution and include-data-table controls, and CSV adds a delimiter select.
- **Scope** - optional range `ds-datepicker` plus chart-family controls: order modes show statuses, sides, and a gauge target slider for gauge; quote modes show symbols and a minimum volume input for bubble and scatter; the heatmap shows weekdays and sessions.
- **Delivery** - recipients load from `CoreDemoService.listChartReportRecipients()` through `resource()`, with a spinner, error banner, and Retry; email, chat, and webhook channel checkboxes conditionally reveal the chat channel select and webhook URL input.
- **Schedule** - frequency radio group with start date and time; recurring schedules reveal an optional end date, weekly adds weekday selection, and monthly adds a day-of-month input.
- **Review** - definition-list summary, a recurring-schedule confirmation checkbox for recurring frequencies, and a Simulate save failure toggle.

Submit calls `CoreDemoService.saveChartReport()` with the selected request and `simulateFailure`, keeping the dialog open with an error banner on failure and closing on success.
`ChartDemo` then shows a success banner with the formatted next run time through `DateService` and emits a host `notify` action.
The range, scope-selection, delivery-selection, and weekly-schedule checks are validated manually around components that bind `[value]`/`(valueChange)` or `[formField]`; attempted steps show inline errors and `DsStep.invalid` markers.

## Features

- Line, column, bar, pie, donut, gauge, bubble, scatter, and heatmap chart modes selected through a `ds-select` chart type control.
- Shared Highcharts theming, credits configuration, opt-in gauge, bubble, and heatmap modules, and design-system chart palette through `WkChart`.
- Point selection publishes a structured CoreDemo interop message, emits a notify host action, and updates a transient readout.
- Data loads through a single resource with `forkJoin` of orders, quotes, and order activity, a loading chart overlay, and an error banner with Retry.
- Selected chart mode persists per placement at schema version 2 and per-mode chart state persists through `ChartStateController`.
- Optional host dialog context scopes order and quote derived chart data and labels the context readout without affecting workspace placements.
- Highcharts Stock, Maps, and Gantt modules stay unused while no Highcharts license is held.
- Schedule report stepper dialog built on `@widget-kit/wizard` with Signal Forms validation, conditional format, scope, delivery, and schedule fields, recipient loading with retry, and mock report saving.

## Design system components

| Package                  | Class              | Selector             |
| ------------------------ | ------------------ | -------------------- |
| `@design-system/forms`   | `DsCheckbox`       | `ds-checkbox`        |
| `@design-system/forms`   | `DsInput`          | `ds-input`           |
| `@design-system/forms`   | `DsRadioGroup`     | `ds-radio-group`     |
| `@design-system/forms`   | `DsSelect`         | `ds-select`          |
| `@design-system/forms`   | `DsSlider`         | `ds-slider`          |
| `@design-system/layout`  | `DsStack`          | `ds-stack`           |
| `@design-system/pickers` | `DsDatepicker`     | `ds-datepicker`      |
| `@design-system/pickers` | `DsTimepicker`     | `ds-timepicker`      |
| `@design-system/ui`      | `DsBanner`         | `ds-banner`          |
| `@design-system/ui`      | `DsBannerAction`   | `[dsBannerAction]`   |
| `@design-system/ui`      | `DsButton`         | `ds-button`          |
| `@design-system/ui`      | `DsDefinitionList` | `ds-definition-list` |
| `@design-system/ui`      | `DsDefinitionItem` | `[dsDefinitionItem]` |
| `@design-system/ui`      | `DsSpinner`        | `ds-spinner`         |

## Custom components

| Component                          | Path                                                                                        | Purpose                                                                                                             |
| ---------------------------------- | ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `ChartDemo`                        | `src/app/chart-demo.ts`                                                                     | Widget shell with chart type selector, error banner, readouts, and interop adaptation.                              |
| `ChartDemoView`                    | `src/app/components/chart-demo-view/chart-demo-view.ts`                                     | Chart view that renders `WkChart` with mode modules and owns the per-mode `ChartStateController`.                   |
| `ChartDemoStore`                   | `src/app/state/chart-demo.store.ts`                                                         | Component-provided store for the data resource, loading and error signals, and persisted mode.                      |
| `buildChartDemoOptions`            | `src/app/state/chart-demo-options.ts`                                                       | Pure dispatcher mapping mode, data, and dialog context to `WkChartOptions`.                                         |
| Chart option builders              | `src/app/state/options/`                                                                    | Focused cartesian, part-to-whole, radial, XY, and heatmap option builders.                                          |
| Chart demo utilities               | `src/app/utils/`                                                                            | Context scoping, data shaping, and point interaction helpers.                                                       |
| `WkChart`                          | `libs/widget-kit/chart/src/lib/chart/wk-chart.ts`                                           | Shared Highcharts component with design-system theme, opt-in module loading, loading overlay, and credits handling. |
| `ChartStateController`             | `libs/widget-kit/chart/src/lib/state/chart-state.controller.ts`                             | Shared controller restoring and persisting chart view state.                                                        |
| `ChartDemoScheduleReportDialog`    | `src/app/components/chart-demo-schedule-report-dialog/chart-demo-schedule-report-dialog.ts` | Stepper dialog that configures and schedules a chart report through `CoreDemoService`.                              |
| `WkStepperDialog`, `WkStepperFlow` | `libs/widget-kit/wizard/src/lib/`                                                           | Shared stepper dialog shell and signal-based navigation and validation controller.                                  |

## Storybook

Widget Storybook files live under [storybook](../storybook/) and render the real `ChartDemo` with `WidgetStoryHost` from `@workspace/storybook`.
[storybook/docs](../storybook/docs/index.ts) splits the widget documentation content into section files composed by `index.ts` with `buildWidgetStoryDocs` from `@workspace/storybook`.
[storybook/mocks](../storybook/mocks/index.ts) splits story args, presets, the seeded `CHART_DEMO_DIALOG_CONTEXT` fixture, fixture orders, quotes, and order activity, deferred and failing service providers, and the Actions spies into concept files re-exported through `index.ts`.
[chart-demo.stories.ts](../storybook/chart-demo.stories.ts) surfaces the widget under `Widgets/Core/Data Display/Chart Demo` with global autodocs, a `ResizableWidgetFrame` story, `WindowFrame`, `DialogContext`, `CompactFrame`, `Collapsed`, `Manageable`, `MobileViewport`, `LoadingWorkspace`, `LoadingWindow`, `LoadingPreview`, `LoadingContent`, `MockData`, `ErrorWorkspace`, `ErrorWindow`, and `ContentError` stories.
Report wizard stories use in-memory `CoreDemoService` fixtures, mock recipient and save spies, and deferred and failing providers for recipient loading and save failure states.
`ResizableWidgetFrame` exposes pixel `frameWidth` and `frameHeight` controls, a canvas drag-resize handle, independent `cols` and `rows` controls for the frame header size readout, and frame chrome controls so chart modes, selector layout, and chart resizing can be inspected at different frame sizes.
Host intents emitted by the widget content appear in Storybook's Actions panel through the mock `onAction` spy.
Stories import the widget directly and need no backend or Module Federation runtime; root services run in memory and widget state stays session-only.
Run `npx nx run design-system:storybook` and see [storybook.md](../../../../../../docs/storybook.md) for the shared catalog, docs addon, and validation conventions.

## Seeded placement and tests

The built-in `Orders` app's `Orders` workspace seeds both `grid-demo` and `chart-demo`.
Widget-local coverage lives in [tests/chart-demo.spec.ts](../tests/chart-demo.spec.ts) and [tests/chart-demo-report-wizard.spec.ts](../tests/chart-demo-report-wizard.spec.ts), and runs with `npx nx run widgets-chart-demo:e2e`.
It verifies chart rendering in all nine modes, Highcharts credits visibility, point selection, pie legend persistence across mode switches, empty Highcharts console diagnostics, scheduling a report through the wizard, and keeping the dialog open on simulated save failure with retry.
Showcase coverage lives in [tests/chart-demo.spec.ts](../../../../../../tests/widgets/chart-demo.spec.ts) and runs with the root Playwright suite.
Widget dialog coverage in [tests/shell/widget-dialogs.spec.ts](../../../../../../tests/shell/widget-dialogs.spec.ts) verifies that a dialog-mounted `chart-demo` receives order context, labels its context readout, keeps workspace channel behavior, and leaves no dialog state after close.
