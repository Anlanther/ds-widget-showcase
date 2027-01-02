# Composable Toolkit Exemplars

Read this when adding or changing a widget-kit toolkit family, controller, rule pack or shared component.
Not every widget-kit export is a rendered component.
Prefer a composable toolkit of controllers, pure helpers, rule packs, shared cell renderers, theme values and explicit bindings over a wrapper component or general directive when widgets need to own their third-party surface.

## `@widget-kit/grid`

The exemplar is `@widget-kit/grid` in `libs/widget-kit/grid`:

- Widgets render `<ag-grid-angular>` directly and register only the AG Grid modules each grid uses.
  Never add a grid wrapper component, a general grid directive, or a global module bundle.
- The toolkit owns serializable column specs and shared rule packs, `GridStateController`, `GridEditController`, `GridInfiniteQueryController`, filter translation, shared cells and overlays, the design-system AG Grid theme and pagination theme part, and locale and pagination configuration.
- Date and datetime column formatting and date filter value handling use `DateService`; AG Grid `DateFilterModule` and `agDateColumnFilter` remain filter configuration names.
- Grids using `GridStateController` register `EventApiModule`; grids binding `dsGridLocaleText` or pagination locale text register `LocaleModule`; client grids using the `pageNumbers` panel register `PaginationPageNumbersModule`.
- Grid state keys come from `gridStateKey({ appId, workspaceId, widgetId, gridId })` in `@widget-kit/grid`, while storage is owned by showcase through `WidgetStateService` and `WidgetStateStore`.
- AG Grid Enterprise stays opt-in per grid; `AG_GRID_LICENSE_KEY` is supplied at build time through `createFederationOverrides()` and never committed.
- Read `libs/widget-kit/grid/docs/index.md` and [ADR 0004](../../../../docs/adr/0004-shared-widget-libraries-and-toolkits.md) before changing grid APIs.

## `@widget-kit/chat`

The second exemplar is `@widget-kit/chat` in `libs/widget-kit/chat`:

- Design system generic primitives (`ds-message-bubble`, `ds-typing-indicator`, `ds-composer`) compose into chat-specific components such as `wk-message-list`, `wk-message-actions`, `wk-markdown`, `wk-conversation-list`, and `wk-attachment-list`.
- `ChatTransport` and `WK_CHAT_TRANSPORT` are the consumer-owned streaming boundary; `@widget-kit/chat` depends on chat models from `@chat-service/chat-service` and on `@date-service/date-service`, and never calls `HttpClient` directly.
- Markdown rendering, sanitization, lazy syntax highlighting, and markdown SCSS stay in `wk-markdown`; do not add global markdown CSS or provider SDK types.
- Read `libs/widget-kit/chat/docs/chat.md` before changing chat APIs.

## `@widget-kit/saved-views`

- `libs/widget-kit/saved-views` owns the shared `WkSavedViews` selector, action buttons, and create/delete/switch dialogs plus bounded saved-view name and creation validation helpers.
- Keep persisted saved-view slices, snapshot payloads, feature gating, and product copy in the consuming widget; pass views, active id, dirty, permissions, copy, limits, and test ID prefix through inputs and map outputs to store intents.
- Read `libs/widget-kit/saved-views/docs/saved-views.md` before changing saved-view APIs.

## `@widget-kit/chart`

The third exemplar is `@widget-kit/chart` in `libs/widget-kit/chart`:

- Unlike `@widget-kit/grid`, the chart toolkit intentionally exposes a shared `WkChart` component (`wk-chart`) so widgets inherit Highcharts lifecycle, resize, theme updates, loading, accessibility, and cleanup; do not add a second chart wrapper.
- `WkChart` imports Highcharts v13 ESM and registers `accessibility` and `no-data-to-display` modules once; keep shared module registration in `chart-modules.ts` and share the exact specifiers and package in `createSharedConfig()`.
- `createDsChartPalette()`, `createDsChartTheme()`, and `resolveChartOptions()` own design-system chart styling and common rules; widgets pass domain `WkChartOptions` only.
- Keep Highcharts credits enabled by default through `WK_CHART_LICENSE_ACTIVE` and `provideWkChartConfig()`; never disable credits without a license.
- `chartStateKey()` and `ChartStateController` persist series visibility, pie point visibility, and x-axis zoom through the generic `WidgetStateService`; never add chart state types to `@shared-state/shared-state`.
- `createDsChartDateTimeLabelFormatter()` routes datetime axis formatting through `DateService`.
- Read `libs/widget-kit/chart/docs/index.md` and [ADR 0004](../../../../docs/adr/0004-shared-widget-libraries-and-toolkits.md) before changing chart APIs.
