# Module Federation Host

`showcase` is the Module Federation host application that renders design system components and loads showcase widget remotes at runtime.
Each widget is an independently deployable remote under `apps/widgets/<domain>/<widget-group>/<widget-name>` that exposes `./Widget` and `./Metadata`; the domain folder matches its `domain:<id>` tag, the group matches `configuration/domains/<domain>.json`, and the Nx project name, container, widget type, port and build artifact path stay stable across moves; see [ADR 0005](../../../docs/adr/0005-widget-layout-generator-local-development-and-tests.md).
`./Widget` default-exports the widget component, and `./Metadata` default-exports its `WidgetMetadata` from `src/app/constants/<widget-name>.metadata.ts`.
For widget conventions, see the `widget-manager` skill; for creating remotes, see [widget-library.md](../../../tools/widget-plugin/docs/widget-library.md).

## Startup and remote registration

[main.ts](../src/main.ts) loads [runtime-config.json](../public/runtime-config.json) through [runtime-config.ts](../src/app/core/config/runtime-config.ts).
When `catalogueUrl` is empty, it fetches the configured manifest through [remote-manifest.ts](../src/app/core/federation/remote-manifest.ts), registers each entry with `registerRemotes` from `@module-federation/enhanced/runtime`, and then imports [bootstrap.ts](../src/bootstrap.ts) to start Angular.
When `catalogueUrl` is set, the host skips the development manifest and lets [widget-catalog.ts](../src/app/core/federation/widget-catalog.ts) fetch the deployed catalogue snapshot instead.
The manifest maps container names such as `widgets_send_message` to that environment's `remoteEntry.js` URL.
The checked-in development manifest points at `http://localhost:<port>/remoteEntry.js` for each widget port and is generated from the validated widget inventory with `npx nx run local-widget-host:sync-manifest`; it is a local preview convenience, not the deployed widget catalogue.
Runtime configuration supplies `remoteManifestUrl`, optional `catalogueUrl`, optional `allowedRemoteOrigins`, `apiBaseUrl`, `apiAuthMode`, and `useHashRouting`, with defaults for same-origin local development.
Both manifest and catalogue remote entries are rejected unless their origin is listed in `allowedRemoteOrigins` or, when that list is empty, matches the manifest URL origin; the checked-in local runtime config allows `http://localhost:4300`.
A GitHub Pages build uses the generated runtime configuration to point at the local widget gateway and backend with bearer auth and hash routing, while a production build uses live HTTPS endpoints with cookie auth by default and hash routing until production supports SPA history fallback; see [deployment.md](../../../docs/deployment.md).
If the manifest fails to load, Showcase logs the error and bootstraps without remotes so the shell renders instead of a blank page.
[rspack.config.ts](../rspack.config.ts) reads `SHOWCASE_BASE_HREF` for Pages builds, and the Showcase entry defines `globalThis.ngDevMode` when missing so a production host can load development widget remotes from local dev servers.

## Shared runtime

