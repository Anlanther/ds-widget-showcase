# Module Federation Shared Runtime and Build

This document covers the shared singleton map, the Rspack federation overrides and the build output paths that the Showcase host and every widget remote use.
Host startup, runtime configuration, widget discovery and workbench loading live in [module-federation.md](./module-federation.md).

## Shared runtime

[tools/module-federation/shared.ts](../../../tools/module-federation/shared.ts) defines `createSharedConfig()`, which the host and every widget remote pass to their federation config, and every `module-federation.config.ts` sets `shareStrategy: "loaded-first"`.
Shared singletons are the Angular framework packages, `rxjs`, `rxjs/operators` and `tslib`; every `@design-system/*`, `@widget-kit/*`, `@date-service/date-service`, `@chat-service/chat-service`, `@interop/interop`, `@shared-state/shared-state` and `@widget-frame/widget-frame` package; the mock domain services `@order-service/order-service`, `@instrument-service/instrument-service`, `@research-service/research-service`, `@portfolio-service/portfolio-service` and `@user-directory-service/user-directory-service`; and `ag-grid-angular`, `ag-grid-community`, `highcharts` with the Highcharts ESM module specifiers the widgets import.

`ag-grid-enterprise` is not installed; when it is added, register it in the same shared map and keep Enterprise modules opt-in per grid.
`AG_GRID_LICENSE_KEY` is empty when unset and must never be committed; set it through the environment or a CI secret, and a widget bootstrap that uses Enterprise features can call `LicenseManager.setLicenseKey(process.env.AG_GRID_LICENSE_KEY ?? "")` when the value is non-empty; see [grid.md](../../../libs/widget-kit/grid/docs/grid.md#enterprise-licensing).

Ownership rules that keep one module identity across host and remotes:

- Cross-widget messaging, app channels and host commands belong in `@interop/interop`; widget contracts, metadata, persisted state contracts and services, and non-persisted shared state belong in `@shared-state/shared-state`.
- Shared widget components live in `@widget-kit/<domain>` libraries; they are not remotes and need no manifest entry, metadata expose or remote loading state.
- Each widget's own state interfaces, defaults and type guards stay inside that widget remote, and nothing shared lives in `apps/showcase`.

Because those modules are singletons:

- `DsDesignSystemService` theme, color scheme, density and runtime token changes reach remote widgets without remote-specific providers, and remotes inherit host root CSS variables and `data-ds-*` attributes.
- `SharedStateService` host seed state, the shared `WidgetStateService` persisted state instance, the `InteropService` channel bus and `HostCommandService` with `ShowcaseHostBridge` work across every loaded remote; see [channels-and-messaging.md](../../../libs/interop/docs/channels-and-messaging.md), [message-catalog.md](../../../libs/interop/docs/message-catalog.md), [host-commands.md](../../../libs/interop/docs/host-commands.md) and [showcase host commands](./host-commands.md).
- `@widget-kit/grid` with AG Grid shares grid theming, column rules, cell renderers and state controllers, and `@widget-kit/chart` with Highcharts shares chart theme, palette CSS, module registration and state controllers.

Widget remotes use `resource()` from `@angular/core` instead of `rxResource()` from `@angular/core/rxjs-interop` for async loading state; Module Federation does not share the internal Angular chunks used by `rxjs-interop`, so `rxResource()` inside a remote can throw outside an injection context in the host. Host code may continue using `rxResource()`.

## Build and dev server configuration

[module-federation.config.ts](../module-federation.config.ts) defines the host container and [rspack.config.ts](../rspack.config.ts) builds it with `createConfig` from `@nx/angular-rspack`; each widget has matching files that use the same shared helpers.
[tools/module-federation/rspack.ts](../../../tools/module-federation/rspack.ts) supplies `createFederationOverrides(config, { isHost })`, which registers `ModuleFederationPlugin`, normalizes the federation runtime data-URL module so builds and release digests do not depend on the checkout path, sets module output with `publicPath: "auto"`, natural module IDs and workspace root module resolution, disables the default split chunk cache groups, disables the dev-server client on remotes to avoid reload loops inside the host page while the host keeps it enabled, and defines `process.env.AG_GRID_LICENSE_KEY` from the build environment with `DefinePlugin`.

`createFederatedIndexConfig()` is used for `index` by every host and remote rspack config; its transformer removes the generated `styles.js` classic script because Angular's module-output build already links `styles.css`, and executing that script duplicates the Module Federation runtime and fails on `import.meta` in standalone previews.
`@nx/rspack/plugin` in `nx.json` infers the Rspack `build`, `serve` and `preview` targets from these configs, so keep `index: createFederatedIndexConfig()` and the shared build output paths in sync in the widget generator template and every host and widget rspack config.
The host build writes to `dist/apps/showcase/browser` and each remote writes `remoteEntry.js` and assets to the stable path `dist/apps/widgets/<widget-name>/browser` regardless of its nested source path.

## Related code

- [shared.ts](../../../tools/module-federation/shared.ts) - shared singleton runtime configuration for the host and remotes.
- [rspack.ts](../../../tools/module-federation/rspack.ts) - Rspack Module Federation overrides, federated index transformer and `AG_GRID_LICENSE_KEY` define.
- [module-federation.config.ts](../module-federation.config.ts) and [rspack.config.ts](../rspack.config.ts) - host container and build configuration.
- [grid.md](../../../libs/widget-kit/grid/docs/grid.md) - shared grid and AG Grid Enterprise licensing conventions.
- [widget-library.md](../../../tools/widget-plugin/docs/widget-library.md) - generator that scaffolds a widget remote.
