# Widget Metadata

`@shared-state/shared-state` owns the `WidgetMetadata` contract and `isWidgetMetadata` type guard in [widget-metadata.ts](../src/lib/widget-metadata.ts).
Each widget remote publishes one metadata object as its default export through the `./Metadata` Module Federation expose.
The showcase host loads these objects at runtime, so adding a widget remote does not require editing a central widget list.

## Contract

`WidgetMetadata` carries widget-level catalog attributes:

- `type` is the stable widget type identifier used by workspace widget instances.
- `name` and `description` identify the widget in the floating widget menu and seed instance chrome.
- `category` groups widgets in the menu.
- `tags` provide search and filter keys.
- `icon` and `iconTone` control menu and widget frame chrome.
- `defaultCols` and `defaultRows` set the initial grid size; the host clamps values to its grid bounds.
- `publishes` and `subscribes` optionally list versioned interop message wire values the widget publishes or subscribes to, so composition validation can check publisher and subscriber links without loading the remote.

`isWidgetMetadata()` validates required strings, tag entries, icon tone values, positive integer default sizes, and optional `publishes` and `subscribes` string arrays.
`npx nx run projects:check` validates that declared capability values match wire values in the interop message catalog and that each widget metadata module can be read without executing the remote.
Remotes should define metadata with `satisfies WidgetMetadata` or an explicit `WidgetMetadata` annotation and use `import type` so the metadata module stays free of runtime dependencies.

## Remote definition

Each remote keeps its metadata under `src/app/constants/<widget-name>.metadata.ts` and exposes it in `module-federation.config.ts`:

```ts
import type { WidgetMetadata } from "@shared-state/shared-state";

export const NOTES_WIDGET_METADATA: WidgetMetadata = {
    type: "notes",
    name: "Notes",
    description: "Capture workspace notes.",
    category: "Planning",
    tags: ["notes", "writing"],
    icon: "edit",
    iconTone: "primary",
    defaultCols: 4,
    defaultRows: 4,
    publishes: [],
    subscribes: [],
};

export default NOTES_WIDGET_METADATA;
```

```ts
exposes: {
    "./Widget": "./src/widget.ts",
    "./Metadata": "./src/app/constants/notes.metadata.ts",
},
```

## Host flow

[widget-catalog.ts](../../../apps/showcase/src/app/core/federation/widget-catalog.ts) reads the runtime remote manifest (served by the local widget gateway or generated into `apps/showcase/public/module-federation.manifest.json` from the widget inventory), loads `./Metadata` from each registered container with `loadRemote`, validates each export, and exposes sorted entries plus per-remote failures through `resource()`.
[workbench.store.ts](../../../apps/showcase/src/app/features/workbench/state/workbench/workbench.store.ts) combines seed widget references with the discovered metadata.
[widget-menu.ts](../../../apps/showcase/src/app/features/workbench/components/widget-menu/widget-menu.ts) indexes those definitions by name, description, type, category, tags, and placed instance counts.
[remote-widget-loader.ts](../../../apps/showcase/src/app/features/workbench/services/remote-widget-loader.ts) resolves a widget type to its discovered container before loading `./Widget`.

The generic contract stays in `@shared-state/shared-state`; per-widget metadata values live only in each widget remote.
The host keeps instance metadata separately as editable per-workspace widget state with `uuid`, `name`, `description`, and `tags`.
