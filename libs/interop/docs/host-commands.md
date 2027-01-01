# Host Commands

`@interop/interop` provides a generic host command layer so widget remotes can trigger host behaviour without importing showcase code or each other.
The contract lives in [`host-command.model.ts`](../src/lib/host-command/host-command.model.ts) and the shared singleton service lives in [`host-command.service.ts`](../src/lib/host-command/host-command.service.ts).
See [ADR 0003](../../../docs/adr/0003-widget-remotes-contract-and-interop.md) for the decisions.

## Command types

| Enum member                           | Wire value             | Payload interface                | Payload shape                                                                                                                                                                                                                                     |
| ------------------------------------- | ---------------------- | -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `HostCommandType.AppOpen`             | `app.open`             | `HostAppOpenPayload`             | `{ readonly appId: string; readonly workspaceId?: string }`                                                                                                                                                                                       |
| `HostCommandType.NavigationSetLocked` | `navigation.setLocked` | `HostNavigationSetLockedPayload` | `{ readonly locked: boolean }`                                                                                                                                                                                                                    |
| `HostCommandType.NotificationShow`    | `notification.show`    | `HostNotificationShowPayload`    | `{ readonly notification: HostNotificationRequest }`                                                                                                                                                                                              |
| `HostCommandType.WidgetDialogOpen`    | `widget.openDialog`    | `HostWidgetDialogOpenPayload`    | `{ readonly widgetType: string; readonly title?: string; readonly context?: Readonly<Record<string, string>>; readonly size?: { readonly width: number; readonly height: number }; readonly movable?: boolean; readonly confirmClose?: boolean }` |

`HostCommand` is a discriminated union built from `HostCommandType` and `HostCommandPayloadMap`.
`HostCommandResult` is `{ ok: true }` or `{ ok: false, reason }`.
`HostCommandHandler` is the host-side adapter that exposes `apps`, `navigationLocked`, and `execute(command)`.

## Supporting types

- `HostAppWorkspace` describes an addressable workspace with `id` and `label`.
- `HostAppTarget` describes an addressable app with `appId`, `name`, `icon`, and its `HostAppWorkspace` list.
- `HostNotificationRequest` carries an optional `title`, a `message`, a `variant` from `neutral`, `info`, `success`, `warning`, or `danger`, and a `surface` of `bell`, `snackbar`, or `both`.
- `HostWidgetDialogOpenPayload` carries the target `widgetType`, an optional dialog `title` bounded to 120 characters, an optional flat string `context` map with at most 32 entries, keys up to 64 characters, and values up to 2048 characters, an optional preferred `size` with finite positive `width` and `height`, and optional `movable` and `confirmClose` booleans. `movable` defaults to `true`; `confirmClose` defaults to `false`.

## `HostCommandService`

- It is a root `@Service()` singleton shared by the host and every remote through `createSharedConfig()` in [`tools/module-federation/shared.ts`](../../../tools/module-federation/shared.ts).
- Any widget injects it to read `connected`, `apps`, and `navigationLocked` signals and to call `execute(command)`.
- Commands use the enum, for example `{ type: HostCommandType.AppOpen, appId, workspaceId }`, `{ type: HostCommandType.NotificationShow, notification }`, or `{ type: HostCommandType.WidgetDialogOpen, widgetType, title, context, size }`.
- `connect(handler)` registers the host adapter and returns an identity-checked cleanup function.
- When no host is connected, `execute()` returns a failed result with a clear reason so standalone remote previews stay usable.
- Host handler errors are caught and returned as failed results instead of breaking the caller.

## Host integration

Showcase connects [`ShowcaseHostBridge`](../../../apps/showcase/src/app/core/host/showcase-host-bridge.ts) while the shell route is active and disconnects it on route teardown.
The bridge switches on `HostCommandType`, handles workspace-targeted app opening, session navigation lock updates, notification delivery to the tab bar notification center and snackbar service, and widget dialog opening through the route-scoped showcase `WidgetDialogStore`.
The bridge, navigation lock, notification center, and widget dialogs remain showcase-owned because they depend on showcase navigation, capabilities, and UI.
`widget.openDialog` targets a widget by its stable `WidgetMetadata.type`, requires an active workspace, and rejects missing, disabled, or hidden targets with `{ ok: false, reason }`.
The host resolves the target through `WidgetCatalog`, renders it with `RemoteWidget` in a host-owned headerless `ds-dialog` with the host-owned window frame, creates a transient `dialog:<uuid>` instance, and passes optional read-only context through `host().dialog.context`.
Opening a widget dialog is a host command rather than a new interop message type.
See [showcase host commands](../../../apps/showcase/docs/host-commands.md) and [showcase widget dialogs](../../../apps/showcase/docs/widget-dialogs.md) for the host behaviour and the navigation lock rules.

## `HostAccessAdminService`

The admin access bridge lives in [`host-access.model.ts`](../src/lib/host-access/host-access.model.ts) and [`host-access.service.ts`](../src/lib/host-access/host-access.service.ts).
Showcase connects a handler backed by the route-scoped `AccessPolicyStore`, exposing unfiltered `targets`, `policies`, `principals`, `revision`, `saving`, `error`, and save/remove intents as signals.
The admin-only `showcase-console` widget uses the service for workspace visibility, read-only, lock, and hide controls without importing host feature code or calling HTTP directly.
`HostAccessPolicy` uses structured app, workspace, scoped-widget, and global-widget resources with role/group selectors, `readOnly`, `locked`, or `hidden` rules, and optional widget feature policies with enabled and CRUD action allowlists.
`HostAccessTargets.features` carries widget feature definitions discovered from loaded widget metadata so admin surfaces can edit feature permissions.

## Relationship to other contracts

- `WidgetAction` and `onAction` remain the per-widget content intent path, such as `notify`, in `@shared-state/shared-state`; host frame actions are emitted directly by the host-owned frame.
- `InteropService` owns the app-scoped pub/sub channel for widget-to-widget messages; see [channels and messaging](./channels-and-messaging.md).
- `HostCommandService` owns host-level navigation, lock, notification, and widget dialog capabilities without widget-specific state types.
