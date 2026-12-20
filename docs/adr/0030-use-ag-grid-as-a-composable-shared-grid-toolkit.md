# ADR 0030: Use AG Grid as a Composable Shared Grid Toolkit

## Status

Accepted

## Date

2026-12-20

## Scope

- `widget`
- `showcase`
- `shared-state`
- `widget-kit`
- `services`
- `local-backend`

## Context

Most showcase widgets will render complex data grids, and many grids will be created by different widgets over time.
The project uses AG Grid 36.3.0 with `ag-grid-angular` and `ag-grid-community`.
The project has no AG Grid Enterprise dependency or licence today, but a licence may be acquired later and Enterprise features should remain an opt-in per grid.

Grids share a common set of needs that must work consistently without forcing every widget into one implementation:

- Shared column rule packs should apply formatting, validation, editors, status badges, tooltips, and action cells in bulk across widgets and selected columns.
- Column-scoped bulk editing needs validation, optimistic display, atomic save, full error handling, and revert when an API call fails.
- Some grids are paginated and filtered by a backend, so filtering and sorting must be applied to the full dataset before the backend returns a page rather than only to the page currently loaded in the browser.
- Custom cells need status badges, tooltips, and cell actions that can broadcast messages to other widgets through `injectWidgetChannel()`.
- Grid view state and edited column definitions should persist per widget placement in showcase's local backend and be pruned when a widget is removed.
- Theme, pagination, typography, spacing, and density must align with the design system and with `ds-paginator`.
- Widgets need autonomy to opt into only the grid features and modules they use.

A wrapper component or a general Angular grid directive was considered, as was one shared grid module that bundles every feature.
A wrapper hides AG Grid APIs and makes feature opt-in difficult.
A directive that injects common components and behaviours couples grid markup to one treatment and makes widgets fight the directive when they need different modules, state, or data flows.
One bundled module would ship unused features to every grid.
Showcase also needs one state owner per widget placement and a backend contract that stays independent of AG Grid types.

## Decision

Use AG Grid directly through `<ag-grid-angular>` in each widget, and provide composable capabilities through a shared `@widget-kit/grid` toolkit rather than a grid wrapper component or a general grid directive.

- **Widget ownership** - Each widget owns its `<ag-grid-angular>` element, its grid options, its row data or datasource, and its toolbar.
  The toolkit provides classes, functions, column rules, theme values, and shared cell components; it does not render the grid or inject hidden template DOM.
- **Per-grid module registration** - Each grid passes its own `[modules]` array.
  Do not register a global module bundle or bundle Enterprise modules by default.
  A client-side editable grid registers client-side row model, pagination, filter, editor, tooltip, and state modules.
  A server-paged grid registers `InfiniteRowModelModule` with the pagination and filter modules it uses.
  Enterprise modules and licence keys are opt-in per grid or per widget when a licence exists.
- **Enterprise licence placement** - Keep `AG_GRID_LICENSE_KEY` out of the repository.
  `createFederationOverrides()` defines `process.env.AG_GRID_LICENSE_KEY` from the build environment.
  When `ag-grid-enterprise` is installed, the widget bootstrap imports `LicenseManager` from `ag-grid-enterprise` and calls `LicenseManager.setLicenseKey(process.env.AG_GRID_LICENSE_KEY)` when the value is non-empty.
  Add `ag-grid-enterprise` to the shared singleton configuration when it is installed and add only the required Enterprise modules to the grids that need them.
- **Column specs and rule packs** - Widgets declare serializable `GridColumnSpec` values and resolve them with `resolveGridColumns()`.
  Built-in rules, shared rule packs, and per-grid column rules apply in that order across selected columns and widgets.
  Column definition edits are applied through `applyGridColumnDefinitions()` and persisted as serializable spec fields.
  Persisted definitions are merged over the current base spec so callbacks such as tooltips and formatters survive JSON persistence.
- **Editing** - `GridEditController` records cell and column-scoped bulk edits, validates values through column validators, exposes saving and error state, and saves atomically.
  On failure it reports the error and reverts the affected rows to their committed values.
  AG Grid's inline validation blocks invalid cell commits, while bulk edits validate against the same spec validators before applying.
