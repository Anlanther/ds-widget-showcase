# ADR 0006: Shared Widget Libraries and Grid Toolkit

## Status

Accepted

The channel client API referenced here was later extracted and renamed to `injectInterop()` in [ADR 0015](./0015-interop-library-and-message-catalog.md); the grid toolkit decisions remain in effect.
The grid-state persistence details using `GridStateService`, `GridStateStore`, and `/api/me/grid-state` were later generalized into the generic widget state store in [ADR 0017](./0017-generic-widget-state-persistence.md), while the grid payload, sanitization, and controller decisions remain in effect.

## Date

2026-12-20

## Scope

- `widget`
- `showcase`
- `design-system`
- `shared-state`
- `widget-frame`
- `widget-kit`
- `services`
- `local-backend`

## Context

Every showcase widget rendered its own `ds-card` chrome while the host's `WorkspaceGrid` rendered a separate widget toolbar above the remote widget, which duplicated headers, left the widget card unable to fill the Gridster item reliably, and kept the toolbar outside the widget shell so widget-level header content could not share the same header.
Widget remotes cannot import showcase code, every widget must render the same shell in the host and in its standalone preview, and the design system package rules keep workbench concerns out of `@design-system/*`.
Multiple widgets also need shared components ranging from simple presentational pieces to components that load their own data through APIs, but the existing homes are generic design system primitives in `@design-system/*`, widget shells in `@widget-frame/widget-frame`, generic contracts in `@shared-state/shared-state`, and async domain services in `libs/*-service`, none of which owns a general shared widget component with domain or workbench-adjacent behaviour independent of any widget remote and of the host.
The current `type:widget` tag is shared by widget remotes and `libs/widget-frame`, so the Nx boundary rules allow one widget to depend on another, and shared components that fetch data need a data ownership rule so transport, mock data, and shared versus per-instance state do not leak into component classes.
Most showcase widgets will render complex data grids, and the project uses AG Grid 36.3.0 with `ag-grid-angular` and `ag-grid-community` without an Enterprise dependency or licence today, although a licence may be acquired later and Enterprise features should remain an opt-in per grid.
Grids share needs that must work consistently without forcing every widget into one implementation: shared column rule packs, column-scoped bulk editing with validation, optimistic display, atomic save, and revert on failure, server-paged grids that filter and sort the full dataset before slicing a page, custom cells and actions that broadcast through `injectWidgetChannel()`, persisted per-placement view state and edited column definitions pruned on widget removal, theming and pagination aligned with the design system and `ds-paginator`, and per-grid module opt-in.
A wrapper component, a general grid directive, and one bundled grid module were considered but rejected because a wrapper hides AG Grid APIs and makes feature opt-in difficult, a directive couples markup to one treatment, and one module ships unused features to every grid.

## Decision

### Shared widget frame

- Add a shared `@widget-frame/widget-frame` Angular library under `libs/widget-frame` that exports `app-widget-frame`, `WidgetFrameHeader`, and `WidgetFrameFooter`.
- The frame is not a design system component because it composes workbench-specific chrome around generic design system primitives.
- Give the frame a header that contains the widget toolbar, widget icon, title, subtitle, and an optional widget-level header slot, and keep the header and footer projection slots for widget templates only so widgets can add components such as badges and footer actions without the host injecting widget-specific header content.
- Size the frame to `width: 100%` and `height: 100%` to match the Gridster item, and make the content area a stretchable flex region that scrolls inside the frame.
- Make every widget remote use `app-widget-frame` instead of `ds-card`, and remove the tile wrapper and toolbar from `WorkspaceGrid`.
- Extend `WidgetChromeInputs` with `tags`, `cols`, `rows`, and `manageable`, extend `WidgetAction` with `edit` and `remove` intents, and handle those intents in `WorkspaceGrid` by mapping them to the existing `editWidget` and `removeWidget` outputs.
- Keep the `widget-drag-handle` class on the frame drag handle so Gridster's `dragHandleClass` configuration keeps working.
- Update the widget library generator templates to generate `app-widget-frame` shells and pass frame chrome inputs from the standalone preview, and register the shared library in `createSharedConfig()`.

### Shared widget components in widget-kit

