# Module Federation Host

`showcase` is the Module Federation host application that renders design system components and loads showcase widget remotes at runtime.
Each widget is an independently deployable remote under `apps/widgets/<widget-name>` that exposes `./Widget`.
For widget conventions, see the `widget-manager` skill; for creating remotes, see [widget-library.md](../../../tools/widget-plugin/docs/widget-library.md).

## Startup and remote registration

[main.ts](../src/main.ts) fetches [module-federation.manifest.json](../public/module-federation.manifest.json), registers each entry with `registerRemotes` from `@module-federation/enhanced/runtime`, and then imports [bootstrap.ts](../src/bootstrap.ts) to start Angular.
The manifest maps container names such as `widgets_stats_widget` to that environment's `remoteEntry.js` URL.
The development manifest points at `http://localhost:<port>/remoteEntry.js` for each widget port.
Replace manifest URLs per environment when deploying the host and remotes separately.

## Shared runtime

[tools/module-federation/shared.ts](../../../tools/module-federation/shared.ts) defines `createSharedConfig()`, which the host and every widget remote pass to their federation config.
It marks Angular, RxJS, `tslib`, `@shared-state/shared-state`, and every `@design-system/*` package as shared singletons with `loaded-first` sharing, so the host and loaded remotes use the same instances.
Generic shared state services and widget contracts belong in `@shared-state/shared-state`, not in `apps/showcase`, so the host and remotes resolve the same module identity.
Each widget's own state interfaces, defaults, and type guards stay inside that widget remote.
Because `DsDesignSystemService` is a shared singleton, theme, color scheme, density, and runtime token changes made in the host update remote widgets without remote-specific providers.
Because `SharedStateService` is also a shared singleton from `@shared-state/shared-state`, host-seeded widget state is available to every remote without recreating components.
Remote widgets render inside the host document and inherit its root CSS variables and `data-ds-*` attributes, so token-driven widget styles update with the host's top bar controls.

## Build and dev server configuration

[module-federation.config.ts](../module-federation.config.ts) defines the host container and [rspack.config.ts](../rspack.config.ts) builds it with `createConfig` from `@nx/angular-rspack`.
Each widget has matching `module-federation.config.ts` and `rspack.config.ts` files that use the same shared config helper.
[tools/module-federation/rspack.ts](../../../tools/module-federation/rspack.ts) supplies `createFederationOverrides`, which registers `ModuleFederationPlugin`, sets module output with `publicPath: "auto"`, resolves workspace modules, disables the default split chunk cache groups, and disables the dev-server client on remotes.
The host keeps the dev-server client enabled and the remotes keep it disabled to avoid reload loops when they run inside the host page.
`@nx/rspack/plugin` in `nx.json` infers the Rspack `build`, `serve`, and `preview` targets from these configs.
The host build writes to `dist/apps/showcase/browser` and each remote build writes `remoteEntry.js` and assets to `dist/apps/widgets/<widget-name>/browser`.

## Workbench loading

[workbench.model.ts](../src/app/features/workbench/models/workbench.model.ts) defines `WidgetKind` for the host catalog along with the tab, workspace, widget, metadata, layout, and remote config types.
[widget-remotes.constants.ts](../src/app/features/workbench/constants/widget-remotes.constants.ts) maps each `WidgetKind` to a `WIDGET_REMOTES` entry with the container name and `expose: "Widget"`.
[remote-widget-loader.ts](../src/app/features/workbench/services/remote-widget-loader.ts) loads and caches the remote component promise per kind and removes failed entries so a retry can succeed.
[remote-widget.ts](../src/app/features/workbench/components/remote-widget/remote-widget.ts) models loading, resolved, and error states with `resource()` and renders the loaded component with `NgComponentOutlet`.
It passes the shared contract inputs from `@shared-state/shared-state`: `widgetId` from `metadata.uuid`, `workspaceId`, the card chrome inputs mapped from metadata and widget config, and the `onAction` callback input.
[workbench.ts](../src/app/features/workbench/workbench.ts) seeds widget state into `SharedStateService` from the per-widget mock data in the [testing-utils](../../../libs/testing-utils/src/lib/mock-data/) library and renders the grid through [workspace-grid.ts](../src/app/features/workbench/components/workspace-grid/workspace-grid.ts).
Widget metadata, grid, and layout behavior is documented in [workspace-widgets.md](./workspace-widgets.md).
Widget actions are emitted through the `RemoteWidget` `action` output and handled in `Workbench`.
The remote widget template shows a loading status while the resource resolves and an alert with a retry action if loading fails.
Because the host has no static imports of widget components, each widget compiles and deploys independently.

## Run locally

Start the host and one or more widget remotes together:

```sh
npx nx run-many -t serve -p showcase widgets-stats-widget
```

The host runs on port `4200` and each widget runs on the port in its `rspack.config.ts` and manifest entry.
A widget's `serve` target depends on `showcase:serve`, so `npx nx serve widgets-stats-widget` also starts the host.
Serving the host alone with `npx nx serve showcase` renders the design system shell, but widget slots report remote load errors until their remotes are served.
To check production builds locally, build the projects and serve their static output:

```sh
npx nx run-many -t build -p showcase widgets-stats-widget
npx nx run-many -t serve-static -p showcase widgets-stats-widget
```

## Validation

Run lint and build for the host and the affected remotes:

```sh
npx nx run-many -t lint -p widgets-stats-widget,showcase --skip-nx-cache
npx nx run-many -t build -p widgets-stats-widget,showcase --skip-nx-cache
```

Confirm the host loads remotes from the manifest and each remote build emits `remoteEntry.js`.

## Related code

- [main.ts](../src/main.ts) - fetches the manifest, registers remotes, and starts the host.
- [bootstrap.ts](../src/bootstrap.ts) - bootstraps the Angular host application.
- [module-federation.manifest.json](../public/module-federation.manifest.json) - remote container URLs for the active environment.
- [module-federation.config.ts](../module-federation.config.ts) - host Module Federation configuration.
- [rspack.config.ts](../rspack.config.ts) - host Rspack build and dev server configuration.
- [remote-widget.ts](../src/app/features/workbench/components/remote-widget/remote-widget.ts) - loads remote components and renders them with their inputs.
- [workbench.model.ts](../src/app/features/workbench/models/workbench.model.ts) - widget kind, tab, workspace, widget, and remote config types.
- [widget-remotes.constants.ts](../src/app/features/workbench/constants/widget-remotes.constants.ts) - `WIDGET_REMOTES` container mappings.
- [workspace-tabs.constants.ts](../src/app/features/workbench/constants/workspace-tabs.constants.ts) - tabs, workspaces, and widget configuration.
- [remote-widget-loader.ts](../src/app/features/workbench/services/remote-widget-loader.ts) - cached `loadRemote` component loader.
- [tools/module-federation/shared.ts](../../../tools/module-federation/shared.ts) - shared singleton runtime config for the host and remotes.
- [widget-contract.md](../../../libs/shared-state/docs/widget-contract.md) - shared widget input, identity, and action contract.
- [widget-state.md](../../../libs/shared-state/docs/widget-state.md) - shared generic widget state service and host mock seeding.
- [tools/module-federation/rspack.ts](../../../tools/module-federation/rspack.ts) - Rspack Module Federation overrides for the host and remotes.
- [widget-library.md](../../../tools/widget-plugin/docs/widget-library.md) - generator that scaffolds a widget remote.