- **State persistence** - `GridStateService` in `@shared-state/shared-state` owns the generic persisted snapshot map shared by host and remotes.
  Showcase's `GridStateStore` loads `/api/me/grid-state` after session validation and before shell widgets mount, hydrates the shared service, and saves serialized snapshots through a debounced queue.
  Grid keys combine `appId`, `workspaceId`, `widgetId`, and `gridId`, so multiple placements of the same widget in the same or different workspaces stay isolated.
  Widgets pass sanitized saved view state to AG Grid through `initialState`.
  Only column ordering, pinning, sizing, visibility, header names, sort, filter, row group, aggregation, pivot, and show values as are persisted; pagination, scroll, focus, selection, and find state are not.
  `GridStateController` filters AG Grid `stateUpdated` events to tracked sources, debounces writes, and flushes synchronously before the grid is disposed.
  Removing a widget prunes every grid snapshot for that app, workspace, and widget instance.
- **Server-side data** - Community server-paged grids use AG Grid's Infinite Row Model through `GridInfiniteQueryController` and drive an external `ds-paginator`.
  AG Grid provides the sort and filter model to the datasource, and the backend query adapter applies filtering and sorting to the full dataset before slicing the requested page.
  The toolkit translates AG Grid filter models into a typed `GridFilter` contract and fails loudly on unsupported filter shapes instead of silently filtering the loaded page.
  `createServerSideDatasource()` is prepared for the Enterprise Server-Side Row Model when Enterprise modules are added later.
  Toolkits and shared components consume domain services rather than calling the backend directly.
- **Theming and pagination** - `dsGridTheme` uses the AG Grid Theming API (`themeQuartz`) with design-system CSS custom properties so token library, colour scheme, and density changes apply without rebuilding the theme.
  A custom theme part styles the AG Grid pagination panel to align with `ds-paginator` in layout, labels, height, spacing, focus, hover, and active page treatment.
  `ds-paginator` remains the shared paginator for non-grid surfaces; AG Grid's themed pagination panel is used on grids that use client-side pagination.
  Widgets refresh row height and redraw rows when design-system density changes.
- **Shared cells and actions** - Shared cells include status and boolean badge renderers, an action cell renderer with a real button, tooltip rendering, and loading, empty, and no-matching-rows overlays.
  Grids provide an action context; the widget adapts the action event to its channel identity and publishes through `injectWidgetChannel()`.
  The toolkit does not hardcode channel identity or widget-specific message payloads.
- **Development validation** - Widgets enable AG Grid development validations through `enableGridDevValidations()` in development mode, and E2E tests fail on AG Grid console errors or warnings.
- **Module Federation constraint** - Widget remotes use `resource()` from `@angular/core` rather than `rxResource()` from `@angular/core/rxjs-interop` when they own async loading state.
  Angular's internal `rxjs-interop` chunks carry their own injection-context state and are not shared by the Module Federation configuration, so `rxResource()` inside a remote throws outside an injection context in the host.
  The host application may continue to use `rxResource()`.

## Alternatives considered

- **Wrap AG Grid in a shared grid component** - rejected because widgets would lose direct access to AG Grid options, events, and module registration, and every new grid feature would need to be proxied through wrapper inputs.
  Widgets need autonomy to compose toolbars, datasources, and custom cells their own way.
- **Create a general grid directive that injects theme, loading, and state services** - rejected because a directive fixes the markup and behaviour for every grid, makes selective feature opt-in harder, and recreates the hidden coupling the project wants to avoid.
  The previous project's directive was useful there, but showcase has a different architecture and can use explicit composable controllers.
- **Bundle all AG Grid modules in one shared registration** - rejected because every grid would ship unused features, and Enterprise modules could not stay opt-in.
- **Keep a live grid registry in showcase** - rejected because host state would depend on AG Grid runtime instances, break independent remote deployment, and not fit the host-widget contract.
- **Apply server filters only to the loaded page in the client-side row model** - rejected because filtering and sorting would ignore rows outside the current page and produce incorrect results on perceived full-dataset data.
  The Infinite Row Model is AG Grid's Community feature for server-side filtering, sorting, and paging.