[tools/module-federation/shared.ts](../../../tools/module-federation/shared.ts) defines `createSharedConfig()`, which the host and every widget remote pass to their federation config.
It marks Angular, RxJS, `tslib`, `@interop/interop`, `@shared-state/shared-state`, `@widget-frame/widget-frame`, `@widget-kit/grid`, `@widget-kit/chart`, `@widget-kit/chat`, `@widget-kit/instrument`, `ag-grid-angular`, `ag-grid-community`, `highcharts` and its used ESM module specifiers, every `@design-system/*` package, and every `@widget-kit/*` package as shared singletons with `loaded-first` sharing, so the host and loaded remotes use the same instances.
`ag-grid-enterprise` is not installed; when it is added, register it in the same shared map alongside `ag-grid-angular` and `ag-grid-community` and keep Enterprise modules opt-in per grid.
Cross-widget messaging, app channels, and host commands belong in `@interop/interop`, while widget contracts, metadata, generic persisted widget state contracts and services, and non-persisted shared state belong in `@shared-state/shared-state`, not in `apps/showcase`, so the host and remotes resolve the same module identity.
Shared widget components live in `@widget-kit/<domain>` libraries that are shared as singleton modules; they are not remotes and need no manifest entry, metadata expose, or remote loading state.
Each widget's own state interfaces, defaults, and type guards stay inside that widget remote.
Because `DsDesignSystemService` is a shared singleton, theme, color scheme, density, and runtime token changes made in the host update remote widgets without remote-specific providers.
Because `SharedStateService` is also a shared singleton from `@shared-state/shared-state`, non-persisted host seed state is available to every remote without recreating components, and the shared `WidgetStateService` gives the host and every remote the same persisted widget state instance.
`InteropService` is a shared singleton from `@interop/interop`, so widgets in every loaded remote publish and subscribe through one channel bus; see [channels-and-messaging.md](../../../libs/interop/docs/channels-and-messaging.md) and the [message catalog](../../../libs/interop/docs/message-catalog.md).
`HostCommandService` is a shared singleton from `@interop/interop`, so any widget remote can execute typed host commands while `ShowcaseHostBridge` connects the showcase shell; see [shared host commands](../../../libs/interop/docs/host-commands.md) and [showcase host commands](./host-commands.md).
Remote widgets render inside the host document and inherit its root CSS variables and `data-ds-*` attributes, so token-driven widget styles update with the host's top bar controls.
`@widget-kit/grid` and AG Grid packages are shared singletons, so grid theming, column rules, cell renderers, and grid state controllers resolve one module identity across host and remotes.
`@widget-kit/chart` and Highcharts are shared singletons, so chart theme, palette CSS, module registration, and chart state controllers resolve one module identity across host and remotes.
Widget remotes use `resource()` from `@angular/core` instead of `rxResource()` from `@angular/core/rxjs-interop` for their async loading state; Module Federation does not share the internal Angular chunks used by `rxjs-interop`, so `rxResource()` inside a remote can throw outside an injection context in the host. The host application may continue using `rxResource()`.

## Build and dev server configuration

