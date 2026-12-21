# Host Commands

`@interop/interop` provides a generic host command layer so widget remotes can trigger host behaviour without importing showcase code or each other.
The contract lives in [`host-command.model.ts`](../src/lib/host-command/host-command.model.ts) and the shared singleton service lives in [`host-command.service.ts`](../src/lib/host-command/host-command.service.ts).
See [ADR 0005](../../../docs/adr/0005-widget-contract-messaging-and-host-commands.md) and [ADR 0015](../../../docs/adr/0015-interop-library-and-message-catalog.md) for the decisions.

## Command types

| Enum member                        | Wire value              | Payload interface                 | Payload shape                                                                                   |
| ---------------------------------- | ----------------------- | --------------------------------- | ----------------------------------------------------------------------------------------------- |
| `HostCommandType.AppOpen`          | `app.open`              | `HostAppOpenPayload`              | `{ readonly appId: string; readonly workspaceId?: string }`                                     |
| `HostCommandType.NavigationSetLocked` | `navigation.setLocked` | `HostNavigationSetLockedPayload` | `{ readonly locked: boolean }`                                                                  |
| `HostCommandType.NotificationShow` | `notification.show`     | `HostNotificationShowPayload`     | `{ readonly notification: HostNotificationRequest }`                                            |

`HostCommand` is a discriminated union built from `HostCommandType` and `HostCommandPayloadMap`.
`HostCommandResult` is `{ ok: true }` or `{ ok: false, reason }`.
`HostCommandHandler` is the host-side adapter that exposes `apps`, `navigationLocked`, and `execute(command)`.

## Supporting types

- `HostAppWorkspace` describes an addressable workspace with `id` and `label`.
- `HostAppTarget` describes an addressable app with `appId`, `name`, `icon`, and its `HostAppWorkspace` list.
- `HostNotificationRequest` carries an optional `title`, a `message`, a `variant` from `neutral`, `info`, `success`, `warning`, or `danger`, and a `surface` of `bell`, `snackbar`, or `both`.

## `HostCommandService`

- It is a root `@Service()` singleton shared by the host and every remote through `createSharedConfig()` in [`tools/module-federation/shared.ts`](../../../tools/module-federation/shared.ts).
- Any widget injects it to read `connected`, `apps`, and `navigationLocked` signals and to call `execute(command)`.
- Commands use the enum, for example `{ type: HostCommandType.AppOpen, appId, workspaceId }`, or `{ type: HostCommandType.NotificationShow, notification }`.
- `connect(handler)` registers the host adapter and returns an identity-checked cleanup function.
- When no host is connected, `execute()` returns a failed result with a clear reason so standalone remote previews stay usable.
- Host handler errors are caught and returned as failed results instead of breaking the caller.

## Host integration

Showcase connects [`ShowcaseHostBridge`](../../../apps/showcase/src/app/core/host/showcase-host-bridge.ts) while the shell route is active and disconnects it on route teardown.
The bridge switches on `HostCommandType`, handles workspace-targeted app opening, session navigation lock updates, and notification delivery to the tab bar notification center and snackbar service.
The bridge, navigation lock, and notification center remain showcase-owned because they depend on showcase navigation, capabilities, and UI.
See [showcase host commands](../../../apps/showcase/docs/host-commands.md) for the host behaviour and the navigation lock rules.

## Relationship to other contracts

- `WidgetAction` and `onAction` remain the per-widget intent path for frame edit, remove, and local notice actions in `@shared-state/shared-state`.
- `InteropService` owns the app-scoped pub/sub channel for widget-to-widget messages; see [channels and messaging](./channels-and-messaging.md).
- `HostCommandService` owns host-level navigation, lock, and notification capabilities without widget-specific state types.