- **Use the Enterprise Server-Side Row Model now** - deferred because there is no Enterprise dependency or licence yet; the datasource adapter and per-grid module registration keep the migration path open.
- **Put backend calls directly in the grid toolkit** - rejected because domain services own API calls and fixture behaviour in this workspace; the toolkit owns only query translation and controller mechanics.
- **Commit a licence key or build it into shared source** - rejected because licence keys are secrets and must come from the build environment or CI; `AG_GRID_LICENSE_KEY` is defined at build time and never committed.
- **Let AG Grid and ds-paginator diverge visually** - rejected because two pagination experiences in one design system would feel inconsistent; the AG Grid pagination panel uses a theme part and locale labels aligned with `ds-paginator`.
- **Use `rxResource()` in widget remotes** - rejected for remotes because Module Federation does not share the internal Angular chunks used by `@angular/core/rxjs-interop`, which breaks the injection context; `resource()` from `@angular/core` avoids the second copy.
- **Persist pagination and scroll state in the grid snapshot** - rejected because the user decided pagination is not part of saved state; saved view state is limited to column and data view configuration.

## Consequences

- Widgets keep full AG Grid autonomy while reusing consistent column rules, editing, state persistence, theming, cells, and server-query helpers.
- Grids pay only for the modules and features they register, and Enterprise adoption is a per-widget/docs-driven opt-in without adding a dependency now.
- `@widget-kit/grid` becomes a shared widget library that must be registered in `createSharedConfig()` and kept free of showcase imports and widget-specific contracts.
- Showcase gains a generic persisted grid-state endpoint, load-before-mount timing, removal pruning, and a debug bridge entry.
- Removing a widget prunes only that widget placement's grid state; other placements and workspaces keep theirs.
- `ds-paginator` and the AG Grid pagination panel share token-driven visual rules and labels, while remaining distinct components for grid and non-grid use.
- Server-paged grids send full sort and filter models to the backend and cannot silently apply filters to only the loaded page.
- Callback fields in column specs are not serialized; persisted definitions are merged with current base specs so callbacks survive reload.
- Widget remotes must avoid `rxResource()` and use `resource()` for Promise-based loaders or services for Observable pipelines.
- Tests and validation cover editing, validation, bulk save, failure revert, server paging/sorting/filtering, action broadcast, persisted state across reload, placement isolation, state pruning, and AG Grid dev-validation diagnostics.
- Future work includes a custom design-system cell editor for select columns with label display, an automated enterprise module/licence flow, and visual snapshots for the grid and pagination parity.

## References

- [ADR 0007: Use Module Federation per Widget Remote](./0007-use-module-federation-per-widget-remote.md)
- [ADR 0008: Share Runtime Singletons Across Remotes](./0008-share-runtime-singletons-across-remotes.md)
- [ADR 0009: Use Typed Widget Contract and Shared State](./0009-use-typed-widget-contract-and-shared-state.md)
- [ADR 0010: State Management with Signals and Services](./0010-state-management-with-signals-and-services.md)
- [ADR 0020: Persist Showcase State in Backend](./0020-persist-showcase-state-in-backend.md)
- [ADR 0024: Widget Pub/Sub Channels with Typed Messages](./0024-widget-pubsub-channels-with-typed-messages.md)
- [ADR 0027: Share Styling Through a Styles Package and Primitives](./0027-share-styling-through-styles-package-and-primitives.md)
- [ADR 0028: Place Shared Widget Components in Widget Kit Libraries](./0028-place-shared-widget-components-in-widget-kit-libraries.md)
- [Grid toolkit docs](../../libs/widget-kit/grid/docs/index.md)
- [Grid state docs](../../libs/shared-state/docs/grid-state.md)
- [Showcase grid state wiring](../../apps/showcase/docs/state-management.md)
- [Local backend grid state endpoint](../../tools/local-backend/docs/local-backend.md)
- [Core Grid widget docs](../../apps/widgets/core-grid/docs/core-grid.md)
- [widget-kit-manager skill](../../.agents/skills/widget-kit-manager/SKILL.md)
- [widget-manager skill](../../.agents/skills/widget-manager/SKILL.md)
- [state-management skill](../../.agents/skills/state-management/SKILL.md)
- [styling-manager skill](../../.agents/skills/styling-manager/SKILL.md)
- [mock-services-manager skill](../../.agents/skills/mock-services-manager/SKILL.md)