- Add a shared widget component layer under `libs/widget-kit/<domain>` with package name `@widget-kit/<domain>` and Nx project name `widget-kit-<domain>`.
- Package shared components as buildable Angular libraries, not as applications or Module Federation remotes, and consume them as libraries through path aliases and the shared Module Federation runtime.
- Use this layer for components that two or more widgets need identically and that contain widget-domain or workbench-adjacent behaviour but are not the widget shell chrome.
- One Nx library per cohesive component family or domain follows the `libs/design-system/<domain>` grouping rule; do not create one library per component, and start with a single domain package for the first real shared component.
- Mirror the `libs/widget-frame` package setup with ng-packagr, public `src/index.ts`, docs, README, Sass include paths, and `@design-system/styles` consumption, and use `wk-` selectors and `Wk` class names to distinguish shared widget components from `ds-` design system primitives and `app-` widget and showcase components.
- Keep generic, product-agnostic UI in `@design-system/<domain>` with Storybook stories and density, token, theme, and accessibility coverage; do not move a component into widget-kit only because widgets use it, and use widget-kit only when the component carries widget-domain or workbench-adjacent behaviour.
- Keep widget shell chrome and host-contract UI in `@widget-frame/widget-frame`; shared widget components render widget content and do not import `@widget-frame/widget-frame`, and each widget keeps rendering `app-widget-frame` around the shared content.
- Put shared domain data and API access in `libs/<domain>-service` following the existing `order-service` pattern: `@Service()` singleton, optional `HttpClient`, cold Observables, signal state, mock fixtures with the 1 to 3 second delay, cloning of emitted records, and a reset method.
- Have `@widget-kit/<domain>` components inject the domain service instead of calling `HttpClient` directly, allow a service used only inside one shared component to begin as an internal service in that widget-kit library and move to `libs/<domain>-service` when a second consumer appears or its state must be shared, and keep per-widget mutable state in the widget or component instance with shared singleton state keyed or provider-scoped per widget instance unless it is intentionally shared.
- Data-aware shared components may own the identical loading, error, and retry flow through `rxResource`, while presentational shared components accept data through inputs and expose outputs.
- Follow the dependency directions and tags in [ADR 0003](./0003-workspace-dependency-boundaries.md), and register every new `@widget-kit/*` Angular library and shared service library in `createSharedConfig()`.
- Promote components only when reuse is real: keep a component in `apps/widgets/<widget-name>/src/app/components/` until a second widget needs the same component or the shared behaviour is an explicit requirement, then move the component and its styles to the matching shared layer, replace widget-local copies, and keep only widget-specific wrappers, inputs, and host intent mapping in the widget.
- When near-identical components differ only by labels or content, keep one configurable component with slots and inputs instead of forking.

### Composable AG Grid toolkit

