# Widget Specifics Index

Index of widget-specific detail for this skill.
Read the entry for the widget you are changing before editing it.

Keep this index current whenever widget-specific detail is added, renamed, or removed.
Add widget-specific behavior, host mock state, or conventions that do not generalize to every widget here rather than in `SKILL.md`.

## Documents

- [Widget remote notes](#existing-widget-remotes) in this file for the research pilot and existing examples.
- `configuration/docs/domain-ownership.md` for project records, ownership tags and CODEOWNERS, and `configuration/docs/index.md` for all configuration documentation.

## Shared widget component libraries

| Library                 | Package                  | Location                     | Consumed by                            | Purpose                                                                                                                                                                                                                                                              |
| ----------------------- | ------------------------ | ---------------------------- | -------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `widget-kit-grid`       | `@widget-kit/grid`       | `libs/widget-kit/grid`       | `grid-demo`, `config-grid`             | Composable AG Grid toolkit: column specs and shared rule packs, state and editing controllers, server query and filter translation, shared cells and overlays, design-system theme and pagination part, locale/config helpers. Not a wrapper component or directive. |
| `widget-kit-chart`      | `@widget-kit/chart`      | `libs/widget-kit/chart`      | `chart-demo`, `config-chart`           | Shared Highcharts toolkit: `WkChart` component with opt-in module loading, design-system chart palette, color axis and theme, common option rules, DateService date axes, credits config, and persisted chart state.                                                 |
| `widget-kit-instrument` | `@widget-kit/instrument` | `libs/widget-kit/instrument` | `credit-ratings`, `portfolio-exposure` | Shared `WkInstrumentPanel` component that subscribes to `research.instrument-selected.v1`, exposes `selectedInstrumentId`, renders empty, loading and error/retry states, and projects consumer content. Recorded in `issuer-research` `sharedPackages`.             |

Use `<ag-grid-angular>` directly in widget code, register only the modules each grid needs per grid (`EventApiModule` for `GridStateController`, `LocaleModule` for `dsGridLocaleText`, `PaginationPageNumbersModule` for `pageNumbers`), and keep `AG_GRID_LICENSE_KEY` out of the repository.
See `libs/widget-kit/grid/docs/index.md` and ADR 0004.
Use `<wk-chart>` from `@widget-kit/chart` for charts; keep Highcharts credits enabled by default and load the `chart-manager` skill for chart work.
See `libs/widget-kit/chart/docs/index.md` and ADR 0004.
Use `<wk-instrument-panel>` from `@widget-kit/instrument` for widgets that subscribe to `research.instrument-selected.v1`; keep domain resolution in the widget's injected service and pass its test ID prefix.
See `libs/widget-kit/instrument/docs/index.md`.

## Existing widget remotes

| Widget remote        | Path                                                                      | Nx project                   | Container name               | Port |
| -------------------- | ------------------------------------------------------------------------- | ---------------------------- | ---------------------------- | ---- |
| `receive-message`    | `apps/widgets/core/messaging/receive-message`                             | `widgets-receive-message`    | `widgets_receive_message`    | 4201 |
| `send-message`       | `apps/widgets/core/messaging/send-message`                                | `widgets-send-message`       | `widgets_send_message`       | 4202 |
| `message-logger`     | `apps/widgets/core/messaging/message-logger`                              | `widgets-message-logger`     | `widgets_message_logger`     | 4203 |
| `showcase-console`   | `apps/widgets/core/diagnostics/showcase-console`                          | `widgets-showcase-console`   | `widgets_showcase_console`   | 4204 |
| `core-grid`          | `apps/widgets/core/data-display/core-grid`                                | `widgets-core-grid`          | `widgets_core_grid`          | 4205 |
| `core-filter`        | `apps/widgets/core/data-discovery/core-filter`                            | `widgets-core-filter`        | `widgets_core_filter`        | 4206 |
| `ai-chat-demo`          | `apps/widgets/core/collaboration/ai-chat-demo`                               | `widgets-ai-chat-demo`          | `widgets_ai_chat_demo`          | 4207 |
| `chart-demo`         | `apps/widgets/core/data-display/chart-demo`                               | `widgets-chart-demo`         | `widgets_chart_demo`         | 4208 |
| `security-search`    | `apps/widgets/investment-research/issuer-research/security-search`        | `widgets-security-search`    | `widgets_security_search`    | 4209 |
| `credit-ratings`     | `apps/widgets/investment-research/issuer-research/credit-ratings`         | `widgets-credit-ratings`     | `widgets_credit_ratings`     | 4210 |
| `portfolio-exposure` | `apps/widgets/portfolio-management/portfolio-analysis/portfolio-exposure` | `widgets-portfolio-exposure` | `widgets_portfolio_exposure` | 4211 |
| `order-blotter`      | `apps/widgets/trading-execution/order-management/order-blotter`           | `widgets-order-blotter`      | `widgets_order_blotter`      | 4212 |

### Order Blotter

- Trading execution example widget at `apps/widgets/trading-execution/order-management/order-blotter` with widget type `order-blotter`, Nx project `widgets-order-blotter`, container `widgets_order_blotter`, and display name `Order Blotter` on port `4212`.
- Owned by `order-execution` under `trading-execution`; loads mock orders from `OrderService.listOrders()` with `resource()` and `firstValueFrom(...)`, renders summary counts and a `ds-table`, and keeps no persisted state.
- Uses the `ordblot` scope with stable order ID cells `ordblot-ref-<orderId>`, `ordblot-inst-<orderId>`, `ordblot-side-<orderId>` and `ordblot-status-<orderId>`.

### Core Filter

- Filter form widget at `apps/widgets/core/data-discovery/core-filter` with widget type `core-filter`, Nx project `widgets-core-filter`, container `widgets_core_filter`, and display name `Core Filter`.
- `CoreFilter` is the widget shell; it registers a `CoreFilterHeader` template with `WidgetHeaderSlotService` for its placement identity so the host renders snapshots, add filter, clear all, and the layout toggle in the widget frame header (or a headerless strip when `hideHeader` is set); `CoreFilterLayoutVertical` and `CoreFilterLayoutHorizontal` render the stacked accordion and horizontal `ds-auto-grid` tile layouts; `CoreFilterControl` renders the matching filter child; the country, date, industry, company, and rating filter child components live under `src/app/components/`.
- The stacked layout is the default; horizontal tiles read preconfigured `minUnits` and `maxUnits` from `CORE_FILTER_HORIZONTAL_SIZING` in `src/app/constants/core-filter-layout.constants.ts`, bind them as `--cfilter-min-units` and `--cfilter-max-units`, and stack full width at the shared `sm` container width.
- State is a component-provided `CoreFilterStore` in `src/app/state/core-filter.store.ts` using `PersistedWidgetState<CoreFilterWidgetState>` under local key `filters` with schema version `1`, `PersistedWidgetState<CoreFilterSnapshotsState>` under local key `snapshots` with schema version `1`, and `PersistedWidgetState<CoreFilterLayoutState>` under local key `layout` with schema version `1`, with the host mock seed and default as fallback, guards and parsers in `src/app/models/`, and pure helpers in `core-filter-state.ts`, `core-filter-snapshots.ts`, and `core-filter-broadcast.ts`.
- Saved snapshots capture active filters per placement, track an active snapshot id and dirty state, and use the shared `WkSavedViews` component from `@widget-kit/saved-views` with the `cfilter-snapshot` test ID prefix, compact selector and icon actions, create/switch/update/delete/detach confirmations, and controls hidden in host dialogs or when `saveStates` feature access is disabled or read denied; core-filter snapshot validation helpers delegate to the shared saved-views helpers.
- `core-filter.metadata.ts` declares `features: [{ key: "saveStates", ... }]`, `hostContractRange: "^2.2.0"`, and `stateSchemaVersion: 3`; the backend enforces `core-filter` `snapshots` state create, read, update, and delete permissions through `tools/local-backend/features/widget-features.mjs`, while the `layout` slice is ungated.
- The layout toggle uses an icon-only `ds-button-toggle-group` with the design-system `rows` and `columns` icons and test IDs `cfilter-layout-vertical` and `cfilter-layout-horizontal`.
- The company autocomplete uses a reactive `FormControl` to clear the input after each selection and `minLength` 1 on autocompletes so suggestions do not reopen on refocus.
- Broadcast filters publishes an `InteropMessageType.Info` summary through `injectInterop()` and emits a `notify` host action.
- Date filtering uses `DsDatepicker` from `@design-system/pickers`, whose date parsing and formatting goes through `DateService`.
- Widget-local Playwright coverage lives in `apps/widgets/core/data-discovery/core-filter/tests/core-filter.spec.ts` and runs with `npx nx run widgets-core-filter:e2e`; it covers filter editing, snapshot create, switch, update, delete, and validation flows, and horizontal layout switching, tile sizing, wrapping, editing, and removal.
- Storybook stories include horizontal layout presets plus saved snapshot, dirty snapshot, feature disabled, feature read-only, and host readOnly states using seeded `WidgetStateService` fixtures and host `features` inputs.

### Core Grid

- Demonstrates two grid presentations in one widget: an editable client-side grid with themed built-in pagination, and a Community server-paged grid using the Infinite Row Model and external `ds-paginator`.
- The widget shell switches presentation modes with a single-select `ds-button-toggle-group` (`allowDeselect: false`) and option `testId` values that keep the `core-grid-mode-editable` and `core-grid-mode-server` test IDs; Edit, Cancel, and Send remain `ds-button` actions.
- `CoreGrid` is the widget shell; `CoreGridEditableGrid` lives in `src/app/components/core-grid-editable-grid/` and `CoreGridServerGrid` lives in `src/app/components/core-grid-server-grid/`; they own the two grid presentations, inject the shared component-provided store and grid session, and receive the grid action context as an input.
- State lives in `src/app/state/core-grid.store.ts` as the component-provided `CoreGridStore`, with imperative AG Grid binding in `src/app/state/core-grid-grid-session.ts` as the component-provided `CoreGridGridSession`; keep both in the widget component's `providers` array so placements stay isolated. Both use the generic `WidgetStateService`; `gridStateKey()` comes from `@widget-kit/grid`.
- Pure state helpers stay alongside the store: bulk edit validation in `core-grid-bulk-edit.ts`, editable column gating, highlights, and header toggles in `core-grid-columns.ts`, and edit-to-update mapping in `order-edit.mapper.ts`.
- State keys use grid ids `orders-editable` and `orders-server`; saved column order, definitions, and view state are restored before mount through the generic widget state map, and removing the widget prunes every slice for that placement through `WidgetStateStore`.
- Uses `resource()` from `@angular/core` with `firstValueFrom(this.orders.listOrders())`; do not switch it to `rxResource()`.
- The Broadcast action cell publishes an `InteropMessageType.Info` message through `injectInterop()` and emits a `notify` widget action.
- Clicking a non-action cell in the editable or server-paged grid outside edit mode executes `HostCommandType.WidgetDialogOpen` for `chart-demo` with order identifiers in `context` and a `760` by `560` preferred size; action-column clicks and clicks while edit mode is active are ignored, and failure results surface through `notify`.
- Date and datetime column formatting and date filter values go through `DateService` in the grid rules and order service.
- Widget-local Playwright coverage is split into independent behaviour tests in `apps/widgets/core/data-display/core-grid/tests/core-grid.spec.ts` with AG Grid cell locators and Core Grid readiness in `apps/widgets/core/data-display/core-grid/tests/core-grid.helpers.ts`; preview loading and diagnostics use `@testing-utils/testing-utils`. It runs with `npx nx run widgets-core-grid:e2e`; workspace E2E coverage lives in `tests/widgets/core-grid.spec.ts`. Keep AG Grid console errors and warnings treated as test failures.
- The shell toolbar Simulate query failure toggle forwards `OrderQueryOptions.simulateFailure` to `OrderService.listOrders()` and `listOrdersPage()` so the editable orders error banner and server query error banner can be exercised with Retry recovery.
- The seeded `core-dashboard` `typical-dashboard` workspace places `chart-demo` beside `core-filter` and `grid-demo`.
- Storybook files live under `apps/widgets/core/data-display/core-grid/storybook/`; `core-grid.stories.ts` exposes global autodocs, the resizable widget frame story with pixel size and `cols`/`rows` controls, the window frame story, compact, collapsed, manageable, and mobile viewport stories, the required loading, mock data, and error stories, `mocks/` supplies concept-split story args, spies, fixtures, providers, and play helpers, `docs/` supplies the section-split widget documentation, and `core-grid.docs.ts` supplies the component inventories.

### AI Chat Demo

- Chat widget at `apps/widgets/core/collaboration/ai-chat-demo` with widget type `ai-chat-demo`, Nx project `widgets-ai-chat-demo`, container `widgets_ai_chat_demo`, and port `4207`.
- Assistant reasoning streams through `reasoning-delta` events into `WkChatMessage.reasoning` and renders through shared `WkMessageThinking` from `@widget-kit/chat`; the thinking disclosure stays expanded while the message is streaming and auto-collapses when streaming completes.
- Widget-local Playwright coverage lives in `apps/widgets/core/collaboration/ai-chat-demo/tests/ai-chat-demo.spec.ts` with readiness and locator helpers in `tests/ai-chat-demo.helpers.ts`; it runs with `npx nx run widgets-ai-chat-demo:e2e`.
- Storybook files live under `apps/widgets/core/collaboration/ai-chat-demo/storybook/`; `ai-chat-demo.stories.ts` exposes the widget through `WidgetStoryHost`, and `ai-chat-demo.docs.ts` supplies the design system and custom component inventories.

### Chart Demo

- Highcharts chart widget at `apps/widgets/core/data-display/chart-demo` with widget type `chart-demo`, Nx project `widgets-chart-demo`, container `widgets_chart_demo`, and display name `Chart Demo` on port `4208`.
- Modes: line, column, bar, pie, donut, gauge, bubble, scatter, and heatmap charts selected through a `ds-select` chart type control and built from `CoreDemoService` orders and order activity plus `InstrumentService` quotes.
- `ChartDemoStore` is component-provided and uses `resource()` from `@angular/core` with `firstValueFrom(forkJoin(...))`; mode persists with `PersistedWidgetState<ChartDemoState>` under local key `state` at schema version 2.
- `ChartDemoView` renders `<wk-chart>` per mode with opt-in `[modules]` for `more` and `heatmap`, and owns `ChartStateController` with `chartStateKey()` chart ids matching the mode ids.
- Chart point clicks publish an `InteropMessageType.CoreDemo` message through `injectInterop()`, emit a host `notify` action, and update a transient selected-point readout.
- `ChartDemo` reads optional `host().dialog?.context` identifiers to label its context readout and subtitles and to scope orders and quotes; the activity heatmap stays unscoped, the widget renders the full dataset normally without context, and it keeps `hostContractRange: "^2.0.0"`.
- Widget-local Playwright coverage lives in `apps/widgets/core/data-display/chart-demo/tests/chart-demo.spec.ts` and runs with `npx nx run widgets-chart-demo:e2e`; showcase coverage lives in `tests/widgets/chart-demo.spec.ts`. Keep Highcharts console errors and warnings treated as failures.
- Storybook files live under `apps/widgets/core/data-display/chart-demo/storybook/`; `chart-demo.stories.ts` exposes global autodocs, the resizable and window frame stories, a `DialogContext` story using the seeded `CHART_DEMO_DIALOG_CONTEXT` order fixture, compact, collapsed, manageable, and mobile viewport stories, the required loading, mock data, and error stories, `mocks/` supplies concept-split args, spies, fixtures, and providers, `docs/` supplies the section-split widget documentation, and `chart-demo.docs.ts` supplies the component inventories.

### Research pilot widgets

- `security-search` (`issuer-research`, `investment-research`, port `4209`) loads active mock instruments from `InstrumentService` with `resource()` and publishes `research.instrument-selected.v1` payload `{ scheme: "showcase-fixture", instrumentId }` through `injectInterop(widgetHostIdentity(this.host))`; it declares `publishes: ["research.instrument-selected.v1"]` and `subscribes: []`.
- `credit-ratings` (`issuer-research`, `investment-research`, port `4210`) subscribes through shared `WkInstrumentPanel` from `@widget-kit/instrument`, resolves the identifier through `ResearchService`, and keeps its missing-rating state in the panel content slot; it declares `publishes: []` and `subscribes: ["research.instrument-selected.v1"]`.
- `portfolio-exposure` (`portfolio-exposure`, `portfolio-management`, port `4211`) subscribes through the same `WkInstrumentPanel`, resolves exposure through `PortfolioService`, and keeps its missing-exposure state in the panel content slot; it declares `publishes: []` and `subscribes: ["research.instrument-selected.v1"]`.
- All three keep selection and resolved data in transient component signals so a newly mounted subscriber shows its explicit no-selection state until the next event, never replay or publish holdings, ratings, exposures or entitlements, and stay isolated by placement.

- Showcase widget coverage lives in the corresponding root spec under `tests/`; scope IDs remain stable per widget.

### Receive Message

- State is a component-provided `ReceiveMessageStore` in `src/app/state/receive-message.store.ts` using `PersistedWidgetState<ReceiveMessageState>` under local key `state`, with parser and ID helper in `src/app/state/receive-message-state.ts`.
- Persisted state carries `subscribedTypes` and up to 40 received messages; changes save through `WidgetStateService`, clear saves an empty list, and messages received while the widget is unmounted are not captured retroactively.
- The widget syncs interop subscriptions from the persisted selected types and restores message history after reload.
