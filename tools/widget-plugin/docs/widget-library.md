# Widget Remote Generator

`@workspace/widget-plugin:widget-library` scaffolds a showcase widget Module Federation remote under `apps/widgets/<domain>/<widget-group>/<name>`.

## Usage

```sh
npx nx g @workspace/widget-plugin:widget-library notes --project showcase-examples --group data-display
npx nx g @workspace/widget-plugin:widget-library notes --project showcase-examples --group data-display --port 4214 --icon bell
npx nx g @workspace/widget-plugin:widget-library notes --project showcase-examples --group data-display --category Planning --tags notes,writing --description "Capture workspace notes."
```

`--project` is required and must identify a record in `configuration/projects/<project-id>.json`.
`--group` is required and must identify a widget group in `configuration/domains/<domain>.json` for the project's domain.
The generator validates the project and domain group registries and the shared widget inventory with `npx nx run projects:check` rules, derives the domain from the project record, and writes the remote under `apps/widgets/<domain>/<widget-group>/<name>`.
A trailing `-widget` is stripped when provided, so `notes-widget` also creates `apps/widgets/<domain>/<widget-group>/notes`.
It also writes `configuration/widgets/<type>.json` with an experimental lifecycle record and review date.
The generator uses the widget name as the remote folder, Nx project suffix and federation container suffix, so existing remotes keep IDs such as `widgets-notes`, `widgets_notes`, widget type `notes`, port `4202` and build output `dist/apps/widgets/notes/browser` through source path moves.
It allocates the next free port from the validated widget inventory in the widget port range defined in [ports.json](../../ports/ports.json) when `--port` is omitted, skipping reserved workspace ports and existing remotes, and defaults the standalone preview icon to `grid`.
`--type` defaults to the widget name and becomes the stable widget type identifier used by workspace state.
`--description`, `--category`, and comma-separated `--tags` populate the widget metadata that the floating widget menu indexes at runtime.
It rejects non-kebab-case names, missing or unregistered projects, an invalid project registry or widget inventory, an existing widget directory or ID, duplicate Nx project, widget type or container IDs, a `--port` outside the widget port range, a reserved port, and a port already used by another remote.

## Generated output

- `apps/widgets/<domain>/<widget-group>/<name>/` with `project.json` containing tags `scope:widgets`, `type:widget-remote`, `project:<project-id>` and `domain:<domain-id>` plus `serve` and `serve-static` targets, `tsconfig.json`, `tsconfig.app.json`, typed `module-federation.config.ts`, `rspack.config.ts`, `README.md`, `docs/index.md`, and `docs/<name>.md` with the required `## Features`, `## Design system components`, and `## Custom components` headings.
- `src/main.ts`, `src/bootstrap.ts`, `src/widget.ts`, `src/index.html`, `src/styles.scss`, and `src/remote/remote-shell.ts` for the remote entry and standalone preview; the preview wraps content in `app-widget-preview-shell` from `@widget-frame/widget-frame`.
- `storybook/<name>.stories.ts`, `storybook/<name>.docs.ts`, `storybook/mocks/`, `storybook/docs/`, and `storybook/tsconfig.json` for widget Storybook coverage; stories render the widget inside the host-owned `app-widget-frame` through the shared `@workspace/storybook` helper and expose the required resizable, window frame, loading, mock data, and error stories, frame controls, and Actions. `storybook/<name>.docs.ts` declares the design system and custom component inventories that the section files re-export. Mocks are split by concept under `storybook/mocks/` with an `index.ts` barrel, docs are section files under `storybook/docs/` composed by `index.ts` with `buildWidgetStoryDocs` from `@workspace/storybook`, and all Storybook files stay outside `src/` so the remote build is unchanged.
- `storybook/tsconfig.json` extends `../tsconfig.app.json` and includes the storybook folder plus widget source for editor and typechecking support.
- `src/styles.scss` includes `@include ds.base-reset;` from `@design-system/styles`, and `rspack.config.ts` configures the `libs/design-system/styles/scss` Sass include path and passes `index: createFederatedIndexConfig()` so the standalone index strips the duplicate `styles.js` script.
- `apps/widgets/<domain>/<widget-group>/<name>/src/app/<name>.{ts,html,scss}` using content-only `app-widget-content` from `@widget-frame/widget-frame` and the single content `host` input typed as `WidgetHostInputs` from `@shared-state/shared-state`, which includes identity, optional dialog context, and `onAction`; the host owns `app-widget-frame` and its workspace, window, and preview variants.
- A working persisted-state scaffold: `src/app/models/<name>.model.ts` with the widget state interface, `src/app/constants/<name>.constants.ts` with default state, schema version, and state key, and `src/app/state/<name>.store.ts` as a component-provided store using `PersistedWidgetState<T>` and `WidgetStateService` with a key derived from `widgetHostIdentity()`.
- The generated template renders the persisted count and an Increment action so the new widget demonstrates backend state restoration through `/api/me/widget-state` without host edits.
- A `src/app/components/` folder is reserved for widget-local child components so the widget stays composable.
- The generated component SCSS keeps only host sizing and minimal composition styles and loads `@use "index" as ds;` for shared helpers.
- `apps/widgets/<domain>/<widget-group>/<name>/src/app/models/<name>.model.ts`, `apps/widgets/<domain>/<widget-group>/<name>/src/app/constants/<name>.constants.ts`, and `apps/widgets/<domain>/<widget-group>/<name>/src/app/constants/<name>.metadata.ts` exporting the default `WidgetMetadata` for the `./Metadata` expose, including empty `publishes` and `subscribes`, `hostContractRange`, `requiredSingletons`, `stateSchemaVersion`, and `frame` defaults with `hideHeader: false` and `transparentBackground: false`.
- `module-federation.config.ts` exposing `./Widget` from `src/widget.ts` and `./Metadata` from `src/app/constants/<name>.metadata.ts`.
- `@nx/rspack/plugin` in `nx.json` when missing.