- Use AG Grid directly through `<ag-grid-angular>` in each widget, and provide composable capabilities through a shared `@widget-kit/grid` toolkit rather than a grid wrapper component or a general grid directive.
- Each widget owns its `<ag-grid-angular>` element, grid options, row data or datasource, and toolbar; the toolkit provides classes, functions, column rules, theme values, and shared cell components, and does not render the grid or inject hidden template DOM.
- Each grid passes its own `[modules]` array; do not register a global module bundle or bundle Enterprise modules by default, register the client-side row model, pagination, filter, editor, tooltip, and state modules on client-side editable grids, register `InfiniteRowModelModule` with the used pagination and filter modules on server-paged grids, and keep Enterprise modules and licence keys opt-in per grid or widget.
- Keep `AG_GRID_LICENSE_KEY` out of the repository; `createFederationOverrides()` defines `process.env.AG_GRID_LICENSE_KEY` from the build environment, and when `ag-grid-enterprise` is installed the widget bootstrap imports `LicenseManager` from `ag-grid-enterprise`, calls `LicenseManager.setLicenseKey(process.env.AG_GRID_LICENSE_KEY)` when the value is non-empty, and adds `ag-grid-enterprise` to the shared singleton configuration with only the required Enterprise modules on the grids that need them.
- Widgets declare serializable `GridColumnSpec` values and resolve them with `resolveGridColumns()`; built-in rules, shared rule packs, and per-grid column rules apply in that order across selected columns and widgets, column definition edits are applied through `applyGridColumnDefinitions()` and persisted as serializable spec fields, and persisted definitions are merged over the current base spec so callbacks such as tooltips and formatters survive JSON persistence.
- `GridEditController` records cell and column-scoped bulk edits, validates values through column validators, exposes saving and error state, and saves atomically; on failure it reports the error and reverts the affected rows to their committed values, AG Grid inline validation blocks invalid cell commits, and bulk edits validate against the same spec validators before applying.
- `GridStateService` in `@shared-state/shared-state` owns the generic persisted snapshot map shared by host and remotes, and showcase's `GridStateStore` loads and saves snapshots through the local backend contract in [ADR 0010](./0010-state-management-persistence-and-debugging.md), hydrates the shared service, and saves serialized snapshots through a debounced queue.
- Grid keys combine `appId`, `workspaceId`, `widgetId`, and `gridId`, so multiple placements of the same widget in the same or different workspaces stay isolated; widgets pass sanitized saved view state to AG Grid through `initialState`; only column ordering, pinning, sizing, visibility, header names, sort, filter, row group, aggregation, pivot, and show values as are persisted; pagination, scroll, focus, selection, and find state are not persisted; `GridStateController` filters AG Grid `stateUpdated` events to tracked sources, debounces writes, and flushes synchronously before the grid is disposed; and removing a widget prunes every grid snapshot for that app, workspace, and widget instance.
- Community server-paged grids use AG Grid's Infinite Row Model through `GridInfiniteQueryController` and drive an external `ds-paginator`; AG Grid provides the sort and filter model to the datasource, and the backend query adapter applies filtering and sorting to the full dataset before slicing the requested page.
- The toolkit translates AG Grid filter models into a typed `GridFilter` contract and fails loudly on unsupported filter shapes instead of silently filtering the loaded page, `createServerSideDatasource()` is prepared for the Enterprise Server-Side Row Model when Enterprise modules are added later, and toolkits and shared components consume domain services rather than calling the backend directly.
- `dsGridTheme` uses the AG Grid Theming API (`themeQuartz`) with design-system CSS custom properties so token library, colour scheme, and density changes apply without rebuilding the theme; a custom theme part styles the AG Grid pagination panel to align with `ds-paginator` in layout, labels, height, spacing, focus, hover, and active page treatment; `ds-paginator` remains the shared paginator for non-grid surfaces; and widgets refresh row height and redraw rows when design-system density changes.
- Shared cells include status and boolean badge renderers, an action cell renderer with a real button, tooltip rendering, and loading, empty, and no-matching-rows overlays; grids provide an action context and the widget adapts the action event to its channel identity and publishes through `injectWidgetChannel()`, while the toolkit does not hardcode channel identity or widget-specific message payloads.
- Widgets enable AG Grid development validations through `enableGridDevValidations()` in development mode, and E2E tests fail on AG Grid console errors or warnings.
- Widget remotes use `resource()` from `@angular/core` rather than `rxResource()` from `@angular/core/rxjs-interop` when they own async loading state, because Angular's internal `rxjs-interop` chunks carry their own injection-context state and are not shared by the Module Federation configuration, so `rxResource()` inside a remote throws outside an injection context in the host; the host application may continue to use `rxResource()`.

## Alternatives considered

