# Workbench Registration

Use this when wiring a widget remote into the showcase workbench.

1. Confirm the remote is registered in `apps/showcase/public/module-federation.manifest.json` as `<container-name>` pointing at its `remoteEntry.js` URL; the generator adds this automatically.
   In deployed environments, point that manifest entry at the environment's remote URL.
2. Add the kind to `WidgetKind` in `apps/showcase/src/app/features/workbench/models/workbench.model.ts`.
3. Add the kind's remote mapping to `WIDGET_REMOTES` in `apps/showcase/src/app/features/workbench/constants/widget-remotes.constants.ts`:
    - `container`: the normalized container name from `module-federation.config.ts`, for example `widgets_notes_widget`
    - `expose`: `Widget`
    - `supportsPreset`: `true` when the widget declares a `preset` input
4. Add widget configs to the relevant workspace entries in `WORKSPACE_TABS` in `apps/showcase/src/app/features/workbench/constants/workspace-tabs.constants.ts`, including `preset` when the widget reads preset data.
5. Confirm `widgets-<widget-name>` is in `implicitDependencies` in `apps/showcase/project.json` so the host depends on its remotes for build ordering and affected checks.
6. Do not add static imports of the widget component in `workbench.ts`; `RemoteWidget` loads `./Widget` through `RemoteWidgetLoader` with `loadRemote` and a `resource()`, then renders it with `NgComponentOutlet`.
7. Keep the widget component on the shared contract in `@showcase/state`: `title`, `subtitle`, `icon`, `iconTone`, `badge`, `badgeVariant`, `widgetId`, `workspaceId`, and `onAction`, plus optional `preset`. Send host intents with `onAction` instead of mutating host state.
8. Remove unused kinds, mappings, and imports.
