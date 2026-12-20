# Workspace

The repository is an Nx workspace for Angular libraries and applications, managed with npm.
It uses Nx 24, Angular 22.3, and TypeScript 6.

## Projects

Nx detects thirty projects:

- `nx-angular-repo` - the workspace root project, defined in `project.json`, which holds workspace-level targets such as `local-registry`.
- `design-system` - the publishable Angular core and primitives library in `libs/design-system/ui`, published as `@design-system/ui`.
- `design-system-navigation` - the Angular navigation component library in `libs/design-system/navigation`, published as `@design-system/navigation`.
- `design-system-forms` - the Angular form component library in `libs/design-system/forms`, published as `@design-system/forms`.
- `design-system-overlays` - the Angular overlay component library in `libs/design-system/overlays`, published as `@design-system/overlays`.
- `design-system-layout` - the Angular layout component library in `libs/design-system/layout`, published as `@design-system/layout`.
- `design-system-data` - the Angular data component library in `libs/design-system/data`, published as `@design-system/data`.
- `design-system-disclosure` - the Angular disclosure component library in `libs/design-system/disclosure`, published as `@design-system/disclosure`.
- `design-system-pickers` - the Angular picker component library in `libs/design-system/pickers`, published as `@design-system/pickers`.
- `design-system-tokens` - the framework-agnostic token library in `libs/design-system/tokens`, published as `@design-system/tokens`, hosting the `indigo-slate`, `amber-sand`, and `sage-mist` token libraries with light and dark palettes.
- `design-system-styles` - the framework-agnostic Sass helper library in `libs/design-system/styles`, published as `@design-system/styles`.
- `design-system-icons` - the framework-agnostic icon library in `libs/design-system/icons`, published as `@design-system/icons`.
- `date-service` - a publishable TypeScript date utility library in `libs/date-service`.
- `order-service` - the mock async order data service library in `libs/order-service`, published as `@order-service/order-service`.
- `instrument-service` - the mock async instrument reference and market data service library in `libs/instrument-service`, published as `@instrument-service/instrument-service`.
- `user-directory-service` - the mock async user and team directory service library in `libs/user-directory-service`, published as `@user-directory-service/user-directory-service`.
- `shared-state` - the shared widget contract and cross-remote state library in `libs/shared-state`, published as `@shared-state/shared-state`.
- `widget-frame` - the shared widget shell component library in `libs/widget-frame`, published as `@widget-frame/widget-frame`.
- `widget-kit-grid` - the composable AG Grid toolkit library in `libs/widget-kit/grid`, published as `@widget-kit/grid`.
- `testing-utils` - the mock widget state data and test helper library in `libs/testing-utils`, published as `@testing-utils/testing-utils`.
- `widgets-send-message` - the send message showcase widget Module Federation remote in `apps/widgets/send-message`.
- `widgets-receive-message` - the receive message showcase widget Module Federation remote in `apps/widgets/receive-message`.
- `widgets-message-logger` - the message logger showcase widget Module Federation remote in `apps/widgets/message-logger`.
- `widgets-showcase-console` - the showcase console showcase widget Module Federation remote in `apps/widgets/showcase-console`.
- `widgets-core-grid` - the core grid showcase widget Module Federation remote in `apps/widgets/core-grid`.
- `ports` - the workspace port registry tooling in `tools/ports`.
- `widget-plugin` - the local Nx plugin in `tools/widget-plugin` with the `@workspace/widget-plugin:widget-library` generator.
- `local-backend` - the local mock OAuth and user state backend in `tools/local-backend` that serves `/api` on port `4400`.
- `local-widget-host` - the local development gateway in `tools/local-widget-host` that discovers every widget remote and serves them through one port.
- `showcase` - the Angular Module Federation host application in `apps/showcase` built from the design system packages and widget remotes.

### design-system component libraries

Each Angular component family has its own Nx library, npm package, `project.json`, `ng-package.json`, `src/index.ts`, `README.md`, and `docs/` folder.
All design system component libraries use the `ds` Angular component prefix, depend on `@design-system/tokens` (and most also on `@design-system/ui`), consume `@design-system/styles` through Sass include paths, and build output to `dist/libs/design-system/<package>`.