- **Add the frame to `@design-system/ui` or a new `@design-system/*` package** - rejected because the frame encodes showcase workbench concerns such as Gridster drag handles, widget instance tags, grid layout size, and widget management actions, which do not belong in the design system.
- **Keep `ds-card` in widgets and wrap the remote widget with a host-only frame** - rejected because a host-rendered frame cannot expose a widget-level header slot to remote widget templates, and widgets would still duplicate card chrome.
- **Keep the widget toolbar in `WorkspaceGrid` and only add a stretchable card** - rejected because the requirement moves the toolbar into the frame header so the header and shell live with the widget.
- **Duplicate a frame component in each widget remote** - rejected because it repeats markup, styles, and accessibility behaviour across every widget and the generator.
- **Pass toolbar actions through new callback inputs** - rejected because the typed `onAction` callback already carries host intents and extending `WidgetAction` keeps the contract smaller.
- **Place the frame in `libs/shared-state`** - rejected because that package owns generic contracts and cross-remote state, not Angular shell UI.
- **Put shared widget components in the design system** - rejected because the design system must remain product-agnostic and must not own domain models, API calls, workbench behaviour, or widget-specific state.
- **Import a component from one widget remote into another** - rejected because it couples independent builds and deployments, breaks remote isolation, and conflicts with [ADR 0004](./0004-widget-remotes-and-shared-runtime.md).
- **Create a dedicated shared UI app or Module Federation remote that exposes the components and load them at runtime** - rejected because an app is a deployable unit with its own bootstrap and deployment lifecycle, and loading shared UI from a remote would make widget rendering depend on another remote being available, discovered, and version-compatible; libraries already share one module and service identity through `createSharedConfig()` while keeping build-time type safety.
- **Duplicate identical components in each widget** - rejected because markup, styles, accessibility, and data behaviour diverge and repeated fixes multiply; single-consumer components stay local instead.
- **Put shared components in `@shared-state/shared-state`** - rejected because that package owns generic contracts and cross-remote state, not Angular UI, and would pull widget-specific state into a shared package.
- **Put shared components in showcase and import them from widgets** - rejected because remotes cannot depend on the host application and would become coupled to one host build.
- **Use one large shared widget component library for everything or one Nx library per component** - rejected because unrelated domains would share one dependency graph and release boundary, while per-component libraries add project overhead without ownership or dependency isolation benefits.
- **Require all shared components to be purely presentational or embed `HttpClient` calls directly in shared components** - rejected because an identical data-backed component that owns its loading, error, and retry flow is a valid shared unit, while transport in the component couples UI to transport and bypasses the service and mock rules.
- **Keep one `type:widget` tag for remotes and libraries** - rejected because it allows widget-to-widget imports in the module boundary configuration.
- **Wrap AG Grid in a shared grid component** - rejected because widgets would lose direct access to AG Grid options, events, and module registration, and every new grid feature would need to be proxied through wrapper inputs.
- **Create a general grid directive that injects theme, loading, and state services** - rejected because a directive fixes the markup and behaviour for every grid, makes selective feature opt-in harder, and recreates hidden coupling.
- **Bundle all AG Grid modules in one shared registration** - rejected because every grid would ship unused features and Enterprise modules could not stay opt-in.
- **Keep a live grid registry in showcase** - rejected because host state would depend on AG Grid runtime instances, break independent remote deployment, and not fit the host-widget contract.
- **Apply server filters only to the loaded page in the client-side row model** - rejected because filtering and sorting would ignore rows outside the current page and produce incorrect results on perceived full-dataset data; the Infinite Row Model is AG Grid's Community feature for server-side filtering, sorting, and paging.
- **Use the Enterprise Server-Side Row Model now** - deferred because there is no Enterprise dependency or licence yet; the datasource adapter and per-grid module registration keep the migration path open.
- **Put backend calls directly in the grid toolkit** - rejected because domain services own API calls and fixture behaviour in this workspace; the toolkit owns only query translation and controller mechanics.
- **Commit a licence key or build it into shared source** - rejected because licence keys are secrets and must come from the build environment or CI.
- **Let AG Grid and `ds-paginator` diverge visually** - rejected because two pagination experiences in one design system would feel inconsistent; the AG Grid pagination panel uses a theme part and locale labels aligned with `ds-paginator`.
- **Use `rxResource()` in widget remotes** - rejected for remotes because Module Federation does not share the internal Angular chunks used by `@angular/core/rxjs-interop`, which breaks the injection context; `resource()` from `@angular/core` avoids the second copy.
- **Persist pagination and scroll state in the grid snapshot** - rejected because the user decided pagination is not part of saved state; saved view state is limited to column and data view configuration.

## Consequences

### Positive

