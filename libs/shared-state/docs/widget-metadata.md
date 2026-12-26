# Widget Metadata

`@shared-state/shared-state` owns the `WidgetMetadata` contract, the `WIDGET_HOST_CONTRACT_VERSION` host contract constant and the `isWidgetMetadata` type guard in [widget-metadata.ts](../src/lib/widget-metadata.ts).
Each widget remote publishes one metadata object as its default export through the `./Metadata` Module Federation expose.
The showcase host loads these objects at runtime in manifest preview mode and reads the same metadata data-only from the deployed catalogue in catalogue mode, so adding a widget remote does not require editing a central widget list.

## Contract

`WidgetMetadata` carries widget-level catalog attributes:

- `type` is the stable widget type identifier used by workspace widget instances.
- `name` and `description` identify the widget in the floating widget menu and seed instance chrome.
- `category` groups widgets in the menu.
- `tags` provide search and filter keys.
- `icon` and `iconTone` control menu and widget frame chrome.
- `defaultCols` and `defaultRows` set the initial grid size; the host clamps values to its grid bounds.
- `publishes` and `subscribes` optionally list versioned interop message wire values the widget publishes or subscribes to, so composition validation can check publisher and subscriber links without loading the remote.
- `hostContractRange` declares the semver range of host widget contracts the widget supports; the current host contract version is `WIDGET_HOST_CONTRACT_VERSION` (`1.0.0`) and must match `configuration/host/runtime-profile.json`.
- `requiredSingletons` maps shared runtime packages to semver ranges that must be satisfied by the host runtime profile before a release can activate.
- `stateSchemaVersion` records the persisted widget state schema version so release descriptors and rollback decisions keep migrations readable across a rollback window.

`isWidgetMetadata()` validates required strings, tag entries, icon tone values, positive integer default sizes, optional `publishes` and `subscribes` string arrays, optional `hostContractRange`, optional `requiredSingletons` string records and optional positive integer `stateSchemaVersion`.
`npx nx run projects:check` validates that declared capability values match wire values in the interop message catalog and that each widget metadata module can be read without executing the remote.
`npx nx run releases:check` validates that release descriptors match this metadata source and satisfy host compatibility ranges.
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
    hostContractRange: "^1.0.0",
    requiredSingletons: {
        "@angular/core": "~22.3.0",
        rxjs: "~7.8.0",
        tslib: "^2.3.0",
        "@interop/interop": "^0.0.0",
        "@shared-state/shared-state": "^0.0.0",
    },
    stateSchemaVersion: 1,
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

[widget-catalog.ts](../../../apps/showcase/src/app/core/federation/widget-catalog.ts) reads the runtime remote manifest in preview mode (served by the local widget gateway or generated into `apps/showcase/public/module-federation.manifest.json` from the widget inventory), loads `./Metadata` from each registered container with `loadRemote`, validates each export, and exposes sorted entries plus per-remote failures through `resource()`.
When runtime configuration sets `catalogueUrl`, it instead fetches one revisioned deployed catalogue snapshot with data-only metadata, registers only approved non-disabled remote entries, and exposes the pinned `catalogueRevision`.
Disabled entries remain in the catalog with their recorded reason and render the unavailable placeholder while preserving placements and state.
[workbench.store.ts](../../../apps/showcase/src/app/features/workbench/state/workbench/workbench.store.ts) combines seed widget references with the discovered metadata.
[widget-menu.ts](../../../apps/showcase/src/app/features/workbench/components/widget-menu/widget-menu.ts) indexes those definitions by name, description, type, category, tags, and placed instance counts.
[remote-widget-loader.ts](../../../apps/showcase/src/app/features/workbench/services/remote-widget-loader.ts) resolves a widget type to its discovered container before loading `./Widget`.

The generic contract stays in `@shared-state/shared-state`; per-widget metadata values live only in each widget remote.
Capability grouping is not part of `WidgetMetadata`; the host catalog enriches entries with `domainId`, `widgetGroupId` and `widgetGroupName` from deployed catalogue or gateway discovery, so capability group changes do not require rebuilding widgets and existing remotes remain valid.
The host keeps instance metadata separately as editable per-workspace widget state with `uuid`, `name`, `description`, and `tags`.