[module-federation.config.ts](../module-federation.config.ts) defines the host container and [rspack.config.ts](../rspack.config.ts) builds it with `createConfig` from `@nx/angular-rspack`.
Each widget has matching `module-federation.config.ts` and `rspack.config.ts` files that use the same shared config helper.
[tools/module-federation/rspack.ts](../../../tools/module-federation/rspack.ts) supplies `createFederationOverrides`, which registers `ModuleFederationPlugin`, sets module output with `publicPath: "auto"`, resolves workspace modules, disables the default split chunk cache groups, disables the dev-server client on remotes, and defines `process.env.AG_GRID_LICENSE_KEY` from the build environment with `DefinePlugin`.
`AG_GRID_LICENSE_KEY` is empty when unset and must never be committed; set it through the environment or CI secret.
When `ag-grid-enterprise` is installed, a widget bootstrap that uses Enterprise features can call `LicenseManager.setLicenseKey(process.env.AG_GRID_LICENSE_KEY ?? "")` when the value is non-empty; see [grid.md](../../../libs/widget-kit/grid/docs/grid.md#enterprise-licensing).
The same helper exports `createFederatedIndexConfig()`, which every host and remote rspack config uses for `index`.
Its transformer removes the generated `styles.js` classic script from the emitted index because Angular's module-output build already links `styles.css`; executing the classic script duplicates the Module Federation runtime and fails on `import.meta` in standalone previews.
The host keeps the dev-server client enabled and the remotes keep it disabled to avoid reload loops when they run inside the host page.
`@nx/rspack/plugin` in `nx.json` infers the Rspack `build`, `serve`, and `preview` targets from these configs.
The widget generator template and every host and widget rspack config keep `index: createFederatedIndexConfig()` and the shared build output paths in sync.
The host build writes to `dist/apps/showcase/browser` and each remote build writes `remoteEntry.js` and assets to the stable path `dist/apps/widgets/<widget-name>/browser` regardless of its nested source path.

## Workbench loading

[workbench.model.ts](../src/app/features/workbench/models/workbench.model.ts) defines the tab, workspace, widget instance metadata, layout, and editor types; widget types are plain strings discovered at runtime.
[widget-catalog.ts](../src/app/core/federation/widget-catalog.ts) supports two discovery modes. In manifest mode it loads metadata from every manifest container through each remote's `./Metadata` expose with `loadRemote`, validates it with `isWidgetMetadata`, enriches entries with capability grouping from the gateway `/widget-inventory.json` endpoint when available, caches the catalog in a `resource()`, and reports per-remote failures without blocking available widgets. Deployed catalogue entries carry the same grouping fields from the widget inventory; the compiled `WidgetMetadata` contract stays unchanged and entries without grouping fall back to category grouping.
In deployed catalogue mode it fetches `catalogueUrl` through `HttpClient`, validates the snapshot with [deployed-widget-catalogue.ts](../src/app/core/federation/deployed-widget-catalogue.ts), uses the catalogue's data-only metadata without executing `./Metadata`, registers only non-disabled entry `remoteEntry` URLs from approved origins, and pins the returned `catalogueRevision` until the page is reloaded.
Registering catalogue remotes does not fetch them, so the deployed host requests only the widget remotes whose placements actually render; `tests/release/release-catalogue.spec.ts` asserts one catalogue request and only the used remote entries.
The local backend reads the widget metadata files without executing remote code to assemble the deployed catalogue snapshot from active [release descriptors](../../../configuration/docs/widget-release-model.md) and per-project environment pointers, validated against [runtime-profile.json](../../../configuration/host/runtime-profile.json).
The runtime manifest and `./Metadata` expose remain development and preview discovery, not a deployed release catalogue.
A disabled catalogue entry stays in the catalog with `disabled: true`, is omitted from the widget menu, and renders the `widget-unavailable` placeholder with its recorded reason while preserving the widget placement and persisted state.
[widget-remote.constants.ts](../src/app/core/federation/widget-remote.constants.ts) defines the `Widget` and `Metadata` expose names.
[remote-widget-loader.ts](../src/app/features/workbench/services/remote-widget-loader.ts) resolves a widget type to its discovered container, loads and caches the remote component promise per type, and removes failed entries so a retry can succeed.
[remote-widget.ts](../src/app/features/workbench/components/remote-widget/remote-widget.ts) models loading, resolved, and error states with `resource()`, renders the loaded component with `NgComponentOutlet`, and reports host-side `render` and `load-failure` usage through `WidgetUsageService` without reading widget payloads.
It passes the shared host contract from `@shared-state/shared-state` as the single `host` input: `appId` from the active workbench tab, `widgetId` from `metadata.uuid`, `workspaceId`, the widget frame chrome fields mapped from metadata and widget config (`tags`, `cols`, `rows`, `manageable`, `hideHeader`, and `transparentBackground` included), the `onAction` callback, and an optional `dialog` context object forwarded only when present.
`hideHeader` and `transparentBackground` resolve from the workspace placement override, then the widget metadata `frame` default, then `DEFAULT_WIDGET_FRAME_CONFIG`.
Widget dialogs render the same `RemoteWidget` in a host-owned `ds-dialog` with a synthetic `dialog:<uuid>` identity; see [widget-dialogs.md](./widget-dialogs.md).
The shell no longer seeds widget state at startup; app tabs open from catalog cards and widget defaults come from each widget remote. [workspace-page.ts](../src/app/features/workbench/workspace-page.ts) renders the grids through [workspace-grid.ts](../src/app/features/workbench/components/workspace-grid/workspace-grid.ts) and the floating [widget menu](../src/app/features/workbench/components/widget-menu/widget-menu.ts).
`AuthService` loads persisted widget state through `WidgetStateStore` after preferences and before workspace widgets mount, and widgets read and write typed state slices through `PersistedWidgetState<T>` and the shared `WidgetStateService`.
Widget metadata, menu, grid, and layout behavior is documented in [workspace-widgets.md](./workspace-widgets.md).
Widget actions are emitted through the `RemoteWidget` `action` output; `WorkspaceGrid` maps frame `edit` and `remove` actions to its layout management outputs, `WorkspacePage` handles `notify` actions, and widget dialog cards map `notify` actions to host snackbars while ignoring frame management actions.
The remote widget template checks the resource error state before reading its value, shows a loading status while the resource resolves, renders `widget-loading-error` with a retry action when loading fails, and clears the failed loader promise so retry can recover; a failed remote stays isolated to its placement and does not block sibling widgets or unrelated workspaces.
Because the host has no static imports of widget components or central widget lists, each widget compiles and deploys independently.

## Local widget server

[local-widget-host](../../../tools/local-widget-host/docs/local-widget-host.md) reads the validated widget inventory for grouped `apps/widgets/<domain>/<widget-group>/<widget-name>` roots, rejects duplicate project, widget type, container or port entries, and exposes reachable dev servers through one HTTP gateway on port `4300`.
The gateway serves `/module-federation.manifest.json` with every widget whose dev server port is reachable, mapped to `/widgets/<container>/remoteEntry.js`, serves `/widget-inventory.json` with capability grouping and ownership discovery data, and proxies each widget path to its internal dev server port.
It also serves immutable release assets published under `dist/widgets-registry/widgets/<project>/<widget>/<version>/` at `/releases/...` with immutable cache headers for the deployed catalogue mode; override the directory with `WIDGET_REGISTRY_ROOT` when needed.
`npx nx run local-widget-host:serve` starts only the gateway on port `4300`.
`npx nx run showcase:local` starts only showcase on port `4200`, passing `SHOWCASE_LOCAL_WIDGET_SERVER=http://localhost:4300` and `SHOWCASE_LOCAL_BACKEND=http://localhost:4400` to [rspack.config.ts](../rspack.config.ts).
In that mode showcase excludes the static manifest asset and [proxy.local.config.cjs](../proxy.local.config.cjs) proxies `/module-federation.manifest.json` and `/widget-inventory.json` to the gateway and `/api` to the local backend, so showcase points at the single widget gateway and backend.
`npx nx run local-widget-host:serve-widgets --widgets=send-message,receive-message` or `--projects=issuer-research` starts only the selected widget dev servers and does not start showcase.

The gateway re-discovers widget directories and probes their dev server ports on manifest requests, so the gateway and showcase can stay running while widget dev servers start, stop, or change.
Reload the showcase page after changing which widget dev servers are running.
See [local-widget-host.md](../../../tools/local-widget-host/docs/local-widget-host.md) for flags and environment options.

The local backend in [tools/local-backend](../../../tools/local-backend/docs/local-backend.md) stores OAuth sessions, the shared app and workspace catalog, shared composition definitions, and per-user state on port `4400`.
[proxy.local.config.cjs](../proxy.local.config.cjs) proxies `/api` requests to `SHOWCASE_LOCAL_BACKEND`, defaulting to `http://localhost:4400`.
`npx nx run local-backend:serve` starts the mock backend and writes state to `tmp/local-backend/state.json`, seeding the shared catalog and composition fixtures when the state file is created or reset.
A deployed Showcase build calls the local backend and local widget gateway directly from the browser, with the API base URL and manifest URL coming from runtime configuration.
Cross-origin requests use the bearer session fallback with an in-memory session reference, and `LOCAL_BACKEND_ALLOWED_ORIGINS` must include the GitHub Pages origin.

## Run locally

Use [workspace-commands.md](../../../docs/workspace-commands.md) for the full serve, build, test and cleanup command catalog.
Start the local backend on `4400`, the local widget gateway on `4300`, showcase on `4200` and selected widget dev servers in separate terminals.
The host runs on `4200`, and each widget dev server uses the port in its `rspack.config.ts` and manifest entry.
A widget's `serve` target depends on `showcase:serve`, so `npx nx serve widgets-send-message` also starts the host.
Serving the host alone renders the design system shell, but widget slots report remote load errors until remotes or the local widget host are served.
`.devcontainer/devcontainer.json` forwards only the fixed workspace ports `4200`, `4300`, `4400`, `4500` and `4600`.
Widget dev server ports stay container-internal and are reached through the gateway on `4300`, including standalone previews at `http://localhost:4300/widgets/<container>/`.
Run `npm run stop:local` before `npm run test:visual` when backend code, seeds, compositions or widget inventory changed.

## Validation

Run lint and build for the host and the affected remotes:

```sh
npx nx run-many -t lint -p widgets-showcase-console,showcase --skip-nx-cache
npx nx run-many -t build -p widgets-showcase-console,showcase --skip-nx-cache
```

Confirm the host loads metadata and widgets from the manifest and each remote build emits `remoteEntry.js` with its exposed modules.
For deployed catalogue discovery, run `npm run test:release`, which loads immutable versioned assets through `GET /api/catalogues/development` and proves promotion, rollback, unavailable placeholders, only-used-widget loading and failed-remote isolation with retry without rebuilding the host.
For core grid state persistence, action broadcast, and relay behaviour, see [tests/widgets/core-grid.spec.ts](../../../tests/widgets/core-grid.spec.ts).

## Related code

- [main.ts](../src/main.ts) - loads runtime configuration, fetches the manifest, registers remotes, and starts the host.
- [runtime-config.ts](../src/app/core/config/runtime-config.ts) and [api-base-url.interceptor.ts](../src/app/core/config/api-base-url.interceptor.ts) - runtime manifest and API endpoint configuration.
- [remote-manifest.ts](../src/app/core/federation/remote-manifest.ts) - cached manifest fetch and remote registration helper.
- [bootstrap.ts](../src/bootstrap.ts) - bootstraps the Angular host application.
- [module-federation.manifest.json](../public/module-federation.manifest.json) - generated local development manifest from the widget inventory; not the deployed catalogue.
- [widget-release-model.md](../../../configuration/docs/widget-release-model.md) - immutable release descriptors, environment pointers, catalogue snapshots and promotion and rollback controls.
- [module-federation.config.ts](../module-federation.config.ts) - host Module Federation configuration.
- [rspack.config.ts](../rspack.config.ts) - host Rspack build and dev server configuration, including local widget host proxy mode.
- [proxy.local.config.cjs](../proxy.local.config.cjs) - local manifest proxy configuration used by `showcase:local`.
- [local-widget-host](../../../tools/local-widget-host/docs/local-widget-host.md) - local widget gateway and selected widget dev server runner.
- [local-backend](../../../tools/local-backend/docs/local-backend.md) - local mock OAuth, shared app and workspace catalog, and per-user state backend.
- [remote-widget.ts](../src/app/features/workbench/components/remote-widget/remote-widget.ts) - loads remote components and renders them with their inputs.
- [workbench.model.ts](../src/app/features/workbench/models/workbench.model.ts) - tab, workspace, widget instance, and editor types.
- [shell.ts](../src/app/shell/shell.ts) - application shell composition, top bar, page switching, and snackbar feedback.
- [shell-tabs.ts](../src/app/shell/components/shell-tabs/shell-tabs.ts), [shell-user-menu.ts](../src/app/shell/components/shell-user-menu/shell-user-menu.ts), and [shell-app-tab.ts](../src/app/shell/components/shell-app-tab/shell-app-tab.ts) - tab strip, user menu, and keep-alive workspace tab panel components.
- [shell-navigation.store.ts](../src/app/shell/state/shell-navigation.store.ts) - open app IDs, active tab, derived tabs, route sync, catalog cleanup, and app widget ensuring effects.
- [showcase-debug-bridge.service.ts](../src/app/shell/services/showcase-debug-bridge.service.ts) - route-scoped dev-only `__showcase` console bridge.
- [workspace-page.ts](../src/app/features/workbench/workspace-page.ts) - active workspace tab page and widget host.
- [widget-catalog.ts](../src/app/core/federation/widget-catalog.ts) - runtime widget metadata discovery across manifest remotes or the data-only deployed catalogue.
- [deployed-widget-catalogue.ts](../src/app/core/federation/deployed-widget-catalogue.ts) - parser for data-only deployed catalogue snapshots and metadata validation.
- [widget-catalog.model.ts](../src/app/core/federation/widget-catalog.model.ts) - catalog entry, failure, revision and deployed catalogue snapshot types.
- [widget-remote.constants.ts](../src/app/core/federation/widget-remote.constants.ts) - `Widget` and `Metadata` expose names.

- [remote-widget-loader.ts](../src/app/features/workbench/services/remote-widget-loader.ts) - cached `loadRemote` component loader.
- [tools/module-federation/shared.ts](../../../tools/module-federation/shared.ts) - shared singleton runtime config for the host and remotes.
- [widget-contract.md](../../../libs/shared-state/docs/widget-contract.md) - shared widget input, identity, and action contract.
- [widget-state.md](../../../libs/shared-state/docs/widget-state.md) - non-persisted host seed state service and mock fixture seeds.
- [widget-state-persistence.md](../../../libs/shared-state/docs/widget-state-persistence.md) - generic persisted widget state service, helper, and host persistence flow.
- [tools/module-federation/rspack.ts](../../../tools/module-federation/rspack.ts) - Rspack Module Federation overrides for the host and remotes, including the federated index transformer and `AG_GRID_LICENSE_KEY` define.
- [widget-library.md](../../../tools/widget-plugin/docs/widget-library.md) - generator that scaffolds a widget remote.