- Every widget remote renders one consistent header and shell in the host and standalone previews, the frame fills the Gridster item, and widgets can add header and footer components through widget-level projection slots.
- Widgets can share complex components without importing each other or the host, and the boundary is enforced by Nx tags instead of convention.
- Shared components need no remote manifest entries, remote loading states, or host discovery; they are consumed as libraries through the existing shared runtime, while generic primitives still belong to the design system and domain-aware shared components gain an explicit home.
- Widgets keep full AG Grid autonomy while reusing consistent column rules, editing, state persistence, theming, cells, and server-query helpers, and grids pay only for the modules and features they register.
- `ds-paginator` and the AG Grid pagination panel share token-driven visual rules and labels while remaining distinct components for grid and non-grid use, and removal prunes only that widget placement's grid state.

### Negative

- The host contract now carries frame toolbar data and `edit` and `remove` actions, and `WorkspaceGrid` no longer owns widget toolbar markup or styles.
- Shared components with API calls keep transport in reusable domain services, and shared singleton services expose shared state across widgets, so components that need per-widget isolation must use inputs, keys, or provider scoping deliberately.
- Every new `@widget-kit/*` package requires a path alias, shared runtime registration, boundary tags, docs, and README.
- Independent deployment of remotes with different shared library versions needs a versioning decision later because `createSharedConfig()` currently shares workspace libraries with `requiredVersion: "^0.0.0"` and the `loaded-first` strategy, so the first loaded version can satisfy every remote.
- `@widget-kit/grid` must be registered in `createSharedConfig()` and kept free of showcase imports and widget-specific contracts; showcase gains a generic persisted grid-state endpoint, load-before-mount timing, removal pruning, and a debug bridge entry.
- Callback fields in column specs are not serialized, persisted definitions are merged with current base specs so callbacks survive reload, and widget remotes must avoid `rxResource()` and use `resource()` for Promise-based loaders or Observable pipelines.
- Tests and validation cover editing, validation, bulk save, failure revert, server paging, sorting, filtering, action broadcast, persisted state across reload, placement isolation, state pruning, and AG Grid dev-validation diagnostics.

### Neutral

- New widget remotes generated by `@workspace/widget-plugin:widget-library` use the frame and widget-kit conventions by default.
- The widget generator, `widget-manager`, `widget-kit-manager`, `ds-manager`, `state-management`, `mock-services-manager`, and `styling-manager` skills, instruction files, and root workspace docs describe the shared widget layers.
- Future work includes a custom design-system cell editor for select columns with label display, an automated enterprise module and licence flow, and visual snapshots for grid and pagination parity.

## References

- [widget-frame.md](../../libs/widget-frame/docs/widget-frame.md)
- [shared-widget-components.md](../shared-widget-components.md)
- [widget-contract.md](../../libs/shared-state/docs/widget-contract.md)
- [workspace-widgets.md](../../apps/showcase/docs/workspace-widgets.md)
- [widget-library.md](../../tools/widget-plugin/docs/widget-library.md)
- [order-service.md](../../libs/order-service/docs/order-service.md)
- [Grid toolkit docs](../../libs/widget-kit/grid/docs/index.md)
- [Grid state docs](../../libs/widget-kit/grid/docs/grid-state.md)
- [Persisted widget state docs](../../libs/shared-state/docs/widget-state-persistence.md)
- [Core Grid widget docs](../../apps/widgets/core/data-display/core-grid/docs/core-grid.md)
- [widget-kit-manager skill](../../.agents/skills/widget-kit-manager/SKILL.md)
- [widget-manager skill](../../.agents/skills/widget-manager/SKILL.md)
- [state-management skill](../../.agents/skills/state-management/SKILL.md)
- [styling-manager skill](../../.agents/skills/styling-manager/SKILL.md)
- [mock-services-manager skill](../../.agents/skills/mock-services-manager/SKILL.md)
- `libs/widget-frame/src/lib/widget-frame/widget-frame.ts`
- `apps/showcase/src/app/features/workbench/components/workspace-grid/workspace-grid.ts`
- `apps/showcase/src/app/features/workbench/components/remote-widget/remote-widget.ts`
- `tools/module-federation/shared.ts`
- `eslint.config.mjs`
- [ADR 0003: Workspace Dependency Boundaries](./0003-workspace-dependency-boundaries.md)
- [ADR 0004: Widget Remotes and Shared Runtime](./0004-widget-remotes-and-shared-runtime.md)
- [ADR 0010: State Management, Persistence, and Debugging](./0010-state-management-persistence-and-debugging.md)
