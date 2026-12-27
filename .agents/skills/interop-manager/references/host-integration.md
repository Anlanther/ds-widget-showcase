# Host Integration

Use this reference when changing how the showcase host connects to `@interop/interop`.
The guiding rule is that interop contracts and runtime are shared, while showcase policy, routes, UI, and backend endpoints stay in `apps/showcase`.

## Ownership boundary

| Concern                                                                                                                                                   | Owner                 |
| --------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------- |
| `InteropService`, `injectInterop`, message catalog, channel model, channel wire helpers, `HostCommandService`                                             | `libs/interop`        |
| `AppChannelStore`, `AppChannelPersistence`, channel selector and option constants                                                                         | `apps/showcase`       |
| `AppCatalogStore`, `AppCatalogPersistence`, shell catalog reconciliation                                                                                  | `apps/showcase`       |
| Shared app and workspace catalog records and `/api/apps` routes                                                                                           | `tools/local-backend` |
| `ShowcaseHostBridge`, `NavigationLockService`, `NotificationCenterService`, notification UI                                                               | `apps/showcase`       |
| `WidgetDialogStore`, `WidgetDialogHost`, `WidgetDialogWindow`, host dialog validation, movement, confirmation, sizing memory, and transient state cleanup | `apps/showcase`       |
| `WidgetAction`, `onAction`, content-only widget contract, metadata, non-persisted shared widget seed state, generic persisted widget state                | `libs/shared-state`   |

Keep pure helpers in `interop` only when they operate on the interop contracts without importing showcase services.
Do not move showcase stores, routes, capability checks, notification UI, or backend endpoint paths into `libs/interop`.

## App channel host flow

- `AppChannelPersistence` owns `GET /api/me/app-channels` and `PUT /api/me/app-channels` and uses `parseAppChannelMap()` and `serializeAppChannelMap()` from `@interop/interop`.
- `AppChannelStore` is route-provided, loads persisted selections, overlays local edits, and syncs the effective map into `InteropService.replaceAppChannels()`.
- Switching requires the `switchAppChannel` capability through `AccessService`; the backend also rejects unauthorized writes with `403`.
- On route teardown and logout, call `InteropService.resetAppChannels()`.
- Private selections resolve to `private:<appId>:<workspaceId>` and shared colours resolve to `shared:<color>` through the interop channel model; publish-time routing passes sender and subscriber workspace IDs and the channel selector copy says `Private (this workspace)`.
- `ShowcaseHostBridge.apps()` derives `HostAppTarget` entries from `AppCatalogStore.cards()` and merges workspaces from open tabs or `createAppTab(card)`, so catalog changes update targets reactively and `app.open` resolves cards from the catalog.
- Deleting an app removes its app target and dependent channel selection: the shell reconciles catalog changes, calls `AppChannelStore.removeApp()` for deleted app IDs, and the backend prunes `appChannels` for every user.

## Connecting a host command handler

1. Add or change the command in `libs/interop/src/lib/host-command/host-command.model.ts`: enum member, payload interface, `HostCommandPayloadMap` entry, and command union.
2. Switch on `HostCommandType` in `apps/showcase/src/app/core/host/showcase-host-bridge.ts` and return `HostCommandResult`.
3. Connect the handler through `HostCommandService.connect()` and disconnect it on destroy; the showcase route provider owns the bridge lifetime.
4. Keep validation and user-facing failure reasons in the host adapter so widgets can show inline feedback.
5. Return `{ ok: false, reason }` when no host is connected or when a handler throws.
6. Update `libs/interop/docs/host-commands.md`, `apps/showcase/docs/host-commands.md`, and the showcase console demo when its behavior changes.
7. For `WidgetDialogOpen`, validate `widgetType`, bounded `title`, bounded flat string `context`, finite positive `size`, and optional boolean `movable` and `confirmClose` in `WidgetDialogStore`; require an active workspace; reject missing, disabled, or hidden targets with `{ ok: false, reason }`; allow locked targets read-only; render a host-owned headerless `ds-dialog` with the window frame; and finalize transient `dialog:<uuid>` state after the target component destroys.

## Widget-side usage

- Inject `HostCommandService` from `@interop/interop` for host capabilities.
- Build commands with `HostCommandType` enum members, not raw wire strings.
- Read `connected`, `apps`, and `navigationLocked` signals for reactive host state.
- Keep `onAction` for per-widget content and notice intents such as `notify`; host frame actions are emitted directly by the host-owned frame, and host commands are not routed through `onAction` or channels.
- Open another widget in a host dialog only through `HostCommandType.WidgetDialogOpen` with a stable `widgetType`; read optional context from `host().dialog?.context` in the target widget and never import a peer widget or add a dialog message type.

## Validation

```sh
npx nx run-many -t lint -p interop,showcase --skip-nx-cache
npx nx run-many -t build -p interop,showcase --skip-nx-cache
npx nx run interop:check-docs
npx playwright test tests/interop/interop.spec.ts tests/widgets/showcase-console.spec.ts tests/shell/widget-dialogs.spec.ts
```
