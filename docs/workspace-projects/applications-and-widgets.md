# Applications and Widgets

Part of the [Workspace Projects](../workspace-projects.md) reference.

## widgets

Each showcase widget is an independently deployable Angular Module Federation remote under `apps/widgets/<domain>/<widget-group>/<widget-name>` with Nx project name `widgets-<widget-name>`, where the domain folder matches its `domain:<id>` tag, the group matches `configuration/domains/<domain>.json`, and the widget type ID remains stable through moves.
Each remote exposes `./Widget` from `src/widget.ts` and `./Metadata` from `src/app/constants/<widget-name>.metadata.ts`, builds `remoteEntry.js` to the stable artifact path `dist/apps/widgets/<widget-name>/browser`, and keeps its main component at `src/app/<widget-name>.{ts,html,scss}`, child components under `src/app/components/`, models under `src/app/models/`, constants under `src/app/constants/`, and state services and helpers under `src/app/state/` for complex widgets.
The shared widget inventory requires grouped paths, validates registered capability groups and rejects duplicate Nx project, widget type, container or port entries.
Widgets use the single content `host` input typed as `WidgetHostInputs` from `@shared-state/shared-state` (`appId`, `widgetId`, `workspaceId`, `onAction`, and optional `dialog` context), render content inside `app-widget-content` from `@widget-frame/widget-frame`, persist widget-owned state through `PersistedWidgetState<T>` and `WidgetStateService`, and keep non-persisted host seed state in `SharedStateService` as a fallback. The host owns `app-widget-frame` across workspace, window, and preview variants.
Widgets can open another widget in a host-owned resizable dialog through `HostCommandType.WidgetDialogOpen`; the host resolves the target by `widgetType` and passes optional read-only context through `host().dialog.context`; see [widget-dialogs.md](../../apps/showcase/docs/widget-dialogs.md).
Widgets own transient view state in signals and use `linkedSignal()` for state that resets when its source changes.
Each widget keeps its state interfaces, defaults, and type guards in its own `src/app/models/` and `src/app/constants/` folders so widget projects stay decoupled.
Components needed identically by multiple widgets belong in `libs/widget-kit/<domain>` through the `widget-kit-manager` skill, never in another widget; see [shared-widget-components.md](../shared-widget-components.md).
The standalone preview in `src/remote/remote-shell.ts` passes one `host` object with `appId`, `widgetId`, and `workspaceId` of `"preview"` plus frame defaults and a no-op `onAction`.
Remotes share singleton Angular, RxJS, `@interop/interop`, `@shared-state/shared-state`, `@widget-frame/widget-frame`, `@widget-kit/grid`, `@widget-kit/chart`, `@widget-kit/chat`, `@widget-kit/instrument`, `ag-grid-angular`, `ag-grid-community`, `highcharts` and its ESM module specifiers, `@date-service/date-service`, `@chat-service/chat-service`, `@order-service/order-service`, `@instrument-service/instrument-service`, `@research-service/research-service`, `@portfolio-service/portfolio-service`, `@user-directory-service/user-directory-service`, and design system runtimes through `tools/module-federation/shared.ts` and use `@module-federation/enhanced/rspack` via `tools/module-federation/rspack.ts`.
`createFederationOverrides()` also defines `process.env.AG_GRID_LICENSE_KEY` from the build environment so future Enterprise licence usage can read it without committing a key; see [grid.md](../../libs/widget-kit/grid/docs/grid.md#enterprise-licensing).
Builds and dev servers use Rspack 2 through `@nx/angular-rspack` `createConfig` and `@nx/rspack/plugin` inferred targets; the plugin is registered in `nx.json`.
Rspack configs use `createFederatedIndexConfig()` for `index`, which removes the generated `styles.js` classic script from the standalone index to avoid executing duplicate Module Federation runtime code and `import.meta` errors.
The `core-grid` widget demonstrates the shared AG Grid toolkit with two grid presentations and distinct per-grid module arrays; see [core-grid.md](../../apps/widgets/core/data-display/core-grid/docs/core-grid.md).
The `core-chart` widget demonstrates the shared Highcharts toolkit with order flow, quote volume, and order mix modes, design-system theming, persisted chart state, and interop point selection; see [core-chart.md](../../apps/widgets/core/data-display/core-chart/docs/core-chart.md).
The `core-filter` widget composes country, date, industry, company, and rating filters with design system select, autocomplete, chip, toggle, datepicker, and expansion panel components, binds host state through a component-provided store, and broadcasts a filter summary on the app channel through `injectInterop()`; see [core-filter.md](../../apps/widgets/core/data-discovery/core-filter/docs/core-filter.md).
The `core-chat` widget streams mock assistant replies through `@chat-service/chat-service`, composes `@widget-kit/chat`, and keeps conversation state in a component-provided store that implements `ChatTransport`; see [core-chat.md](../../apps/widgets/core/collaboration/core-chat/docs/core-chat.md).
The `security-search` widget searches mock securities through `@instrument-service/instrument-service` and publishes `research.instrument-selected.v1` with a fixture identifier payload; see [security-search.md](../../apps/widgets/investment-research/issuer-research/security-search/docs/security-search.md).
The `credit-ratings` widget uses `WkInstrumentPanel` from `@widget-kit/instrument` to follow that message and resolves credit ratings through `@research-service/research-service`; see [credit-ratings.md](../../apps/widgets/investment-research/issuer-research/credit-ratings/docs/credit-ratings.md).
The `portfolio-exposure` widget uses `WkInstrumentPanel` from `@widget-kit/instrument` to follow the same message and resolves portfolio exposure through `@portfolio-service/portfolio-service`; see [portfolio-exposure.md](../../apps/widgets/portfolio-management/portfolio-analysis/portfolio-exposure/docs/portfolio-exposure.md).
The `order-blotter` widget is the trading execution example that loads mock orders from `@order-service/order-service` and renders summary counts and a design-system table; see [order-blotter.md](../../apps/widgets/trading-execution/order-management/order-blotter/docs/order-blotter.md).
Widget remotes use `resource()` from `@angular/core` instead of `rxResource()` for async loading state because Module Federation does not share the internal Angular `rxjs-interop` chunks; host code may continue using `rxResource()`.

Key paths:

- `apps/widgets/<domain>/<widget-group>/<widget-name>/module-federation.config.ts` - typed remote container name, `./Widget` and `./Metadata` exposes, shared config, and `loaded-first` share strategy.
- `apps/widgets/<domain>/<widget-group>/<widget-name>/rspack.config.ts` - `createConfig` options, production and development configurations, dev server port and headers, and shared federation overrides.
- `apps/widgets/<domain>/<widget-group>/<widget-name>/src/main.ts`, `bootstrap.ts`, `widget.ts`, `remote/remote-shell.ts` - remote bootstrap, standalone preview, and exposed widget default export.
- `apps/widgets/<domain>/<widget-group>/<widget-name>/src/app/<widget-name>.{ts,html,scss}` - main widget component split into `.ts`, `.html`, and `.scss` files.
- `apps/widgets/<domain>/<widget-group>/<widget-name>/src/app/components/` - widget-local child components that keep the widget composable.
- `apps/widgets/<domain>/<widget-group>/<widget-name>/src/app/models/` - widget domain interfaces, types, and guards.
- `apps/widgets/<domain>/<widget-group>/<widget-name>/src/app/constants/` - widget options, messages, defaults, keys, and the widget-level `WidgetMetadata` file.
- `apps/widgets/<domain>/<widget-group>/<widget-name>/src/app/state/` - widget-local state services and helpers for complex widgets.
- `apps/widgets/<domain>/<widget-group>/<widget-name>/storybook/` - widget Storybook stories, mocks, and `storybook/tsconfig.json`; see [storybook.md](../storybook.md).
- `tools/module-federation/shared.ts` - shared singleton Angular, RxJS, AG Grid, Highcharts, widget-frame, widget-kit, interop, shared-state, date and mock service, and design system runtime config.
- `tools/module-federation/rspack.ts` - Rspack Module Federation overrides for remotes, hosts, chunking, dev server client injection, the federated index transformer, and the `AG_GRID_LICENSE_KEY` build-time define.

Widget remotes use `scope:widgets`, `type:widget-remote`, and one `project:<id>` and `domain:<id>` ownership pair validated by `npx nx run projects:check`; shared widget libraries such as `libs/widget-frame` and `libs/widget-kit/<domain>` use `scope:widgets` and `type:widget-lib`.
The eight core remotes belong to `showcase-examples` under `core`; `security-search` and `credit-ratings` belong to `issuer-research` under `investment-research`; `portfolio-exposure` belongs to `portfolio-exposure` under `portfolio-management`; and `order-blotter` belongs to `order-execution` under `trading-execution`; see [domain-ownership.md](../../configuration/docs/domain-ownership.md).
Neither tag permits dependencies on a `type:widget-remote` or `type:app` project; see [dependency boundaries](../design-system-development.md#dependency-boundaries) for the canonical tag table.
Widget Rspack configs include `stylePreprocessorOptions.includePaths` for `libs/design-system/styles/scss`.

Create a widget remote with the local generator, which requires a registered owning project and domain widget group, writes a lifecycle record and stops editing host files:

```sh
npx nx g @workspace/widget-plugin:widget-library notes --project issuer-research --group issuer-research
npx nx run local-widget-host:sync-manifest
npx nx run projects:sync-codeowners
```

## showcase

`showcase` is an Angular Module Federation host application in `apps/showcase` that consumes components from the design system packages and loads widget remotes at runtime.
`npx nx run showcase:local` starts only showcase on port `4200`, proxies `/api` to the local backend, and points its manifest proxy at the local widget gateway; run the backend with `npx nx run local-backend:serve`, the gateway with `npx nx run local-widget-host:serve`, and selected widget dev servers with `npx nx run local-widget-host:serve-widgets --widgets=<names>`.
`apps/showcase/src/main.ts` loads runtime configuration through `src/app/core/config/runtime-config.ts`, fetches the configured remote manifest (by default `apps/showcase/public/module-federation.manifest.json`) through `src/app/core/federation/remote-manifest.ts`, and registers the remotes with `@module-federation/enhanced/runtime` before bootstrapping.
When runtime configuration sets `catalogueUrl`, the host skips the development manifest and `WidgetCatalog` loads data-only entries, remote registrations and a pinned `catalogueRevision` from the deployed catalogue instead, restricting remote origins with `allowedRemoteOrigins`.
`apps/showcase/public/runtime-config.json` overrides the manifest URL, optional catalogue URL, allowed remote origins, API base URL, auth mode, and hash routing per environment.
`WidgetCatalog` discovers widget metadata from each manifest remote's `./Metadata` expose at runtime, or reads deployed catalogue metadata directly without executing `./Metadata`; the workbench resolves widget types through that catalog, loads `./Widget` through `RemoteWidgetLoader`, models loading with `resource()`, and renders it through `NgComponentOutlet`, with disabled catalogue entries rendering the `widget-unavailable` placeholder.
The host passes the shared host contract from `@shared-state/shared-state` as the single `host` input, can seed non-persisted widget state from `@testing-utils/testing-utils` when fixtures exist, hydrates persisted widget state through `WidgetStateStore`, and handles widget actions in `WorkspacePage`.
The app signs in through a simulated OAuth PKCE flow backed by the local backend, then shows the permanent Apps tab, admin-only Compositions and Lifecycle tabs, a combined Apps page with Directory and My apps views, closable app tabs opened from app cards at kebab-case app routes, and a user menu with session role and group entries, token library, light and dark mode, component size, and logout controls.
The app editor uses a controlled category select backed by `GET /api/app-categories`, and app cards resolve their category accent line through the route-scoped `AppCategoriesStore` with neutral fallback.
The admin-only Compositions tab hosts composition authoring with catalogue search, placement and required-link editing, versioned import and export, and publish-time validation; see [compositions.md](../../apps/showcase/docs/compositions.md).
The local backend seeds built-in apps into the shared app catalog with workspaces and initial widget placements: `Interopability Test` hosts the messaging widgets, `Console Lab` demonstrates host commands, navigation lock, notifications, and app channels, `Orders` hosts `core-grid` and `core-chart`, and `AI Chat` hosts the streaming `core-chat` assistant widget.
Reviewed seeds under `configuration/apps/<workflow-id>/app.json` add the pilot apps, the trading execution example and the workflow apps `Research Task Routing`, `Client Reporting`, `Operational Risk`, `Regulatory Filings`, `Finance Ledger`, `Treasury Operations`, `People Rewards`, `Data Catalog`, `Analytics Workbench` and `Case Management` to the same catalog, and the matching `composition.json` fixtures seed shared compositions for the pilot, trading execution and the workflow owners.
See [launch-gates.md](../../configuration/docs/launch-gates.md) for the onboarding owners and workflow table.
Each workspace renders a resizable, collapsible sidebar beside an angular-gridster2 grid with drag and resize, a floating widget menu, editor dialogs, and keep-alive tabs and workspaces so widgets keep local state and channel subscriptions while hidden.
Below `lg`, the workbench uses a drawer sidebar, a fixed-height stacked widget feed with full-width cards and move up and down controls, a docked widget menu, and safe-area shell padding for mobile viewports.
Roles and capabilities gate widget management, app and workspace catalog management, and app channel switching, while effective access decisions mark apps and widgets visible, locked, or hidden.
OAuth sessions, the shared app and workspace catalog, design system preferences, workspace widgets, favourite app IDs, app channel selections, and generic widget state snapshots are stored in the local backend and loaded through `HttpClient` instead of `localStorage`; only the transient PKCE request lives in `sessionStorage`.
Source is organized into app-wide infrastructure under `src/app/core/` (`auth/`, `backend/`, `config/`, `federation/`, `host/`, `state/`, `utils/`), the application shell under `src/app/shell/`, and peer feature areas under `src/app/features/apps/`, `src/app/features/auth/`, `src/app/features/compositions/`, and `src/app/features/workbench/` with `components/`, `constants/`, `models/`, `services/`, and `state/` folders where needed.
Shared feature state lives in `src/app/features/<feature>/state/` with the `.store.ts` suffix, shell navigation state lives in `src/app/shell/state/shell-navigation.store.ts`, and component-local state stays in the component.

Key paths:

- `apps/showcase/src/index.html` - viewport meta with `viewport-fit=cover` and `interactive-widget=resizes-content`.
- `apps/showcase/src/main.ts` - loads runtime configuration, fetches the configured remote manifest in preview mode, and starts the host.
- `apps/showcase/src/bootstrap.ts` - bootstraps the Angular host application.
- `apps/showcase/public/module-federation.manifest.json` - generated local development manifest written from the widget inventory; regenerate with `npx nx run local-widget-host:sync-manifest` and do not edit by hand.
- `apps/showcase/public/runtime-config.json` - runtime defaults for the manifest URL, API base URL, auth mode, and hash routing.
- `apps/showcase/module-federation.config.ts` and `rspack.config.ts` - host federation config using the shared runtime.
- `apps/showcase/src/app/app.routes.ts` and `app.config.ts` - route guards, route-scoped stores, host bridge registration, HTTP client, and default design system configuration.
- `apps/showcase/src/app/core/config/runtime-config.ts` and `api-base-url.interceptor.ts` - runtime configuration loading and API base URL resolution and interception.
- `apps/showcase/src/app/core/federation/remote-manifest.ts` - cached fetch of the configured manifest and remote registration.
- `apps/showcase/src/app/core/federation/widget-catalog.ts` - runtime widget metadata discovery from manifest remotes or the deployed catalogue.
- `apps/showcase/src/app/core/federation/widget-remote.constants.ts` - expose names for widget components and metadata.
- `apps/showcase/src/app/features/compositions/` - composition authoring page, editor, catalogue search, import and export dialogs, models, persistence and route store.
- `apps/showcase/src/app/features/workbench/services/remote-widget-loader.ts` - caches remote component promises per widget type and allows retries.
- `apps/showcase/src/app/core/auth/auth.guard.ts`, `features/auth/`, and `core/backend/oauth-api.ts` - OAuth guard, authorize and callback pages, and validated OAuth HTTP requests.
- `apps/showcase/src/app/core/state/auth.service.ts` and `access.service.ts` - session validation, sign-in and logout, and effective access state.
- `apps/showcase/src/app/core/host/showcase-host-bridge.ts` - host command handler for app opening, navigation lock, and notifications.
- `apps/showcase/src/app/core/state/design-system-preferences.ts` and `design-system-preferences.service.ts` - validated design system preferences loaded from and saved to `/api/me/preferences`.
- `apps/showcase/src/app/core/state/widget-state.persistence.ts` and `widget-state.store.ts` - `/api/me/widget-state` persistence helper and host store that connects, hydrates, saves, resets, and prunes widget state.
- `apps/showcase/src/app/core/state/navigation-lock.service.ts` and `notification-center.service.ts` - session navigation lock and notification center state.
- `apps/showcase/src/app/shell/shell.ts`, `shell/state/shell-navigation.store.ts`, `shell/components/shell-tabs/shell-tabs.ts`, `shell/components/shell-user-menu/shell-user-menu.ts`, and `shell/components/shell-app-tab/shell-app-tab.ts` - application shell composition, tab strip, user menu, keep-alive app tab panel, open app ID state, derived tabs, app opening, URL reconciliation, navigation lock checks, catalog cleanup, and snackbar feedback.
- `apps/showcase/src/app/shell/constants/shell-tabs.constants.ts`, `shell/models/shell-tab.model.ts`, and `shell/services/shell-route.service.ts` - fixed tab descriptors, app tab types and conversion, route parsing, active-route matching, and canonical paths.
- `apps/showcase/src/app/shell/state/shell-catalog-snapshot.ts`, `core/state/app-identity.ts`, and `shell/services/showcase-debug-bridge.service.ts` - catalog ID diffs, stable app and workspace IDs, and the dev-only `__showcase` console bridge.
- `apps/showcase/src/app/shell/components/notification-center/` - notification bell trigger, panel, and unread state UI.
- `apps/showcase/src/app/features/apps/` - combined Apps page, Directory and My apps views, app cards, app editor dialog, catalog model, app catalog store and persistence, app category registry model and route-scoped store and persistence, and user app favourites store and persistence.
- `apps/showcase/src/app/features/workbench/workspace-page.ts` - active workspace tab page, workspace selection, and widget handlers.
- `apps/showcase/src/app/features/workbench/components/` - workspace sidebar, channel selector, workspace grid, remote widget, widget dialog host and card, widget menu, and widget and workspace editor dialogs.
- `apps/showcase/src/app/features/workbench/state/` - workbench, widget layout, workspace selection, workspace sidebar, app channel, and widget dialog stores and persistence.

- `apps/showcase/src/app/features/workbench/models/workbench.model.ts` - tab, workspace, widget instance, editor, and seed types.
- `apps/showcase/proxy.local.config.cjs` and `apps/showcase/rspack.config.ts` - local manifest and `/api` proxy used by `showcase:local`.
- `apps/showcase/src/app/core/federation/deployed-widget-catalogue.ts` - data-only deployed catalogue snapshot parser and validation.
- `tools/releases` - release descriptor, pointer, catalogue and immutable asset validation and publication tooling; see [widget-release-model.md](../../configuration/docs/widget-release-model.md).
- `apps/showcase/docs/index.md` - package docs index, including state management, Module Federation host setup, runtime configuration, top bar controls, auth, host commands, app channels, and workspace behavior.
- `tests/shell/mobile.spec.ts` - Playwright coverage for phone portrait and landscape shell, compact workbench, dialogs, and menus.
- `tests/shell/widget-dialogs.spec.ts` - Playwright coverage for host-owned widget dialogs, resizing, maximize behavior, cleanup, and mobile bottom sheets.

The application build uses Rspack through `@nx/angular-rspack` and `@nx/rspack/plugin` inferred targets, and writes output to `dist/apps/showcase/browser`.
