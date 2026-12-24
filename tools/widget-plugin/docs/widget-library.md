# Widget Remote Generator

`@workspace/widget-plugin:widget-library` scaffolds a showcase widget Module Federation remote under `apps/widgets/<name>`.

## Usage

```sh
npx nx g @workspace/widget-plugin:widget-library notes
npx nx g @workspace/widget-plugin:widget-library notes --port 4210 --icon bell
npx nx g @workspace/widget-plugin:widget-library notes --category Planning --tags notes,writing --description "Capture workspace notes."
```

The generator uses the name as the remote folder and project suffix, so all widgets live directly under `apps/widgets/<name>` without a `-widget` suffix.
A trailing `-widget` is stripped when provided, so `notes-widget` still creates `apps/widgets/notes`.
It allocates the next free port in the widget port range defined in [ports.json](../../ports/ports.json) when `--port` is omitted, skipping reserved workspace ports and existing remotes, and defaults the standalone preview icon to `grid`.
`--type` defaults to the widget name and becomes the stable widget type identifier used by workspace state.
`--description`, `--category`, and comma-separated `--tags` populate the widget metadata that the floating widget menu indexes at runtime.
It rejects non-kebab-case names, an existing `apps/widgets/<name>` directory, a `--port` outside the widget port range, a reserved port, and a port already used by a manifest remote.

## Generated output

- `apps/widgets/<name>/` with `project.json` containing tags `scope:widgets` and `type:widget-remote` plus `serve` and `serve-static` targets, `tsconfig.json`, `tsconfig.app.json`, typed `module-federation.config.ts`, `rspack.config.ts`, `README.md`, and `docs/index.md`.
- `src/main.ts`, `src/bootstrap.ts`, `src/widget.ts`, `src/index.html`, `src/styles.scss`, and `src/remote/remote-shell.ts` for the remote entry and standalone preview.
- `src/styles.scss` includes `@include ds.base-reset;` from `@design-system/styles`, and `rspack.config.ts` configures the `libs/design-system/styles/scss` Sass include path and passes `index: createFederatedIndexConfig()` so the standalone index strips the duplicate `styles.js` script.
- `apps/widgets/<name>/src/app/<name>.{ts,html,scss}` using `app-widget-frame` from `@widget-frame/widget-frame` and the single `host` input typed as `WidgetHostInputs` from `@shared-state/shared-state`, which includes frame chrome (`tags`, `cols`, `rows`, `manageable`) and `onAction`.
- A working persisted-state scaffold: `src/app/models/<name>.model.ts` with the widget state interface, `src/app/constants/<name>.constants.ts` with default state, schema version, and state key, and `src/app/state/<name>.store.ts` as a component-provided store using `PersistedWidgetState<T>` and `WidgetStateService` with a key derived from `widgetHostIdentity()`.
- The generated template renders the persisted count and an Increment action so the new widget demonstrates backend state restoration through `/api/me/widget-state` without host edits.
- A `src/app/components/` folder is reserved for widget-local child components so the widget stays composable.
- The generated component SCSS keeps only host sizing and minimal composition styles and loads `@use "index" as ds;` for shared helpers.
- `apps/widgets/<name>/src/app/models/<name>.model.ts`, `apps/widgets/<name>/src/app/constants/<name>.constants.ts`, and `apps/widgets/<name>/src/app/constants/<name>.metadata.ts` exporting the default `WidgetMetadata` for the `./Metadata` expose.
- `module-federation.config.ts` exposing `./Widget` from `src/widget.ts` and `./Metadata` from `src/app/constants/<name>.metadata.ts`.
- A manifest entry in `apps/showcase/public/module-federation.manifest.json` for the assigned port, an `implicitDependencies` entry in `apps/showcase/project.json`, and `@nx/rspack/plugin` in `nx.json` when missing.

The remote dev server runs on the assigned port and serves `remoteEntry.js`.
Widget dev server ports stay container-internal and are reached through the `local-widget-host` gateway on port `4300`; the generator does not add them to `.devcontainer/devcontainer.json` `forwardPorts`.
The generated `index.html` uses a relative base href, so standalone previews work at `http://localhost:4300/widgets/<container>/` through the gateway without an extra forwarded port.
The generated `serve` target depends on `showcase:serve`, and `serve-static` serves `dist/apps/widgets/<name>/browser` for production-like checks.

The generator does not edit `tsconfig.base.json`: widgets are application remotes, not published packages, and are loaded through Module Federation rather than path aliases.

## Follow-up

The generated remote is discovered automatically through the manifest and its `./Metadata` expose, and by `local-widget-host` when scanning `apps/widgets`, so no showcase kind, remote mapping, global widget metadata registration, or local host command edit is needed.
Add workspace seed entries in `apps/showcase/src/app/features/workbench/constants/workspace-tabs.constants.ts` only when the widget should appear in seeded workspaces.
Update `docs/workspace.md`, `docs/workspace-projects/applications-and-widgets.md`, `docs/design-system-development.md`, and the root `docs/index.md` package list when the new remote should appear in workspace project lists.
Keep widget state interfaces, defaults, schema versions, parsers, and keys inside the generated widget remote; do not add widget-specific state to `libs/shared-state` or another widget.
The generated store uses the generic `PersistedWidgetState<T>` helper, so new widgets persist state automatically through the host `WidgetStateStore` and `/api/me/widget-state`.
Shared components used by multiple widgets belong in `libs/widget-kit/<domain>` through `widget-kit-manager`; never import a component from another widget remote or copy a shared component between remotes.
See [shared-widget-components.md](../../../docs/shared-widget-components.md) for placement and promotion rules.
Cross-widget messaging uses `injectInterop(widgetHostIdentity(this.host))` from `@interop/interop` and `@shared-state/shared-state`; see [channels-and-messaging.md](../../../libs/interop/docs/channels-and-messaging.md) and the [message catalog](../../../libs/interop/docs/message-catalog.md).
Shared Angular, design system, AG Grid, Highcharts, and widget-kit singletons live in `tools/module-federation/shared.ts`, and Rspack federation overrides, the federated index transformer, and the `AG_GRID_LICENSE_KEY` build-time define live in `tools/module-federation/rspack.ts`; keep widget federation configs on those helpers.
Widget remotes use `resource()` from `@angular/core` with `firstValueFrom(...)` instead of `rxResource()` from `@angular/core/rxjs-interop` for async loading state because Module Federation does not share the internal `rxjs-interop` chunks; adapt domain service documentation examples that use `rxResource()` when generating widget code.
