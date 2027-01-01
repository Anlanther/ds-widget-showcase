# Module Federation Host

`showcase` is the Module Federation host application that renders design system components and loads showcase widget remotes at runtime.
Each widget is an independently deployable remote under `apps/widgets/<domain>/<widget-group>/<widget-name>` that exposes `./Widget` and `./Metadata`; the domain folder matches its `domain:<id>` tag, the group matches `configuration/domains/<domain>.json`, and the Nx project name, container, widget type, port and build output path stay stable across moves; see [ADR 0005](../../../docs/adr/0005-widget-layout-generator-local-development-and-tests.md).
`./Widget` default-exports the widget component and `./Metadata` default-exports its `WidgetMetadata` from `src/app/constants/<widget-name>.metadata.ts`.
Widget conventions live in the `widget-manager` skill, remote scaffolding in [widget-library.md](../../../tools/widget-plugin/docs/widget-library.md), and the local gateway, dev server and validation workflows in [module-federation-local.md](./module-federation-local.md).

## Startup and remote registration

[main.ts](../src/main.ts) loads [runtime-config.json](../public/runtime-config.json) through [runtime-config.ts](../src/app/core/config/runtime-config.ts), then imports [bootstrap.ts](../src/bootstrap.ts) to start Angular.
When `catalogueUrl` is empty, it fetches the manifest through [remote-manifest.ts](../src/app/core/federation/remote-manifest.ts) and registers each entry with `registerRemotes` from `@module-federation/enhanced/runtime`; when `catalogueUrl` is set, it skips the manifest and lets [widget-catalog.ts](../src/app/core/federation/widget-catalog.ts) fetch the deployed catalogue instead.
The manifest maps container names such as `widgets_send_message` to that environment's `remoteEntry.js` URL.
The checked-in development manifest points at `http://localhost:<port>/remoteEntry.js` per widget port and is generated from the validated widget inventory with `npx nx run local-widget-host:sync-manifest`; it is a local preview convenience, not the deployed catalogue.
If the manifest fails to load, Showcase logs the error and bootstraps without remotes so the shell renders instead of a blank page.

Runtime configuration keys:

| Key                    | Behaviour                                                                                                                                       |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `remoteManifestUrl`    | Development manifest URL, default `module-federation.manifest.json`.                                                                            |
| `catalogueUrl`         | Optional deployed catalogue URL; non-empty selects deployed catalogue mode.                                                                     |
| `allowedRemoteOrigins` | Allowed remote origins; empty means only the manifest URL origin.                                                                               |
| `apiBaseUrl`           | API base URL, empty for same-origin.                                                                                                            |
| `apiAuthMode`          | `cookie` (default) or `bearer`.                                                                                                                 |
| `useHashRouting`       | Boolean, default `false`.                                                                                                                       |
| `release`              | Optional metadata: `environment` (default `local`), `version`, `commit`, `builtAt`, `servedAt`, `deployedAt`, `deploymentTag`, `deploymentUrl`. |

Manifest and catalogue remote entries are rejected unless their origin is allowed, so the checked-in local runtime config allows `http://localhost:4300`.
During local serving, [rspack.config.ts](../rspack.config.ts) serves `/runtime-config.json` through [local-runtime-config.ts](../../../tools/local-dev/local-runtime-config.ts) with the package version, working-tree git commit and dev-server start time merged in.
It reads `SHOWCASE_BASE_HREF` for Pages builds and defines `globalThis.ngDevMode` when missing so a production host can load development widget remotes from local dev servers.
Published runtime configuration values for Pages and production builds live in [deployment.md](../../../docs/deployment.md).

## Shared runtime and build configuration

Shared singletons, the Rspack federation overrides, the federated index transform, `AG_GRID_LICENSE_KEY` handling and build output paths live in [module-federation-build.md](./module-federation-build.md).
Two rules from that document affect host code directly: widget remotes use `resource()` from `@angular/core` instead of `rxResource()` from `@angular/core/rxjs-interop` because Module Federation does not share the internal Angular `rxjs-interop` chunks, so `rxResource()` inside a remote can throw outside an injection context in the host, while host code may keep using `rxResource()`; and shared widget components belong in `@widget-kit/<domain>` libraries rather than in `apps/showcase`, because the host and every remote must resolve one module identity.

## Workbench loading

[widget-catalog.ts](../src/app/core/federation/widget-catalog.ts) discovers widgets in two modes and caches the catalog in a `resource()`; widget types are plain strings, so the host has no static imports of widget components or central widget lists and each widget compiles and deploys independently.

| Mode                 | Behaviour                                                                                                                                                                                                                                                                                                                                                                                                   |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Development manifest | Loads `./Metadata` from every manifest container with `loadRemote`, validates it with `isWidgetMetadata`, reports duplicate widget types and per-remote failures without blocking available widgets, and enriches entries with `domainId`, `widgetGroupId` and `widgetGroupName` from the `widget-inventory.json` next to the manifest when reachable.                                                      |
| Deployed catalogue   | Fetches `catalogueUrl` through `HttpClient`, validates the snapshot with [deployed-widget-catalogue.ts](../src/app/core/federation/deployed-widget-catalogue.ts), uses data-only metadata without executing `./Metadata`, rejects duplicate widget types, duplicate containers and unapproved origins, registers only non-disabled `remoteEntry` URLs, and pins `catalogueRevision` until the page reloads. |