| Project                    | Location                        | Package                     | Contents                                                     |
| -------------------------- | ------------------------------- | --------------------------- | ------------------------------------------------------------ |
| `design-system`            | `libs/design-system/ui`         | `@design-system/ui`         | Provider, service, density directive, and primitives.        |
| `design-system-navigation` | `libs/design-system/navigation` | `@design-system/navigation` | Lists, navigation lists, tabs, tab bars, and steppers.       |
| `design-system-forms`      | `libs/design-system/forms`      | `@design-system/forms`      | Form controls and inputs.                                    |
| `design-system-overlays`   | `libs/design-system/overlays`   | `@design-system/overlays`   | Menus, dialogs, bottom sheets, snackbars, and tooltips.      |
| `design-system-layout`     | `libs/design-system/layout`     | `@design-system/layout`     | Stack, inline, dividers, toolbars, grid lists, and sidenavs. |
| `design-system-data`       | `libs/design-system/data`       | `@design-system/data`       | Sort headers, tables, and paginators.                        |
| `design-system-disclosure` | `libs/design-system/disclosure` | `@design-system/disclosure` | Accordions and expansion panels.                             |
| `design-system-pickers`    | `libs/design-system/pickers`    | `@design-system/pickers`    | Date and time pickers.                                       |

Key paths:

- `libs/design-system/ui/src/lib/core/` - design system provider, service, config, density directive.
- `libs/design-system/ui/src/app/components/` - foundational standalone components, each split into `.ts`, `.html`, `.scss`, and `.stories.ts` files.
- `libs/design-system/ui/.storybook/` - Storybook configuration, preview providers, and preview styles for every design system package.
- `tsconfig.base.json` - defines the `@design-system/*` path aliases.
- `libs/design-system/ui/docs/` - shared component conventions and `@design-system/ui` component docs.
- Each component package's `docs/` folder - package documentation index and component docs.
- `libs/design-system/tokens/docs/` - token documentation.
- `libs/design-system/styles/docs/` - shared Sass helper documentation and include path setup.
- `docs/design-system.md` - overview, package layout, quick start, and showcase application summary.
- `docs/design-system-development.md` - component and token workflows, Storybook, dependency boundaries, release configuration, and checks.

The form and picker libraries declare `@angular/forms` as a peer dependency.
Component library builds use the `@nx/angular:package` executor.

### design-system-tokens

`design-system-tokens` is published as `@design-system/tokens`.
It owns the framework-agnostic token contract, named token libraries with light and dark palettes, shared density scales, generated defaults, static CSS variables, and token types.

Key paths:

- `libs/design-system/tokens/themes/` - source files for the `indigo-slate`, `amber-sand`, and `sage-mist` token libraries.
- `libs/design-system/tokens/density.json` - source of truth for shared density token values.
- `libs/design-system/tokens/scripts/generate.mjs` - generator for typed token libraries and static CSS.
- `libs/design-system/tokens/src/lib/generated/themes.ts` - generated token library definitions and default token objects.
- `libs/design-system/tokens/tokens.css` - generated static CSS custom properties for every token library, color scheme, and density.
- `libs/design-system/tokens/src/lib/css.ts` - runtime CSS generation for token overrides.
- `libs/design-system/tokens/docs/design-system-tokens.md` - token source, generation, static CSS, runtime theming, and density behavior.

Use `npx nx run design-system-tokens:generate` after editing token library or density sources.
Use `npx nx run design-system-tokens:check-generated` to verify generated artifacts in CI.
The build uses `@nx/js:tsc` and writes output to `dist/libs/design-system/tokens`.

### design-system-styles

`design-system-styles` is published as `@design-system/styles`.
It owns the framework-agnostic Sass mixins, functions, breakpoints, and base reset helpers that emit semantic `--ds-*` custom properties.

Key paths:

- `libs/design-system/styles/scss/` - public Sass partials and `_index.scss` entry point.
- `libs/design-system/styles/scripts/build.mjs` - copies the package manifest and Sass sources into `dist/libs/design-system/styles`.
- `libs/design-system/styles/docs/design-system-styles.md` - helper reference, include path setup, and styling rules.

Angular packages set `lib.styleIncludePaths` to `../styles/scss` in `ng-package.json`, and apps and widget remotes set `stylePreprocessorOptions.includePaths` to the workspace path in `rspack.config.ts`.
`@design-system/styles` has no JavaScript runtime entry point and is not added to `tools/module-federation/shared.ts`.

### design-system-icons

`design-system-icons` is published as `@design-system/icons`.
It owns icon definition types and the built-in SVG icon registry.

Key paths:

- `libs/design-system/icons/src/lib/icons.ts` - icon types, built-in registry, and fallback icon.
- `libs/design-system/icons/src/index.ts` - public API entry point.

The build uses `@nx/js:tsc` and writes output to `dist/libs/design-system/icons`.

### widgets

Each showcase widget is an independently deployable Angular Module Federation remote under `apps/widgets/<widget-name>` with Nx project name `widgets-<widget-name>`.
Each remote exposes `./Widget` from `src/widget.ts` and `./Metadata` from `src/app/constants/<widget-name>.metadata.ts`, builds `remoteEntry.js` to `dist/apps/widgets/<widget-name>/browser`, and keeps its main component at `src/app/<widget-name>.{ts,html,scss}`, child components under `src/app/components/`, models under `src/app/models/`, and constants under `src/app/constants/`.
Widgets use the shared contract inputs from `@shared-state/shared-state` (`widgetId`, `workspaceId`, `onAction`, and widget frame chrome inputs), render `app-widget-frame` from `@widget-frame/widget-frame` instead of `ds-card`, read host-supplied state from `SharedStateService`, own transient view state in signals, and use `linkedSignal()` for state that resets when host state changes.
Each widget keeps its state interfaces, defaults, and type guards in its own `src/app/models/` and `src/app/constants/` folders so widget projects stay decoupled.
Components needed identically by multiple widgets belong in `libs/widget-kit/<domain>` through the `widget-kit-manager` skill, never in another widget; see [shared-widget-components.md](./shared-widget-components.md).
The standalone preview in `src/remote/remote-shell.ts` passes `widgetId="preview"` and `workspaceId="preview"`.
Remotes share singleton Angular, RxJS, `@shared-state/shared-state`, `@widget-kit/grid`, `ag-grid-angular`, `ag-grid-community`, and design system runtimes through `tools/module-federation/shared.ts` and use `@module-federation/enhanced/rspack` via `tools/module-federation/rspack.ts`.
`createFederationOverrides()` also defines `process.env.AG_GRID_LICENSE_KEY` from the build environment so future Enterprise licence usage can read it without committing a key; see [grid.md](../libs/widget-kit/grid/docs/grid.md#enterprise-licensing).
Builds and dev servers use Rspack 2 through `@nx/angular-rspack` `createConfig` and `@nx/rspack/plugin` inferred targets; the plugin is registered in `nx.json`.
Rspack configs use `createFederatedIndexConfig()` for `index`, which removes the generated `styles.js` classic script from the standalone index to avoid executing duplicate Module Federation runtime code and `import.meta` errors.
The `core-grid` widget demonstrates the shared AG Grid toolkit with two grid presentations and distinct per-grid module arrays; see [core-grid.md](../apps/widgets/core-grid/docs/core-grid.md).
Widget remotes use `resource()` from `@angular/core` instead of `rxResource()` for async loading state because Module Federation does not share the internal Angular `rxjs-interop` chunks; host code may continue using `rxResource()`.

Key paths:

- `apps/widgets/<widget-name>/module-federation.config.ts` - typed remote container name, `./Widget` and `./Metadata` exposes, shared config, and `loaded-first` share strategy.
- `apps/widgets/<widget-name>/rspack.config.ts` - `createConfig` options, production and development configurations, dev server port and headers, and shared federation overrides.
- `apps/widgets/<widget-name>/src/main.ts`, `bootstrap.ts`, `widget.ts`, `remote/remote-shell.ts` - remote bootstrap, standalone preview, and exposed widget default export.
- `apps/widgets/<widget-name>/src/app/<widget-name>.{ts,html,scss}` - main widget component split into `.ts`, `.html`, and `.scss` files.
- `apps/widgets/<widget-name>/src/app/components/` - widget-local child components that keep the widget composable.
- `apps/widgets/<widget-name>/src/app/models/` - widget domain interfaces, types, and guards.
- `apps/widgets/<widget-name>/src/app/constants/` - widget options, messages, defaults, keys, and the widget-level `WidgetMetadata` file.
- `tools/module-federation/shared.ts` - shared singleton Angular, RxJS, AG Grid, widget-kit, shared-state, and design system runtime config.
- `tools/module-federation/rspack.ts` - Rspack Module Federation overrides for remotes, hosts, chunking, dev server client injection, the federated index transformer, and the `AG_GRID_LICENSE_KEY` build-time define.

Widget remotes use `scope:widgets` and `type:widget-remote`, while shared widget libraries such as `libs/widget-frame` and `libs/widget-kit/<domain>` use `scope:widgets` and `type:widget-lib`.
Neither tag permits dependencies on a `type:widget-remote` or `type:app` project; see [dependency boundaries](./design-system-development.md#dependency-boundaries) for the canonical tag table.
Widget Rspack configs include `stylePreprocessorOptions.includePaths` for `libs/design-system/styles/scss`.

Create a widget remote with the local generator:

```sh
npx nx g @workspace/widget-plugin:widget-library notes-widget
```

### showcase

`showcase` is an Angular Module Federation host application in `apps/showcase` that consumes components from the design system packages and loads widget remotes at runtime.
`npx nx run showcase:local` starts only showcase on port `4200`, proxies `/api` to the local backend, and points its manifest proxy at the local widget gateway; run the backend with `npx nx run local-backend:serve`, the gateway with `npx nx run local-widget-host:serve`, and selected widget dev servers with `npx nx run local-widget-host:serve-widgets --widgets=<names>`.
`apps/showcase/src/main.ts` fetches `apps/showcase/public/module-federation.manifest.json` through `src/app/core/federation/remote-manifest.ts` and registers the remotes with `@module-federation/enhanced/runtime` before bootstrapping.
`WidgetCatalog` discovers widget metadata from each manifest remote's `./Metadata` expose at runtime, and the workbench resolves widget types through that catalog, loads `./Widget` through `RemoteWidgetLoader`, models loading with `resource()`, and renders it through `NgComponentOutlet`.
A floating, movable widget menu indexes discovered widgets by name, description, type, category, and tags and adds instances to the active workspace.
The host passes the shared contract inputs from `@shared-state/shared-state`, seeds widget state from `@testing-utils/testing-utils`, and handles widget actions in `WorkspacePage`.
It provides a top tab bar with token library, light/dark mode, and component size controls, visually grouped tabs, per-tab workspace navigation, configurable widgets, and app cards that open route-addressable app tabs at kebab-case app name endpoints.
OAuth sessions, design system preferences, workspace widgets, and user app preferences are stored in the local backend and loaded through `HttpClient` instead of `localStorage`.
Source is organized into app-wide infrastructure under `src/app/core/` (including state services in `core/state/` and manifest and widget catalog helpers in `core/federation/`), the application shell under `src/app/shell/`, and peer feature areas under `src/app/features/apps/` and `src/app/features/workbench/` with `components/`, `constants/`, `models/`, `state/`, and feature-local `services/` folders.
Shared feature state belongs in `src/app/features/<feature>/state/` with the `.store.ts` suffix; component-local state stays in the component.

Key paths:

- `apps/showcase/src/main.ts` - fetches the remote manifest and registers remotes.
- `apps/showcase/src/bootstrap.ts` - bootstraps the Angular host application.
- `apps/showcase/public/module-federation.manifest.json` - remote container URLs for development; replace URLs per environment when deploying.
- `apps/showcase/module-federation.config.ts` and `rspack.config.ts` - host federation config using the shared runtime.
- `apps/showcase/src/app/core/federation/remote-manifest.ts` - cached manifest fetch and remote registration.
- `apps/showcase/src/app/features/workbench/components/remote-widget/remote-widget.ts` - loads a remote component with `resource()`, passes contract inputs, and emits widget actions.
- `apps/showcase/src/app/features/workbench/components/widget-menu/widget-menu.ts` - floating, draggable widget menu that indexes widget metadata and adds widgets.
- `apps/showcase/src/app/core/federation/widget-catalog.ts` - runtime widget metadata discovery from manifest remotes.
- `apps/showcase/src/app/features/workbench/services/remote-widget-loader.ts` - caches remote component promises per widget type and allows retries.
- `apps/showcase/src/app/features/workbench/models/workbench.model.ts` - tab, workspace, widget instance, editor, and seed types.
- `apps/showcase/src/app/core/federation/widget-remote.constants.ts` and `apps/showcase/src/app/features/workbench/constants/workspace-tabs.constants.ts` - expose names and tabs, workspaces, and seed widget references.
- `apps/showcase/src/app/core/state/design-system-preferences.ts` and `design-system-preferences.service.ts` - validated design system preferences loaded from and saved to `/api/me/preferences`.
- `apps/showcase/src/app/core/state/auth.service.ts`, `access.service.ts`, and `apps/showcase/src/app/core/backend/oauth-api.ts` - session validation, cookie-backed OAuth requests, effective access state, and grid state loading before workspace widgets mount.
- `apps/showcase/src/app/core/state/grid-state.persistence.ts` and `grid-state.store.ts` - `/api/me/grid-state` persistence helper and host store that connects, hydrates, saves, resets, and prunes grid state.
- `apps/showcase/src/app/features/workbench/state/workbench/workbench.persistence.ts` and `apps/showcase/src/app/features/apps/state/user-apps.persistence.ts` - validated backend persistence for workspace widgets and user apps.
- `apps/showcase/src/app/shell/utils/debug-bridge.ts` - dev-only `__showcase` console bridge for state debugging, including `gridState`.
- `apps/showcase/src/app/app.config.ts` - registers `provideHttpClient()` and default `provideDesignSystem()` configuration.
- `apps/showcase/src/app/shell/shell.ts` - application shell state, grouped tabs, app opening, URL sync, top-bar controls, and widget state seeding.
- `apps/showcase/src/app/features/workbench/workspace-page.ts` - active workspace tab page, linked workspace selection, widget action handling, and menu handlers.
- `apps/showcase/proxy.local.config.cjs` and `apps/showcase/rspack.config.ts` - local manifest and `/api` proxy used by `showcase:local`.
- `apps/showcase/docs/index.md` - package docs index, including state management, Module Federation host setup, top bar controls, and widget token configuration.

The application build uses Rspack through `@nx/angular-rspack` and `@nx/rspack/plugin` inferred targets, and writes output to `dist/apps/showcase/browser`.

### local-backend

`local-backend` is the local Node HTTP mock backend in `tools/local-backend` for OAuth sessions and persisted user state.
It serves JSON endpoints under `/api` on port `4400`, stores state in `tmp/local-backend/state.json`, sets an HttpOnly session cookie, and scopes user state to the authenticated persona.
`npx nx run local-backend:serve` starts the backend; `showcase:local` proxies `/api` to it.

Key paths:

- `tools/local-backend/server.mjs` - startup entry point and port parsing.
- `tools/local-backend/request-handler.mjs` - CORS, route matching, session lookup, and error handling.
- `tools/local-backend/oauth-routes.mjs` - health and OAuth routes.
- `tools/local-backend/user-routes.mjs` - authenticated user state routes, including `/api/me/grid-state`, and capability checks.
- `tools/local-backend/normalizers.mjs` - payload validation and normalization for preferences, workspace widgets, app channels, grid state, user apps, and grid snapshot limits.
- `tools/local-backend/http.mjs` - JSON responses, CORS headers, cookies, and body reading.
- `tools/local-backend/mock-oauth.mjs` - personas, access rules, PKCE checks, authorization codes, and sessions.
- `tools/local-backend/state-store.mjs` - atomic serialized JSON state persistence with per-user `gridState` storage.
- `tools/local-backend/project.json` - `serve` target.
- `tools/local-backend/docs/local-backend.md` - endpoints, state file, commands, options, and devcontainer requirements.

### local-widget-host

`local-widget-host` is the local development gateway in `tools/local-widget-host` that discovers widgets under `apps/widgets` and serves them through one gateway port.
It reads each widget project's container name and dev server port, serves a combined `module-federation.manifest.json` with only reachable dev servers, proxies `/widgets/<container>/...` requests to that widget's dev server, and adds CORS headers.
`npx nx run local-widget-host:serve` starts only the gateway; `npx nx run local-widget-host:serve-widgets --widgets=<names>` starts selected widget dev servers in a separate process.

Key paths:

- `tools/local-widget-host/server.mjs` - gateway manifest, availability probing, CORS, and path-prefixed proxy.
- `tools/local-widget-host/serve-widgets.mjs` - selected widget dev server runner.
- `tools/local-widget-host/widget-discovery.mjs` - shared widget discovery from `apps/widgets`.
- `tools/local-widget-host/project.json` - `serve` and `serve-widgets` targets.
- `tools/local-widget-host/docs/local-widget-host.md` - behavior, commands, flags, and devcontainer requirements.

### shared-state

`shared-state` is the shared contract and cross-remote state library in `libs/shared-state`, published as `@shared-state/shared-state`.
It owns the widget host input contract, widget instance identity, widget actions, widget-level catalog metadata contract, and the state conventions shared by the showcase host and widget remotes.
Runtime state services added here are shared as singletons through `tools/module-federation/shared.ts`.

Key paths:

- `libs/shared-state/src/lib/widget-contract.ts` - `WidgetChromeInputs`, `WidgetInstanceInputs`, `WidgetAction`, `WidgetActionHandler`, and `WidgetHostInputs`.
- `libs/shared-state/src/lib/widget-metadata.ts` - `WidgetMetadata` contract and `isWidgetMetadata` validation guard.
- `libs/shared-state/src/lib/shared-state.service.ts` - `SharedStateService` shared singleton store for host-supplied widget state.
- `libs/shared-state/src/lib/widget-state.ts` - generic `WidgetStateSnapshot<TState>` contract; widget state interfaces and defaults live with each widget remote.
- `libs/shared-state/src/index.ts` - public API entry point.
- `libs/shared-state/docs/widget-contract.md`, `widget-metadata.md`, and `widget-state.md` - widget input, metadata, action, and state flow docs.
- `libs/shared-state/docs/index.md` - package documentation index.
- `tsconfig.base.json` - defines the `@shared-state/shared-state` path alias to `libs/shared-state/src/index.ts`.

The library builds with the `@nx/angular:package` executor and writes output to `dist/libs/shared-state`.

### widget-frame

`widget-frame` is the shared widget shell component library in `libs/widget-frame`, published as `@widget-frame/widget-frame`.
It owns `app-widget-frame`, the widget toolbar header, widget-level header and footer projection slots, loading and error states, and the stretchable content layout used by every widget remote instead of `ds-card`.
It is a shared widget library rather than a design system component; see [ADR 0026](./adr/0026-use-shared-widget-frame-for-widget-shells.md).
Shared widget content that is not shell chrome belongs in `libs/widget-kit/<domain>` packages; see [shared-widget-components.md](./shared-widget-components.md) and [ADR 0028](./adr/0028-place-shared-widget-components-in-widget-kit-libraries.md).

Key paths:

- `libs/widget-frame/src/lib/widget-frame/widget-frame.ts`, `widget-frame.html`, and `widget-frame.scss` - frame component, toolbar, heading, slots, and stretchable content layout.
- `libs/widget-frame/src/index.ts` - public API entry point for `WidgetFrame`, `WidgetFrameHeader`, and `WidgetFrameFooter`.
- `libs/widget-frame/docs/widget-frame.md` - component API, layout, host integration, and styling docs.
- `tsconfig.base.json` - defines the `@widget-frame/widget-frame` path alias to `libs/widget-frame/src/index.ts`.
- `tools/module-federation/shared.ts` - shares `@widget-frame/widget-frame` across the host and widget remotes.

The library builds with the `@nx/angular:package` executor and writes output to `dist/libs/widget-frame`.

### widget-kit-grid

`widget-kit-grid` is the composable AG Grid toolkit library in `libs/widget-kit/grid`, published as `@widget-kit/grid`.
It provides serializable column specs and shared rule packs, state and editing controllers, server query translation and Infinite Row Model wiring, shared cell renderers and overlays, design-system theming with a `ds-paginator`-aligned pagination theme part, and `resource()` guidance for widget remotes.
It is a composable toolkit rather than a grid wrapper or directive: widgets keep direct ownership of `<ag-grid-angular>` and register only the AG Grid modules each grid needs.
The library is registered in `createSharedConfig()` as a singleton and peers on `@angular/core`, `@design-system/ui`, `@shared-state/shared-state`, `ag-grid-angular`, `ag-grid-community`, and RxJS.
AG Grid Enterprise is not installed; Enterprise adoption, licence key placement through `AG_GRID_LICENSE_KEY`, and the prepared Server-Side Row Model datasource are documented in [grid.md](../libs/widget-kit/grid/docs/grid.md#enterprise-licensing).

Key paths:

- `libs/widget-kit/grid/src/lib/columns/` - column specs, built-in rules, validation, resolution, and column definition/view helpers.
- `libs/widget-kit/grid/src/lib/state/` - persisted payload helpers and `GridStateController`.
- `libs/widget-kit/grid/src/lib/editing/` - `GridEditController` for cell and column-scoped bulk edits with validation, atomic save, error handling, and revert.
- `libs/widget-kit/grid/src/lib/data/` - query models, AG Grid filter translation, `GridInfiniteQueryController`, and the prepared Enterprise Server-Side Row Model datasource.
- `libs/widget-kit/grid/src/lib/cells/` - shared status, boolean, action, tooltip, and overlay components.
- `libs/widget-kit/grid/src/lib/theming/` - `dsGridTheme`, `createPart` pagination theme part, pagination config, and locale labels.
- `libs/widget-kit/grid/docs/` - grid, column, state, editing, data, cell, and theming documents.
- `tsconfig.base.json` - defines the `@widget-kit/grid` path alias to `libs/widget-kit/grid/src/index.ts`.

Library builds use the `@nx/angular:package` executor and write output to `dist/libs/widget-kit/grid`.

### testing-utils

`testing-utils` is the mock widget state library in `libs/testing-utils`, published as `@testing-utils/testing-utils`.
It owns opaque per-widget mock data and helpers that showcase uses to seed `SharedStateService`.

Key paths:

- `libs/testing-utils/src/lib/mock-data/` - one opaque mock data file per widget remote plus `widget-state.mock.ts`.
- `libs/testing-utils/src/lib/mock-data/widget-state.mock.ts` - `resolveWidgetMockState`, `createMockWidgetStates`, and workspace source types; returns `undefined` when no fixture matches so widgets use their own defaults.
- `libs/testing-utils/src/index.ts` - public API entry point.
- `libs/testing-utils/docs/testing-utils.md` - mock data organization and showcase seeding behavior.
- `tsconfig.base.json` - defines the `@testing-utils/testing-utils` path alias to `libs/testing-utils/src/index.ts`.

Library builds use the `@nx/angular:package` executor and write output to `dist/libs/testing-utils`.

### date-service

`date-service` is published as the `@date-service/date-service` npm package.
It provides stateless static date utilities built on Luxon for general calendar operations and financial dates.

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
- `tsconfig.base.json` - defines the `@date-service/date-service` path alias to `libs/date-service/src/index.ts`.
- `libs/date-service/docs/date-service.md` - API overview and behavior conventions.

`luxon` is a peer dependency declared in `libs/date-service/package.json`.
Library builds use the `@nx/angular:package` executor and write output to `dist/libs/date-service`.

### order-service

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

### instrument-service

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

### user-directory-service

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

## Workspace configuration

- `nx.json` configures build caching, eslint target inference, Storybook plugin targets, `@nx/rspack/plugin` inferred Rspack build and serve targets, release versioning, a fixed release group for the design system packages, and `scss` style defaults for generated Angular projects.
- `tools/ports` holds the shared workspace port registry, widget port allocation helpers, the Nx graph launcher, and the `ports:check` and `ports:sync-devcontainer` targets; see [port-registry.md](../tools/ports/docs/port-registry.md).
- `eslint.config.mjs` configures `@nx/enforce-module-boundaries` with the tag constraints listed in [dependency boundaries](./design-system-development.md#dependency-boundaries).
- `.github/instructions/` holds the project's Angular, Nx, and styling coding guidelines.
- `.agents/skills/` holds local agent skills for design system components, widgets, shared widget components, state management, docs, README, E2E test setup, skill authoring, and instruction authoring.
- `.github/skills` is a symlink to `.agents/skills`; search `.agents/skills` to avoid duplicate matches.

## Common commands

Build the framework-agnostic design system packages:

```sh
npx nx build design-system-tokens
npx nx build design-system-styles
npx nx build design-system-icons
```

Build the design system component libraries:

```sh
npx nx build design-system
npx nx build design-system-navigation
npx nx build design-system-forms
npx nx build design-system-overlays
npx nx build design-system-layout
npx nx build design-system-data
npx nx build design-system-disclosure
npx nx build design-system-pickers
```

Build the date service library:

```sh
npx nx build date-service
```

Build the shared showcase state library:

```sh
npx nx build shared-state
```

Build the shared grid toolkit library:

```sh
npx nx build widget-kit-grid
```

Build the testing utilities library:

```sh
npx nx build testing-utils
```

Build a widget remote:

```sh
npx nx build widgets-send-message
```

Run widget-local Playwright tests:

```sh
npx nx run widgets-core-grid:e2e
```

Build the showcase application:

```sh
npx nx build showcase
```

Serve the showcase host alone (widget slots wait for remotes and show load errors until they are served):

```sh
npx nx serve showcase
```

Start the local backend on port `4400`:

```sh
npx nx run local-backend:serve
```

Start the local widget gateway on port `4300`:

```sh
npx nx run local-widget-host:serve
```

Start showcase on port `4200` with the local manifest proxy:

```sh
npx nx run showcase:local
```

Start selected widget dev servers, or omit `--widgets` to start every discovered widget:

```sh
npx nx run local-widget-host:serve-widgets --widgets=send-message,receive-message
```

Serve the showcase with one or more widget remotes directly:

```sh
npx nx run-many -t serve -p showcase widgets-send-message
```

Serve the built showcase and one or more built widget remotes:

```sh
npx nx run-many -t serve-static -p showcase widgets-send-message
```

Start Storybook for the design system:

```sh
npx nx run design-system:storybook
```

Build the static Storybook:

```sh
npx nx run design-system:build-storybook
```

Start the local package registry:

```sh
npx nx run local-registry
```

Lint projects:

```sh
npx nx run-many -t lint
```

Regenerate tokens after editing token library or density sources:

```sh
npx nx run design-system-tokens:generate
```

Verify generated token artifacts:

```sh
npx nx run design-system-tokens:check-generated
```

Show project details:

```sh
npx nx show project design-system
```

Explore the project graph on port `4600`:

```sh
npm run graph
```

Validate workspace port assignments and devcontainer forwarding:

```sh
npx nx run ports:check
```

Generate a new Angular library:

```sh
npx nx g @nx/angular:lib my-lib
```

Generate a new widget remote:

```sh
npx nx g @workspace/widget-plugin:widget-library notes-widget
```