The generator never edits `apps/showcase/public/module-federation.manifest.json`, `apps/showcase/project.json` or any other host file, and it does not add `implicitDependencies` to showcase.
Regenerate the local development manifest from the widget inventory after creating the remote:

```sh
npx nx run local-widget-host:sync-manifest
```

The development manifest is a local preview convenience, not the deployed catalogue.
Release publication and descriptor creation stay separate from generation; see [releases.md](../../releases/docs/releases.md).
Run `npx nx run projects:sync-codeowners` after adding the new widget so `.github/CODEOWNERS` covers the grouped path, then run `npx nx run projects:check` and `npx nx run ports:check`.

The remote dev server runs on the assigned port and serves `remoteEntry.js`.
Widget dev server ports stay container-internal and are reached through the `local-widget-host` gateway on port `4300`; the generator does not add them to `.devcontainer/devcontainer.json` `forwardPorts`.
The generated `index.html` uses a relative base href, so standalone previews work at `http://localhost:4300/widgets/<container>/` through the gateway without an extra forwarded port.
The generated `serve` target depends on `showcase:serve`, and `serve-static` serves `dist/apps/widgets/<name>/browser` for production-like checks.
The build output path stays keyed by the widget name, not the grouped source path, so existing asset paths and placement IDs survive moves.

The generator does not edit `tsconfig.base.json`: widgets are application remotes, not published packages, and are loaded through Module Federation rather than path aliases.

## Follow-up

Use [widget-onboarding.md](../../../configuration/docs/widget-onboarding.md) for the complete onboarding checklist, fixture setup and validation sequence.
The generated remote is discovered automatically from the shared widget inventory and its `./Metadata` expose, and through the local development manifest or gateway, so no showcase kind, remote mapping, global widget metadata registration, or local host command edit is needed.
Add workspace seed entries in `tools/local-backend/catalog/seed.mjs` or `configuration/apps/<slug>/app.json` only when the widget should appear in seeded workspaces.
Update `docs/workspace.md`, `docs/workspace-projects/applications-and-widgets.md`, `docs/design-system-development.md`, and the root `docs/index.md` package list when the new remote should appear in workspace project lists.
Keep widget state interfaces, defaults, schema versions, parsers, and keys inside the generated widget remote; do not add widget-specific state to `libs/shared-state` or another widget.
The generated store uses the generic `PersistedWidgetState<T>` helper, so new widgets persist state automatically through the host `WidgetStateStore` and `/api/me/widget-state`.
Shared components used by multiple widgets belong in `libs/widget-kit/<domain>` through `widget-kit-manager` and must be recorded in the owning project's `sharedPackages` registry entry; never import a component from another widget remote or copy a shared component between remotes.
See [shared-widget-components.md](../../../docs/shared-widget-components.md) for placement and promotion rules.
Cross-widget messaging uses `injectInterop(widgetHostIdentity(this.host))` from `@interop/interop` and `@shared-state/shared-state`; see [channels-and-messaging.md](../../../libs/interop/docs/channels-and-messaging.md) and the [message catalog](../../../libs/interop/docs/message-catalog.md).
Shared Angular, design system, AG Grid, Highcharts, and widget-kit singletons live in `tools/module-federation/shared.ts`, and Rspack federation overrides, the federated index transformer, and the `AG_GRID_LICENSE_KEY` build-time define live in `tools/module-federation/rspack.ts`; keep widget federation configs on those helpers and keep generator templates in sync with committed Rspack configs.
Widget remotes use `resource()` from `@angular/core` with `firstValueFrom(...)` instead of `rxResource()` from `@angular/core/rxjs-interop` for async loading state because Module Federation does not share the internal `rxjs-interop` chunks; adapt domain service documentation examples that use `rxResource()` when generating widget code.
Widget-local Playwright tests, when added, live in `apps/widgets/<domain>/<widget-group>/<name>/tests/` with an app-local `playwright.config.ts` and an `e2e` target.
Widget Storybook files generated under `storybook/` are discovered by the shared catalog in `libs/design-system/ui/.storybook`; run `npm run storybook:docs:check`, `npx nx run design-system:storybook`, `npx nx run design-system:build-storybook`, and `npm run test:deploy-storybook` after changing them, and see [storybook.md](../../../docs/storybook.md) for widget story conventions.