Registering catalogue remotes does not fetch them, so the deployed host requests only the widget remotes whose placements actually render; `tests/release/release-catalogue.spec.ts` asserts one catalogue request and only the used remote entries.
The local backend assembles the deployed catalogue from widget metadata files and active [release descriptors](../../../configuration/docs/widget-release-model.md) with per-project environment pointers, validated against [runtime-profile.json](../../../configuration/host/runtime-profile.json), without executing remote code.
The runtime manifest and `./Metadata` expose remain development and preview discovery, not a deployed release catalogue.
The compiled `WidgetMetadata` contract stays unchanged; catalogue entries carry grouping fields from the widget inventory and entries without grouping fall back to category grouping.
A disabled catalogue entry stays in the catalog with `disabled: true`, is omitted from the widget menu, and renders the `widget-unavailable` placeholder with its recorded reason while preserving the widget placement and persisted state.

[remote-widget-loader.ts](../src/app/features/workbench/services/remote-widget-loader.ts) resolves a widget type to its discovered container, loads `./Widget` through `loadRemote`, caches the component promise per type, and removes failed entries so a retry can succeed.
[remote-widget.ts](../src/app/features/workbench/components/remote-widget/remote-widget.ts) models loading, resolved and error states with `resource()`, renders the component with `NgComponentOutlet`, and records host-side `render` and `load-failure` usage through `WidgetUsageService` without reading widget payloads.
Its template checks the resource error state before reading its value, shows a loading status while the resource resolves, renders `widget-loading-error` with a retry action when loading fails, and clears the failed loader promise so retry can recover; a failed remote stays isolated to its placement and does not block sibling widgets or unrelated workspaces.
`RemoteWidget` wraps remote content in the host-owned `app-widget-frame` and passes the content host contract from `@shared-state/shared-state` as the single `host` input: `appId` from the active workbench tab, `widgetId` from `metadata.uuid`, `workspaceId`, the `onAction` callback, and an optional `dialog` context object forwarded only when present.
Frame chrome and frame actions remain host-owned; [widget-remote.constants.ts](../src/app/core/federation/widget-remote.constants.ts) defines the `Widget` and `Metadata` expose names.
`hideHeader` and `transparentBackground` resolve from the workspace placement override, then the widget metadata `frame` default, then `DEFAULT_WIDGET_FRAME_CONFIG`.
Widget actions are emitted through the `RemoteWidget` `action` output: `WorkspaceGrid` maps frame `edit` and `remove` actions to its layout management outputs, `WorkspacePage` handles `notify` actions, and widget dialog cards map `notify` to host snackbars while ignoring frame management actions.
Widget dialogs render the same `RemoteWidget` in a host-owned `ds-dialog` with a synthetic `dialog:<uuid>` identity; see [widget-dialogs.md](./widget-dialogs.md).
Workspace metadata, menu, grid, layout and state behavior is documented in [workspace-widgets.md](./workspace-widgets.md), [state-management.md](./state-management.md) and [loading-states.md](../../../docs/loading-states.md).

## Related code

- [workbench.model.ts](../src/app/features/workbench/models/workbench.model.ts) and [workspace-page.ts](../src/app/features/workbench/workspace-page.ts) - workbench types, active workspace tab page and widget host.
- [widget-grouping.ts](../src/app/core/federation/widget-grouping.ts), [widget-catalog.model.ts](../src/app/core/federation/widget-catalog.model.ts) and [api-base-url.interceptor.ts](../src/app/core/config/api-base-url.interceptor.ts) - widget grouping, catalog types and API base URL resolution.
- [shell.ts](../src/app/shell/shell.ts), [shell-navigation.store.ts](../src/app/shell/state/shell-navigation.store.ts), [shell-navigation.state.ts](../src/app/shell/state/shell-navigation.state.ts) and [showcase-debug-bridge.service.ts](../src/app/shell/services/showcase-debug-bridge.service.ts) - shell composition, tab navigation state and the dev-only `__showcase` console bridge.
- [proxy.local.config.cjs](../proxy.local.config.cjs) and [module-federation.manifest.json](../public/module-federation.manifest.json) - local manifest proxy configuration and the generated development manifest.
- [module-federation-build.md](./module-federation-build.md) - shared singleton runtime, Rspack overrides and build output paths.
- [widget-contract.md](../../../libs/shared-state/docs/widget-contract.md), [widget-state.md](../../../libs/shared-state/docs/widget-state.md) and [widget-state-persistence.md](../../../libs/shared-state/docs/widget-state-persistence.md) - widget host contract, seed state and persisted state.
- [widget-release-model.md](../../../configuration/docs/widget-release-model.md) - release descriptors, environment pointers, catalogue snapshots, promotion and rollback.
- [local-widget-host](../../../tools/local-widget-host/docs/local-widget-host.md) and [local-backend](../../../tools/local-backend/docs/local-backend.md) - local widget gateway and local backend.
