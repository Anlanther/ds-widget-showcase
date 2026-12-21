# Workbench Registration

Use this when a widget remote should appear in the showcase workbench.

1. Confirm the remote is registered in `apps/showcase/public/module-federation.manifest.json` as `<container-name>` pointing at its `remoteEntry.js` URL; the generator adds this automatically.
   In deployed environments, point that manifest entry at the environment's remote URL.
   Confirm its dev server port is in the widget port range defined in `tools/ports/ports.json`, matches its manifest entry, and stays container-internal; `npx nx run ports:check` validates these port assignments. `.devcontainer/devcontainer.json` forwards only the fixed browser-facing ports, so new widgets do not require editing it. `npx nx run local-widget-host:serve` discovers widgets and exposes them through port `4300`, including standalone previews at `http://localhost:4300/widgets/<container>/`; `npx nx run local-widget-host:serve-widgets --widgets=<name>` starts selected widget dev servers, and `npx nx run showcase:local` serves showcase against the gateway.
2. Confirm the remote defines `WidgetMetadata` in `apps/widgets/<name>/src/app/constants/<name>.metadata.ts` and exposes it through `./Metadata` in `module-federation.config.ts`, along with `./Widget` from `src/widget.ts`.
   `WidgetCatalog` in `apps/showcase/src/app/core/federation/widget-catalog.ts` discovers every manifest remote's `./Metadata` at runtime. Do not add static widget kinds, remote mappings, or catalog metadata to showcase.
3. Do not add static widget seed entries or static widget kinds to showcase. Widgets are discovered from remote metadata, added to workspaces from the widget menu or editor, and persisted per user. Built-in apps that place widgets are declared in `apps/showcase/src/app/features/apps/constants/built-in-apps.constants.ts` and list their widget types in `widgetTypes`.
4. Define the widget state interface, default state, and type guards inside the widget remote under `src/app/models/` and `src/app/constants/`, and add an opaque mock data file under `libs/testing-utils/src/lib/mock-data/` that `widget-state.mock.ts` registers; keep `libs/shared-state` limited to generic contracts and services.
5. Confirm `widgets-<name>` is in `implicitDependencies` in `apps/showcase/project.json` so the host depends on its remotes for build ordering and affected checks.
6. Do not add static imports of the widget component in `workbench.ts`; `RemoteWidget` loads `./Widget` through `RemoteWidgetLoader` with `loadRemote` and a `resource()`, then renders it with `NgComponentOutlet`.
7. Keep the widget component on the single `host` input from `@shared-state/shared-state`: `readonly host = input.required<WidgetHostInputs>()`, which carries `title`, `subtitle`, `icon`, `iconTone`, `badge`, `badgeVariant`, `tags`, `cols`, `rows`, `manageable`, `appId`, `widgetId`, `workspaceId`, and `onAction`, and render `app-widget-frame` from `@widget-frame/widget-frame` instead of `ds-card`. Read host state from `SharedStateService`, use `injectInterop()` from `@interop/interop` for typed pub/sub messages, and send host intents with `host().onAction` instead of mutating host state.
8. Remove unused kinds, mappings, and imports.

Shared widget components in `@widget-kit/<domain>` do not add manifest entries, metadata exposes, or widget kinds; only widget remotes register in the workbench.
