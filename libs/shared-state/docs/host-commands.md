# Host Commands

`@shared-state/shared-state` provides a generic host command layer so widget remotes can trigger host behaviour without importing showcase code or each other.
The contract lives in [host-command.model.ts](../src/lib/host-command.model.ts) and the shared singleton service lives in [host-command.service.ts](../src/lib/host-command.service.ts).
See [ADR 0029](../../../docs/adr/0029-expose-typed-host-commands-and-navigation-lock.md) for the decision.

## Contract

- `HostAppTarget` describes an addressable app with `appId`, `name`, `icon`, and its `HostAppWorkspace` list.
- `HostNotificationRequest` carries an optional `title`, a `message`, a `variant` from `neutral`, `info`, `success`, `warning`, or `danger`, and a `surface` of `bell`, `snackbar`, or `both`.
- `HostCommand` is a typed union with `app.open`, `navigation.setLocked`, and `notification.show`.
- `HostCommandResult` is `{ ok: true }` or `{ ok: false, reason }`.
- `HostCommandHandler` is the host-side adapter that exposes `apps`, `navigationLocked`, and `execute(command)`.

## `HostCommandService`

- It is a root `@Service()` singleton shared by the host and every remote through `createSharedConfig()` in [tools/module-federation/shared.ts](../../../tools/module-federation/shared.ts).
- Any widget injects it to read `connected`, `apps`, and `navigationLocked` signals and to call `execute(command)`.
- `connect(handler)` registers the host adapter and returns an identity-checked cleanup function.
- When no host is connected, `execute()` returns a failed result with a clear reason so standalone remote previews stay usable.
- Host handler errors are caught and returned as failed results instead of breaking the caller.

## Host integration

Showcase connects [ShowcaseHostBridge](../../../apps/showcase/src/app/core/host/showcase-host-bridge.ts) while the shell route is active and disconnects it on route teardown.
The bridge handles workspace-targeted app opening, session navigation lock updates, and notification delivery to the tab bar notification center and snackbar service.
See [showcase host commands](../../../apps/showcase/docs/host-commands.md) for the host behaviour and the navigation lock rules.

## Relationship to other contracts

- `WidgetAction` and `onAction` remain the per-widget intent path for frame edit, remove, and local notice actions.
- `WidgetChannelService` remains the app-scoped pub/sub channel for widget-to-widget messages.
- `HostCommandService` owns host-level navigation, lock, and notification capabilities without widget-specific state types.
