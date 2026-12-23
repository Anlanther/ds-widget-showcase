# Workspace Projects

This reference describes each Nx project in the workspace, its package or application name, key paths, and build outputs.
[workspace.md](./workspace.md) covers the workspace configuration and common commands, and [docs/index.md](./index.md) links each package's own documentation index.

## design-system component libraries

Each Angular component family has its own Nx library, npm package, `project.json`, `ng-package.json`, `src/index.ts`, `README.md`, and `docs/` folder.
All design system component libraries use the `ds` Angular component prefix, depend on `@design-system/tokens` (and most also on `@design-system/ui`), consume `@design-system/styles` through Sass include paths, and write build output to `dist/libs/design-system/<package>`.
`@design-system/pipes` is the exception: it depends on `@date-service/date-service` for date formatting and has no token, style, or component dependencies.

| Project                    | Location                        | Package                     | Contents                                                                                            |
| -------------------------- | ------------------------------- | --------------------------- | --------------------------------------------------------------------------------------------------- |
| `design-system`            | `libs/design-system/ui`         | `@design-system/ui`         | Provider, service, density directive, and primitives including message bubble and typing indicator. |
| `design-system-navigation` | `libs/design-system/navigation` | `@design-system/navigation` | Lists, navigation lists, tabs, tab bars, and steppers.                                              |
| `design-system-forms`      | `libs/design-system/forms`      | `@design-system/forms`      | Form controls, inputs, and the composer.                                                            |
| `design-system-overlays`   | `libs/design-system/overlays`   | `@design-system/overlays`   | Menus, dialogs, bottom sheets, snackbars, and tooltips.                                             |
| `design-system-layout`     | `libs/design-system/layout`     | `@design-system/layout`     | Stack, inline, dividers, toolbars, grid lists, and sidenavs.                                        |
| `design-system-data`       | `libs/design-system/data`       | `@design-system/data`       | Sort headers, tables, and paginators.                                                               |
| `design-system-disclosure` | `libs/design-system/disclosure` | `@design-system/disclosure` | Accordions and expansion panels.                                                                    |
| `design-system-pickers`    | `libs/design-system/pickers`    | `@design-system/pickers`    | Date and time pickers.                                                                              |
| `design-system-pipes`      | `libs/design-system/pipes`      | `@design-system/pipes`      | Shared pipes including `dsDate` date formatting.                                                    |
| `design-system-tree`       | `libs/design-system/tree`       | `@design-system/tree`       | Draggable tree with CRUD editing and node slot templates.                                           |

Key paths:

- `libs/design-system/ui/src/lib/core/` - design system provider, service, config, density directive, and `DsMediaQueryService`.
- `libs/design-system/ui/src/lib/components/` - foundational standalone components, each split into `.ts`, `.html`, `.scss`, and `.stories.ts` files.
- `libs/design-system/ui/.storybook/` - Storybook configuration, preview providers, and preview styles for every design system package.
- `tsconfig.base.json` - defines the `@design-system/*` path aliases.
- `libs/design-system/ui/docs/` - shared component conventions and `@design-system/ui` component docs.
- Each component package's `docs/` folder - package documentation index and component docs.
- `libs/design-system/tokens/docs/` - token documentation.
- `libs/design-system/styles/docs/` - shared Sass helper documentation and include path setup.
- `docs/design-system.md` - overview, package layout, quick start, and showcase application summary.
- `docs/design-system-development.md` - component and token workflows, Storybook, dependency boundaries, release configuration, and checks.

The `ui`, form, and picker libraries declare `@angular/forms` as a peer dependency.
Component library builds use the `@nx/angular:package` executor.

## design-system-tokens

`design-system-tokens` is published as `@design-system/tokens`.
It owns the framework-agnostic token contract, named token libraries with light and dark palettes, shared density scales, generated defaults, static CSS variables, and token types.

Key paths:

- `libs/design-system/tokens/themes/` - source files for the `indigo-slate`, `amber-sand`, and `sage-mist` token libraries.
- `libs/design-system/tokens/density.json` - source of truth for shared density token values.
- `libs/design-system/tokens/scripts/generate.mjs` - generator for typed token libraries and static CSS.
- `libs/design-system/tokens/src/lib/generated/themes.ts` - generated token library definitions and default token objects.
- `libs/design-system/tokens/tokens.css` - generated static CSS custom properties for every token library, color scheme, and density.
- `libs/design-system/tokens/src/lib/css.ts` - runtime CSS generation for token overrides.
- `libs/design-system/tokens/src/lib/breakpoints.ts` - shared `DS_BREAKPOINTS` values and breakpoint media query helpers.
- `libs/design-system/tokens/docs/design-system-tokens.md` - token source, generation, static CSS, runtime theming, and density behavior.

Use `npx nx run design-system-tokens:generate` after editing token library or density sources.
Use `npx nx run design-system-tokens:check-generated` to verify generated artifacts in CI.
The build uses `@nx/js:tsc` and writes output to `dist/libs/design-system/tokens`.

## design-system-styles

`design-system-styles` is published as `@design-system/styles`.
It owns the framework-agnostic Sass mixins, functions, breakpoints, and base reset helpers that emit semantic `--ds-*` custom properties.

Key paths:

- `libs/design-system/styles/scss/` - public Sass partials including `_breakpoints.scss`, `_interaction.scss`, and `_viewport.scss`, plus the `_index.scss` entry point.
- `libs/design-system/styles/scripts/build.mjs` - copies the package manifest and Sass sources into `dist/libs/design-system/styles`.
- `libs/design-system/styles/docs/design-system-styles.md` - helper reference, include path setup, and styling rules.

Angular packages set `lib.styleIncludePaths` to `../styles/scss` in `ng-package.json`, and apps and widget remotes set `stylePreprocessorOptions.includePaths` to the workspace path in `rspack.config.ts`.
`@design-system/styles` has no JavaScript runtime entry point and is not added to `tools/module-federation/shared.ts`.

## design-system-icons

`design-system-icons` is published as `@design-system/icons`.
It owns icon definition types and the built-in SVG icon registry.

Key paths:

- `libs/design-system/icons/src/lib/icons.ts` - icon types, built-in registry, and fallback icon.
- `libs/design-system/icons/src/index.ts` - public API entry point.

The build uses `@nx/js:tsc` and writes output to `dist/libs/design-system/icons`.

## widgets

Each showcase widget is an independently deployable Angular Module Federation remote under `apps/widgets/<widget-name>` with Nx project name `widgets-<widget-name>`.
Each remote exposes `./Widget` from `src/widget.ts` and `./Metadata` from `src/app/constants/<widget-name>.metadata.ts`, builds `remoteEntry.js` to `dist/apps/widgets/<widget-name>/browser`, and keeps its main component at `src/app/<widget-name>.{ts,html,scss}`, child components under `src/app/components/`, models under `src/app/models/`, constants under `src/app/constants/`, and state services and helpers under `src/app/state/` for complex widgets.
Widgets use the single `host` input typed as `WidgetHostInputs` from `@shared-state/shared-state` (`appId`, `widgetId`, `workspaceId`, `onAction`, and widget frame chrome fields), render `app-widget-frame` from `@widget-frame/widget-frame` instead of `ds-card`, persist widget-owned state through `PersistedWidgetState<T>` and `WidgetStateService`, and keep non-persisted host seed state in `SharedStateService` as a fallback.
Widgets own transient view state in signals and use `linkedSignal()` for state that resets when its source changes.
Each widget keeps its state interfaces, defaults, and type guards in its own `src/app/models/` and `src/app/constants/` folders so widget projects stay decoupled.
Components needed identically by multiple widgets belong in `libs/widget-kit/<domain>` through the `widget-kit-manager` skill, never in another widget; see [shared-widget-components.md](./shared-widget-components.md).
The standalone preview in `src/remote/remote-shell.ts` passes one `host` object with `appId`, `widgetId`, and `workspaceId` of `"preview"` plus frame defaults and a no-op `onAction`.
Remotes share singleton Angular, RxJS, `@interop/interop`, `@shared-state/shared-state`, `@widget-frame/widget-frame`, `@widget-kit/grid`, `@widget-kit/chart`, `@widget-kit/chat`, `ag-grid-angular`, `ag-grid-community`, `highcharts` and its ESM module specifiers, `@chat-service/chat-service`, `@order-service/order-service`, `@instrument-service/instrument-service`, `@user-directory-service/user-directory-service`, and design system runtimes through `tools/module-federation/shared.ts` and use `@module-federation/enhanced/rspack` via `tools/module-federation/rspack.ts`.
`createFederationOverrides()` also defines `process.env.AG_GRID_LICENSE_KEY` from the build environment so future Enterprise licence usage can read it without committing a key; see [grid.md](../libs/widget-kit/grid/docs/grid.md#enterprise-licensing).
Builds and dev servers use Rspack 2 through `@nx/angular-rspack` `createConfig` and `@nx/rspack/plugin` inferred targets; the plugin is registered in `nx.json`.
Rspack configs use `createFederatedIndexConfig()` for `index`, which removes the generated `styles.js` classic script from the standalone index to avoid executing duplicate Module Federation runtime code and `import.meta` errors.
The `core-grid` widget demonstrates the shared AG Grid toolkit with two grid presentations and distinct per-grid module arrays; see [core-grid.md](../apps/widgets/core-grid/docs/core-grid.md).
The `core-chart` widget demonstrates the shared Highcharts toolkit with order flow, quote volume, and order mix modes, design-system theming, persisted chart state, and interop point selection; see [core-chart.md](../apps/widgets/core-chart/docs/core-chart.md).
The `core-filter` widget composes country, date, industry, company, and rating filters with design system select, autocomplete, chip, toggle, datepicker, and expansion panel components, binds host state through a component-provided store, and broadcasts a filter summary on the app channel through `injectInterop()`; see [core-filter.md](../apps/widgets/core-filter/docs/core-filter.md).
The `core-chat` widget streams mock assistant replies through `@chat-service/chat-service`, composes `@widget-kit/chat`, and keeps conversation state in a component-provided store that implements `ChatTransport`; see [core-chat.md](../apps/widgets/core-chat/docs/core-chat.md).
Widget remotes use `resource()` from `@angular/core` instead of `rxResource()` for async loading state because Module Federation does not share the internal Angular `rxjs-interop` chunks; host code may continue using `rxResource()`.

Key paths:

- `apps/widgets/<widget-name>/module-federation.config.ts` - typed remote container name, `./Widget` and `./Metadata` exposes, shared config, and `loaded-first` share strategy.
- `apps/widgets/<widget-name>/rspack.config.ts` - `createConfig` options, production and development configurations, dev server port and headers, and shared federation overrides.
- `apps/widgets/<widget-name>/src/main.ts`, `bootstrap.ts`, `widget.ts`, `remote/remote-shell.ts` - remote bootstrap, standalone preview, and exposed widget default export.
- `apps/widgets/<widget-name>/src/app/<widget-name>.{ts,html,scss}` - main widget component split into `.ts`, `.html`, and `.scss` files.
- `apps/widgets/<widget-name>/src/app/components/` - widget-local child components that keep the widget composable.
- `apps/widgets/<widget-name>/src/app/models/` - widget domain interfaces, types, and guards.
- `apps/widgets/<widget-name>/src/app/constants/` - widget options, messages, defaults, keys, and the widget-level `WidgetMetadata` file.
- `apps/widgets/<widget-name>/src/app/state/` - widget-local state services and helpers for complex widgets.
- `tools/module-federation/shared.ts` - shared singleton Angular, RxJS, AG Grid, Highcharts, widget-frame, widget-kit, interop, shared-state, service, and design system runtime config.
- `tools/module-federation/rspack.ts` - Rspack Module Federation overrides for remotes, hosts, chunking, dev server client injection, the federated index transformer, and the `AG_GRID_LICENSE_KEY` build-time define.

Widget remotes use `scope:widgets` and `type:widget-remote`, while shared widget libraries such as `libs/widget-frame` and `libs/widget-kit/<domain>` use `scope:widgets` and `type:widget-lib`.
Neither tag permits dependencies on a `type:widget-remote` or `type:app` project; see [dependency boundaries](./design-system-development.md#dependency-boundaries) for the canonical tag table.
Widget Rspack configs include `stylePreprocessorOptions.includePaths` for `libs/design-system/styles/scss`.

Create a widget remote with the local generator:

```sh
npx nx g @workspace/widget-plugin:widget-library notes
```

## showcase

`showcase` is an Angular Module Federation host application in `apps/showcase` that consumes components from the design system packages and loads widget remotes at runtime.
`npx nx run showcase:local` starts only showcase on port `4200`, proxies `/api` to the local backend, and points its manifest proxy at the local widget gateway; run the backend with `npx nx run local-backend:serve`, the gateway with `npx nx run local-widget-host:serve`, and selected widget dev servers with `npx nx run local-widget-host:serve-widgets --widgets=<names>`.
`apps/showcase/src/main.ts` fetches `apps/showcase/public/module-federation.manifest.json` through `src/app/core/federation/remote-manifest.ts` and registers the remotes with `@module-federation/enhanced/runtime` before bootstrapping.
`WidgetCatalog` discovers widget metadata from each manifest remote's `./Metadata` expose at runtime, and the workbench resolves widget types through that catalog, loads `./Widget` through `RemoteWidgetLoader`, models loading with `resource()`, and renders it through `NgComponentOutlet`.
The host passes the shared host contract from `@shared-state/shared-state` as the single `host` input, can seed non-persisted widget state from `@testing-utils/testing-utils` when fixtures exist, hydrates persisted widget state through `WidgetStateStore`, and handles widget actions in `WorkspacePage`.
The app signs in through a simulated OAuth PKCE flow backed by the local backend, then shows permanent Apps and My Apps tabs, closable app tabs opened from app cards at kebab-case app routes, and a user menu with token library, light and dark mode, component size, and logout controls.
The local backend seeds built-in apps into the shared app catalog with workspaces and initial widget placements: `Interopability Test` hosts the messaging widgets, `Console Lab` demonstrates host commands, navigation lock, notifications, and app channels, `Orders` hosts `core-grid` and `core-chart`, and `AI Chat` hosts the streaming `core-chat` assistant widget.
Each workspace renders a resizable, collapsible sidebar beside an angular-gridster2 grid with drag and resize, a floating widget menu, editor dialogs, and keep-alive tabs and workspaces so widgets keep local state and channel subscriptions while hidden.
Below `lg`, the workbench uses a drawer sidebar, a fixed-height stacked widget feed with full-width cards and move up and down controls, a docked widget menu, and safe-area shell padding for mobile viewports.
Roles and capabilities gate widget management, app and workspace catalog management, and app channel switching, while effective access decisions mark apps and widgets visible, locked, or hidden.
OAuth sessions, the shared app and workspace catalog, design system preferences, workspace widgets, favourite app IDs, app channel selections, and generic widget state snapshots are stored in the local backend and loaded through `HttpClient` instead of `localStorage`; only the transient PKCE request lives in `sessionStorage`.
Source is organized into app-wide infrastructure under `src/app/core/` (`auth/`, `backend/`, `federation/`, `host/`, `state/`, `utils/`), the application shell under `src/app/shell/`, and peer feature areas under `src/app/features/apps/`, `src/app/features/auth/`, and `src/app/features/workbench/` with `components/`, `constants/`, `models/`, `services/`, and `state/` folders where needed.
Shared feature state lives in `src/app/features/<feature>/state/` with the `.store.ts` suffix, shell navigation state lives in `src/app/shell/state/shell-navigation.store.ts`, and component-local state stays in the component.

Key paths:

- `apps/showcase/src/index.html` - viewport meta with `viewport-fit=cover` and `interactive-widget=resizes-content`.
- `apps/showcase/src/main.ts` - fetches the remote manifest and registers remotes.
- `apps/showcase/src/bootstrap.ts` - bootstraps the Angular host application.
- `apps/showcase/public/module-federation.manifest.json` - remote container URLs for development; replace URLs per environment when deploying.
- `apps/showcase/module-federation.config.ts` and `rspack.config.ts` - host federation config using the shared runtime.
- `apps/showcase/src/app/app.routes.ts` and `app.config.ts` - route guards, route-scoped stores, host bridge registration, HTTP client, and default design system configuration.
- `apps/showcase/src/app/core/federation/remote-manifest.ts` - cached manifest fetch and remote registration.
- `apps/showcase/src/app/core/federation/widget-catalog.ts` - runtime widget metadata discovery from manifest remotes.
- `apps/showcase/src/app/core/federation/widget-remote.constants.ts` - expose names for widget components and metadata.
- `apps/showcase/src/app/features/workbench/services/remote-widget-loader.ts` - caches remote component promises per widget type and allows retries.
- `apps/showcase/src/app/core/auth/auth.guard.ts`, `features/auth/`, and `core/backend/oauth-api.ts` - OAuth guard, authorize and callback pages, and validated OAuth HTTP requests.
- `apps/showcase/src/app/core/state/auth.service.ts` and `access.service.ts` - session validation, sign-in and logout, and effective access state.
- `apps/showcase/src/app/core/host/showcase-host-bridge.ts` - host command handler for app opening, navigation lock, and notifications.
- `apps/showcase/src/app/core/state/design-system-preferences.ts` and `design-system-preferences.service.ts` - validated design system preferences loaded from and saved to `/api/me/preferences`.
- `apps/showcase/src/app/core/state/widget-state.persistence.ts` and `widget-state.store.ts` - `/api/me/widget-state` persistence helper and host store that connects, hydrates, saves, resets, and prunes widget state.
- `apps/showcase/src/app/core/state/navigation-lock.service.ts` and `notification-center.service.ts` - session navigation lock and notification center state.
- `apps/showcase/src/app/shell/shell.ts` and `shell/state/shell-navigation.store.ts` - application shell, top-bar controls, grouped tabs, app opening, URL reconciliation, and navigation lock checks.
- `apps/showcase/src/app/shell/utils/shell-routes.ts`, `app-tab.ts`, and `debug-bridge.ts` - route parsing and canonical paths, app tab workspace IDs, and the dev-only `__showcase` console bridge.
- `apps/showcase/src/app/shell/components/notification-center/` - notification bell trigger, panel, and unread state UI.
- `apps/showcase/src/app/features/apps/` - Apps directory, My Apps, app cards, app editor dialog, catalog model, app catalog store and persistence, and user app favourites store and persistence.
- `apps/showcase/src/app/features/workbench/workspace-page.ts` - active workspace tab page, workspace selection, and widget handlers.
- `apps/showcase/src/app/features/workbench/components/` - workspace sidebar, channel selector, workspace grid, remote widget, widget menu, and widget and workspace editor dialogs.
- `apps/showcase/src/app/features/workbench/state/` - workbench, widget layout, workspace selection, workspace sidebar, and app channel stores and persistence.
- `apps/showcase/src/app/features/workbench/constants/workspace-tabs.constants.ts` - seeded tabs, workspaces, and seed widget references; currently empty.
- `apps/showcase/src/app/features/workbench/models/workbench.model.ts` - tab, workspace, widget instance, editor, and seed types.
- `apps/showcase/proxy.local.config.cjs` and `apps/showcase/rspack.config.ts` - local manifest and `/api` proxy used by `showcase:local`.
- `apps/showcase/docs/index.md` - package docs index, including state management, Module Federation host setup, top bar controls, auth, host commands, and workspace behavior.
- `tests/mobile.spec.ts` - Playwright coverage for phone portrait and landscape shell, compact workbench, dialogs, and menus.

The application build uses Rspack through `@nx/angular-rspack` and `@nx/rspack/plugin` inferred targets, and writes output to `dist/apps/showcase/browser`.

## local-backend

`local-backend` is the local Node HTTP mock backend in `tools/local-backend` for OAuth sessions, the shared app and workspace catalog, and persisted user state.
It serves JSON endpoints under `/api` on port `4400`, stores state in `tmp/local-backend/state.json`, sets an HttpOnly session cookie, scopes user state to the authenticated persona, and seeds the shared catalog from built-in app records.
`npx nx run local-backend:serve` starts the backend; `showcase:local` proxies `/api` to it.

Key paths:

- `tools/local-backend/server.mjs` - startup entry point and port parsing.
- `tools/local-backend/request-handler.mjs` - CORS, route matching with path parameters, session lookup, and error handling.
- `tools/local-backend/oauth-routes.mjs` - health and OAuth routes.
- `tools/local-backend/catalog-routes.mjs` - shared app and workspace catalog routes, capability checks, visibility filtering, and deletion cleanup.
- `tools/local-backend/catalog.mjs` - catalog validators, slug and workspace-key helpers, and default workspace creation.
- `tools/local-backend/app-catalog.seed.mjs` - seeded built-in app and workspace catalog records.
- `tools/local-backend/user-routes.mjs` - authenticated user state routes, including `/api/me/widget-state` and `/api/me/apps` favourites, and capability checks.
- `tools/local-backend/normalizers.mjs` - payload validation and normalization for preferences, workspace widgets, app channels, widget state, user app favourites, and widget snapshot limits.
- `tools/local-backend/http.mjs` - JSON responses, CORS headers, cookies, and body reading.
- `tools/local-backend/mock-oauth.mjs` - personas, access rules, role capabilities, PKCE checks, authorization codes, and sessions.
- `tools/local-backend/state-store.mjs` - atomic serialized JSON state persistence with shared catalog seeding and legacy migration plus per-user state including widget state snapshots and legacy grid state migration.
- `tools/local-backend/project.json` - `serve` target.
- `tools/local-backend/docs/local-backend.md` - endpoints, shared app catalog, state file, commands, options, and devcontainer requirements.

## local-widget-host

`local-widget-host` is the local development gateway in `tools/local-widget-host` that discovers widgets under `apps/widgets` and serves them through one gateway port.
It reads each widget project's container name and dev server port, serves a combined `module-federation.manifest.json` with only reachable dev servers, proxies `/widgets/<container>/...` requests to that widget's dev server, and adds CORS headers.
`npx nx run local-widget-host:serve` starts only the gateway; `npx nx run local-widget-host:serve-widgets --widgets=<names>` starts selected widget dev servers in a separate process.

Key paths:

- `tools/local-widget-host/server.mjs` - gateway manifest, availability probing, CORS, and path-prefixed proxy.
- `tools/local-widget-host/serve-widgets.mjs` - selected widget dev server runner.
- `tools/local-widget-host/widget-discovery.mjs` - shared widget discovery from `apps/widgets`.
- `tools/local-widget-host/project.json` - `serve` and `serve-widgets` targets.
- `tools/local-widget-host/docs/local-widget-host.md` - behavior, commands, flags, and devcontainer requirements.

## interop

`interop` is the typed interop library in `libs/interop`, packaged as `@interop/interop`.
It owns all cross-widget messaging and widget-to-host command contracts and runtime: app channel selections, message type enums and per-type payload interfaces, the exhaustive message catalog, `InteropService`, `injectInterop`, `HostCommandService`, and channel wire-format helpers.
Showcase host adapters, route-scoped channel persistence, the channel selector, `ShowcaseHostBridge`, navigation lock, and notifications remain in `apps/showcase`.
Runtime services from this package are shared as singletons through `tools/module-federation/shared.ts`.

Key paths:

- `libs/interop/src/lib/channels/channel.model.ts` and `channel-wire.ts` - `AppChannelSelection`, `SHARED_CHANNEL_COLORS`, key resolution, labels, guards, and map parsing and serialization.
- `libs/interop/src/lib/messages/message-type.ts`, `message-payloads.ts`, `message-catalog.ts`, and `message.model.ts` - `InteropMessageType` enum, per-type payload interfaces, `INTEROP_MESSAGE_CATALOG`, `InteropMessage`, `InteropMessageEnvelope`, guards, and `createInteropMessage()`.
- `libs/interop/src/lib/runtime/interop.service.ts` and `interop-client.ts` - `InteropService` routing registry and `injectInterop()` client with `subscribeMany()` and `subscribeAll()`.
- `libs/interop/src/lib/host-command/host-command.model.ts` and `host-command.service.ts` - `HostCommandType` enum, payload interfaces, command union, and `HostCommandService` connection lifecycle and results.
- `libs/interop/src/index.ts` - public API entry point.
- `libs/interop/docs/index.md` - package documentation index for channels and messaging, the message catalog, and host commands.
- `libs/interop/scripts/check-message-docs.mjs` and the `interop:check-docs` target - verifies every message and host command type is documented.
- `tsconfig.base.json` - defines the `@interop/interop` path alias to `libs/interop/src/index.ts`.

The library builds with the `@nx/angular:package` executor and writes output to `dist/libs/interop`.

## shared-state

`shared-state` is the shared contract and cross-remote state library in `libs/shared-state`, packaged as `@shared-state/shared-state`.
It owns the widget host input contract, widget instance identity, widget actions, widget-level catalog metadata contract, generic persisted widget state contracts and services, non-persisted host seed state, and the state conventions shared by the showcase host and widget remotes.
Runtime state services added here are shared as singletons through `tools/module-federation/shared.ts`.

Key paths:

- `libs/shared-state/src/lib/widget-contract.ts` - `WidgetChromeInputs`, `WidgetInstanceInputs`, `WidgetAction`, `WidgetActionHandler`, and `WidgetHostInputs`.
- `libs/shared-state/src/lib/widget-host-identity.ts` - `widgetHostIdentity()` helper deriving `appId`, `workspaceId`, and `widgetId` signals from the host input for shared state and interop.
- `libs/shared-state/src/lib/widget-metadata.ts` - `WidgetMetadata` contract and `isWidgetMetadata` validation guard.
- `libs/shared-state/src/lib/shared-state.service.ts` - `SharedStateService` shared singleton store for non-persisted host-supplied widget seed state.
- `libs/shared-state/src/lib/widget-state.ts` - `WidgetStateSeed<TState>` host seed contract; widget state interfaces and defaults live with each widget remote.
- `libs/shared-state/src/lib/widget-state.model.ts`, `widget-state.service.ts`, and `persisted-widget-state.ts` - generic persisted widget state keys, `WidgetStateSnapshot`, `WidgetStateService`, and `PersistedWidgetState<T>`.
- `libs/shared-state/src/index.ts` - public API entry point.
- `libs/shared-state/docs/index.md` - package documentation index for widget contracts, seed state, persisted state, and metadata.
- `tsconfig.base.json` - defines the `@shared-state/shared-state` path alias to `libs/shared-state/src/index.ts`.

The library builds with the `@nx/angular:package` executor and writes output to `dist/libs/shared-state`.

## widget-frame

`widget-frame` is the shared widget shell component library in `libs/widget-frame`, packaged as `@widget-frame/widget-frame`.
It owns `app-widget-frame`, the widget toolbar header, widget-level header and footer projection slots, loading and error states, and the stretchable content layout used by every widget remote instead of `ds-card`.
It is a shared widget library rather than a design system component; see [ADR 0006](./adr/0006-shared-widget-libraries-and-grid-toolkit.md).
Shared widget content that is not shell chrome belongs in `libs/widget-kit/<domain>` packages; see [shared-widget-components.md](./shared-widget-components.md) and [ADR 0006](./adr/0006-shared-widget-libraries-and-grid-toolkit.md).

Key paths:

- `libs/widget-frame/src/lib/widget-frame/widget-frame.ts`, `widget-frame.html`, and `widget-frame.scss` - frame component, toolbar, heading, slots, and stretchable content layout.
- `libs/widget-frame/src/index.ts` - public API entry point for `WidgetFrame`, `WidgetFrameHeader`, and `WidgetFrameFooter`.
- `libs/widget-frame/docs/widget-frame.md` - component API, layout, host integration, and styling docs.
- `tsconfig.base.json` - defines the `@widget-frame/widget-frame` path alias to `libs/widget-frame/src/index.ts`.
- `tools/module-federation/shared.ts` - shares `@widget-frame/widget-frame` across the host and widget remotes.

The library builds with the `@nx/angular:package` executor and writes output to `dist/libs/widget-frame`.

## widget-kit-grid

`widget-kit-grid` is the composable AG Grid toolkit library in `libs/widget-kit/grid`, packaged as `@widget-kit/grid`.
It provides serializable column specs and shared rule packs, state and editing controllers, server query translation and Infinite Row Model wiring, shared cell renderers and overlays, design-system theming with a `ds-paginator`-aligned pagination theme part, and `resource()` guidance for widget remotes.
It is a composable toolkit rather than a grid wrapper or directive: widgets keep direct ownership of `<ag-grid-angular>` and register only the AG Grid modules each grid needs.
The library is registered in `createSharedConfig()` as a singleton and peers on `@angular/core`, `@design-system/ui`, `@shared-state/shared-state`, `ag-grid-angular`, `ag-grid-community`, and RxJS.
AG Grid Enterprise is not installed; Enterprise adoption, licence key placement through `AG_GRID_LICENSE_KEY`, and the prepared Server-Side Row Model datasource are documented in [grid.md](../libs/widget-kit/grid/docs/grid.md#enterprise-licensing).

Key paths:

- `libs/widget-kit/grid/src/lib/columns/` - column specs, built-in rules, validation, resolution, and column definition/view helpers.
- `libs/widget-kit/grid/src/lib/state/` - grid state keys, persisted payload helpers, and `GridStateController` over generic widget state.
- `libs/widget-kit/grid/src/lib/editing/` - `GridEditController` for cell and column-scoped bulk edits with validation, atomic save, error handling, and revert.
- `libs/widget-kit/grid/src/lib/data/` - query models, AG Grid filter translation, `GridInfiniteQueryController`, and the prepared Enterprise Server-Side Row Model datasource.
- `libs/widget-kit/grid/src/lib/cells/` - shared status, boolean, action, tooltip, and overlay components.
- `libs/widget-kit/grid/src/lib/theming/` - `dsGridTheme`, `createPart` pagination theme part, pagination config, and locale labels.
- `libs/widget-kit/grid/docs/` - grid, column, state, editing, data, cell, and theming documents.
- `tsconfig.base.json` - defines the `@widget-kit/grid` path alias to `libs/widget-kit/grid/src/index.ts`.

Library builds use the `@nx/angular:package` executor and write output to `dist/libs/widget-kit/grid`.

## widget-kit-chart

`widget-kit-chart` is the shared Highcharts toolkit library in `libs/widget-kit/chart`, packaged as `@widget-kit/chart`.
It provides the `WkChart` component, design-system chart palette and theme rules, common option resolution, DateService datetime axis formatting, credits and licensing configuration, and persisted chart state keys and controller.
The library is registered in `createSharedConfig()` alongside `highcharts` and its ESM module specifiers as singletons and depends on `@design-system/ui`, `@design-system/tokens`, `@shared-state/shared-state`, `highcharts`, and `@date-service/date-service`.
See [charts.md](./charts.md) and [ADR 0021](./adr/0021-highcharts-chart-toolkit.md).

Key paths:

- `libs/widget-kit/chart/src/lib/chart/` - `WkChart`, chart module registration, and component SCSS.
- `libs/widget-kit/chart/src/lib/theme/` - chart palette, theme rules, and exported chart types.
- `libs/widget-kit/chart/src/lib/options/` - `resolveChartOptions()` common rule merging.
- `libs/widget-kit/chart/src/lib/format/` - `createDsChartDateTimeLabelFormatter()`.
- `libs/widget-kit/chart/src/lib/config/` - credits configuration and `WK_CHART_LICENSE_ACTIVE`.
- `libs/widget-kit/chart/src/lib/state/` - chart state keys, payload helpers, and `ChartStateController`.
- `libs/widget-kit/chart/docs/` - chart, theming, and state documents.
- `tsconfig.base.json` - defines the `@widget-kit/chart` path alias to `libs/widget-kit/chart/src/index.ts`.

Library builds use the `@nx/angular:package` executor and write output to `dist/libs/widget-kit/chart`.

## widget-kit-chat

`widget-kit-chat` is the shared chat component library in `libs/widget-kit/chat`, packaged as `@widget-kit/chat`.
It provides the `ChatTransport` contract, chat display models, message list with log semantics and scroll anchoring, message actions, sanitized markdown rendering with lazy syntax highlighting, conversation and attachment lists, date dividers, and the scroll-to-bottom pill.
The design system owns generic chat primitives (`ds-message-bubble`, `ds-typing-indicator`, `ds-composer`), while chat behaviour and markdown live here.
The library is registered in `createSharedConfig()` and depends on `@chat-service/chat-service` and `@date-service/date-service`.
Markdown rendering uses `marked`, `DOMPurify`, and the lazily loaded `highlight.js` common bundle, declared as peer dependencies.
See [chat.md](../libs/widget-kit/chat/docs/chat.md).

Key paths:

- `libs/widget-kit/chat/src/lib/chat-transport.ts` - `ChatTransport`, `WK_CHAT_TRANSPORT`, and `provideWkChatTransport`.
- `libs/widget-kit/chat/src/lib/chat-models.ts` - `WkChatMessage`, `WkConversationSummary`, `WkMessageFeedback`, and event types.
- `libs/widget-kit/chat/src/lib/message-list/` and `message-actions/` - thread rendering, scrolling, actions, and announcements.
- `libs/widget-kit/chat/src/lib/markdown/` - `WkMarkdownService`, `WkCodeHighlighter`, `wk-markdown`, helpers, and SCSS.
- `libs/widget-kit/chat/src/lib/conversation-list/`, `attachment-list/`, `date-divider/`, and `scroll-to-bottom/` - shared chat composites.
- `libs/widget-kit/chat/docs/` - chat docs index and component conventions.
- `tsconfig.base.json` - defines the `@widget-kit/chat` path alias to `libs/widget-kit/chat/src/index.ts`.

Library builds use the `@nx/angular:package` executor and write output to `dist/libs/widget-kit/chat`.

## testing-utils

`testing-utils` is the generic mock widget state helper library in `libs/testing-utils`, packaged as `@testing-utils/testing-utils`.
It owns opaque mock widget seed helpers and the host mock-seeding helper used by showcase; fixtures are non-persisted fallback seeds used only when no valid persisted widget state exists, and the fixture map currently seeds the core-filter fixture.

Key paths:

- `libs/testing-utils/src/lib/mock-data/widget-state.mock.ts` - `resolveWidgetMockState`, `createMockWidgetStates`, workspace source types, and the `WIDGET_MOCK_STATES` fixture map.
- `libs/testing-utils/src/index.ts` - public API entry point.
- `libs/testing-utils/docs/testing-utils.md` - mock state helper behavior and showcase seeding.
- `tsconfig.base.json` - defines the `@testing-utils/testing-utils` path alias to `libs/testing-utils/src/index.ts`.

Library builds use the `@nx/angular:package` executor and write output to `dist/libs/testing-utils`.

## date-service

`date-service` is published as the `@date-service/date-service` npm package.
It provides stateless static date utilities built on Luxon for general calendar operations and financial dates.
All workspace date and time logic routes through `DateService`; see [ADR 0014](./adr/0014-date-handling-through-date-service.md).

Key paths:

- `libs/date-service/src/index.ts` - public API entry point.
- `libs/date-service/src/lib/date-service.ts` - public `DateService` aggregate with tenor, schedule, and day count methods.
- `libs/date-service/src/lib/date-service.types.ts` - public option and convention types.
- `libs/date-service/src/lib/internal/calendar-date-service.ts` - creation, parsing, conversion, formatting, comparison, and selection methods.
- `libs/date-service/src/lib/internal/calendar-math-date-service.ts` - calendar arithmetic, boundaries, inspection, differences, and ranges.
- `libs/date-service/src/lib/internal/business-day-date-service.ts` - holiday and business day methods.
- `libs/date-service/src/lib/internal/day-count.ts` and `tenor.ts` - day count and tenor parsing helpers.
- `libs/date-service/src/lib/internal/helpers.ts` - shared internal parsing, calendar, and business day helpers.
- `libs/date-service/ng-package.json` - ng-packagr configuration.
- `libs/date-service/tsconfig.node.json` - Node CommonJS build configuration for tooling.
- `tsconfig.base.json` - defines the `@date-service/date-service` path alias to `libs/date-service/src/index.ts`.
- `libs/date-service/docs/date-service.md` - API overview, workspace date rule, and behavior conventions.

`luxon` is a peer dependency declared in `libs/date-service/package.json`.
Library builds use the `@nx/angular:package` executor and write output to `dist/libs/date-service`.
The `date-service:node-build` target compiles a Node CommonJS entry to `dist/libs/date-service-node` for `.mjs` tooling; run it before running Node deployment or local backend tooling that imports `tools/date-service.mjs`.

## order-service

`order-service` is published as the `@order-service/order-service` npm package.
It provides a shared `OrderService` with RxJS Observable mock order queries and status updates, and imports `HttpClient` from `@angular/common/http` through an optional injection for future backend integration.
`listOrdersPage()` filters and sorts the full fixture set before slicing the requested page and returning `{ rows, total }`, so server-paged grids never filter only the loaded page.
`saveOrders()` validates and updates atomically, supports simulated failure without mutating fixtures, and returns a result on success.
Service methods return cold Observables for use with `rxResource`, `resource()` with `firstValueFrom`, `toSignal`, and `HttpClient`, and in-memory mock order state is shared as a singleton through `tools/module-federation/shared.ts`.

Key paths:

- `libs/order-service/src/index.ts` - public API entry point.
- `libs/order-service/src/lib/order-service.ts` - `OrderService` async mock methods and signals.
- `libs/order-service/src/lib/order-service.types.ts` - public order, query, and status update types.
- `libs/order-service/src/lib/internal/mock-orders.ts` - order fixture data.
- `libs/order-service/docs/order-service.md` - API overview, HttpClient usage, and widget examples.
- `tsconfig.base.json` - defines the `@order-service/order-service` path alias to `libs/order-service/src/index.ts`.

Library builds use the `@nx/angular:package` executor and write output to `dist/libs/order-service`.

## chat-service

`chat-service` is published as the `@chat-service/chat-service` npm package.
It provides shared chat transport models and a mock `ChatService` whose `streamReply(request)` returns a cold Observable of `ChatStreamEvent` values.
`streamReply` is the documented streaming exception to the 1 to 3 second request/response mock rule: a 400 to 800 millisecond think delay precedes a 20 to 90 millisecond delta cadence while the total reply stays inside 1 to 3 seconds, and unsubscribing cancels the stream.
Fixture keywords `code`, `tools`, `source`, and `error` select deterministic reply sequences, and the service is registered as a singleton in `tools/module-federation/shared.ts`.
See [chat-service.md](../libs/chat-service/docs/chat-service.md).

Key paths:

- `libs/chat-service/src/index.ts` - public API entry point.
- `libs/chat-service/src/lib/chat-service.ts` - `ChatService` streaming method, request counter, and `resetChat()`.
- `libs/chat-service/src/lib/chat-service.types.ts` - chat roles, attachments, sources, tool calls, requests, and stream events.
- `libs/chat-service/src/lib/internal/mock-chat.ts` - streaming delay bounds, fixture plans, and reply builders.
- `libs/chat-service/docs/chat-service.md` - API overview, fixture keywords, delay exception, and widget usage.
- `tsconfig.base.json` - defines the `@chat-service/chat-service` path alias to `libs/chat-service/src/index.ts`.

Library builds use the `@nx/angular:package` executor and write output to `dist/libs/chat-service`.

## instrument-service

`instrument-service` is published as the `@instrument-service/instrument-service` npm package.
It provides a shared `InstrumentService` with RxJS Observable mock instrument reference and quote lookups, and imports `HttpClient` from `@angular/common/http` through an optional injection for future backend integration.
Service methods return cold Observables for use with `rxResource`, `toSignal`, and `HttpClient`, and in-memory mock instrument and quote state is shared as a singleton through `tools/module-federation/shared.ts`.

Key paths:

- `libs/instrument-service/src/index.ts` - public API entry point.
- `libs/instrument-service/src/lib/instrument-service.ts` - `InstrumentService` async mock methods and signals.
- `libs/instrument-service/src/lib/instrument-service.types.ts` - public instrument, quote, query, and enum types.
- `libs/instrument-service/src/lib/internal/mock-instruments.ts` - instrument and quote fixture data.
- `libs/instrument-service/docs/instrument-service.md` - API overview, HttpClient usage, and widget examples.
- `tsconfig.base.json` - defines the `@instrument-service/instrument-service` path alias to `libs/instrument-service/src/index.ts`.

Library builds use the `@nx/angular:package` executor and write output to `dist/libs/instrument-service`.

## user-directory-service

`user-directory-service` is published as the `@user-directory-service/user-directory-service` npm package.
It provides a shared `UserDirectoryService` with RxJS Observable mock user and team directory lookups and status updates, and imports `HttpClient` from `@angular/common/http` through an optional injection for future backend integration.
Service methods return cold Observables for use with `rxResource`, `toSignal`, and `HttpClient`, and in-memory mock directory state is shared as a singleton through `tools/module-federation/shared.ts`.

Key paths:

- `libs/user-directory-service/src/index.ts` - public API entry point.
- `libs/user-directory-service/src/lib/user-directory-service.ts` - `UserDirectoryService` async mock methods and signals.
- `libs/user-directory-service/src/lib/user-directory-service.types.ts` - public user, team, query, and enum types.
- `libs/user-directory-service/src/lib/internal/mock-directory.ts` - user and team fixture data.
- `libs/user-directory-service/docs/user-directory-service.md` - API overview, HttpClient usage, and widget examples.
- `tsconfig.base.json` - defines the `@user-directory-service/user-directory-service` path alias to `libs/user-directory-service/src/index.ts`.

Library builds use the `@nx/angular:package` executor and write output to `dist/libs/user-directory-service`.
