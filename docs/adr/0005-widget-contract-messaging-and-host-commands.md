# ADR 0005: Widget Contract, Messaging, and Host Commands

## Status

Accepted

The messaging and host-command contracts and runtime were later moved to `@interop/interop` and the message catalog shape was updated in [ADR 0015](./0015-interop-library-and-message-catalog.md); the behavioral decisions in this record remain in effect.
The requirement that every remote widget declare the host contract as separate inputs was later superseded by [ADR 0016](./0016-single-widget-host-input-object.md); private channel key resolution is superseded by [ADR 0030](./0030-workspace-scoped-private-channel-routing.md), which resolves private channels per app and workspace while shared colours stay app-wide; the remaining contract, state, messaging, and host command decisions stay in effect.
The host seed contract `WidgetStateSnapshot<TState>` was later renamed `WidgetStateSeed<TState>` in [ADR 0017](./0017-generic-widget-state-persistence.md), and `SharedStateService` remains the non-persisted host seed store.

## Date

2026-12-20

## Scope

- `widget`
- `showcase`
- `shared-state`
- `local-backend`

## Context

Remote widgets need host state, instance identity, card chrome, and a way to notify the host without importing host code.
The early design passed a `preset` input and kept widget state interfaces in a shared library, which coupled the shared package to every widget's domain and made widget projects less independent.
Widgets placed in the same app also need to communicate without importing each other or mutating host state directly, each app needs an isolated default channel, and an app must be able to switch to one of five predetermined shared colour channels so widgets in separate apps can exchange messages.
The same widget type can be placed multiple times in one workspace and in different workspaces, so widget identity must stay per instance and the message contract must remain typed and discoverable instead of using an untyped event bus.
The user decided to persist channel selections in the local backend, restrict switching to `workspace-admin`, keep open workbenches mounted so cross-app delivery is live, and replace all existing widgets with `send-message`, `receive-message`, and `message-logger`.
Widgets also need to trigger showcase-level behaviour such as opening an app on a specific workspace, locking navigation, and creating notifications.
The existing `WidgetAction` and `onAction` contract is a one-way host intent that is routed through `WorkspaceGrid` and `WorkspacePage`, carries no host context or result, and does not reach shell navigation or host notifications cleanly.
The tab bar bell was static with a hardcoded badge and a dead notice action, workspace selection lived in a local `linkedSignal` inside `WorkspacePage`, the single wildcard shell route means route guards do not reliably run for in-shell URL changes, and all built-in apps previously supported only one workspace.
The user decided that the host capability should not be named for the console widget, that a multi-workspace built-in app should be added with `showcase-console` placed automatically, that notifications and lock state are session-only, and that the notification bell lives in `ds-tab-bar`.

## Decision

### Typed host contract and shared state

- Let `@shared-state/shared-state` own the generic typed contract shared by the host and remotes.
- Every remote widget declares `widgetId`, `workspaceId`, `appId`, `onAction`, and the card chrome inputs through `WidgetHostInputs`.
- `WidgetAction` describes intents sent to the host, and `onAction` is a callback input because `NgComponentOutlet` supports inputs but not outputs.
- `SharedStateService` exposes host-supplied widget state keyed by `workspaceId` and `widgetId`, with generic `WidgetStateSnapshot<TState>` and `selectWidgetState<TState>` APIs.
- Keep each widget's state interfaces, defaults, and type guards inside that widget remote under `src/app/models/` and `src/app/constants/`, and keep `WidgetMetadata` and `isWidgetMetadata` in the shared library because metadata is the catalog contract consumed by the host.
- Pass IDs and read-only context instead of mutable objects, and never import showcase code from a widget.
- Widgets fall back to their own default state when the host has not seeded state, so standalone previews remain usable, and hosts seed opaque payloads that widgets interpret with their own types.
- Adding a new action requires extending `WidgetAction` and handling it in the host.

### Widget pub/sub channels and typed messages

- Add `WidgetChannelService` and `injectWidgetChannel` to `@shared-state/shared-state` so host and remote widgets share one in-memory pub/sub bus through the existing shared singleton package.
- Model the channel selection as `{ kind: "private" } | { kind: "shared", color }`, resolve every private selection to `private:<appId>`, and resolve shared colour selections to `shared:<color>` for the five colours `red`, `amber`, `green`, `blue`, and `violet`.
- Treat the app as the workbench tab and use `appIdForTabId()` as the stable app ID across seeded tabs, catalog app tabs, and created app tabs, and pass `appId` through `WorkspacePage`, `WorkspaceGrid`, and `RemoteWidget` without changing `WidgetInstanceInputs` keys used by `SharedStateService`.
- Keep a typed message catalog and envelope in `libs/shared-state` with a message type map, payload map, sender identity `{ appId, workspaceId, widgetId }`, and timestamp, starting with `message.info`, `message.warning`, and `message.alert`.
- Route messages at publish time by resolving the sender and each subscriber from their app ID and current selection, so switching an app channel reroutes existing subscriptions without resubscribing.
- Exclude a widget instance from receiving its own messages by default while still delivering to other instances of the same widget type in the same or different workspaces, isolate subscriber errors so one failing handler does not stop delivery, and clean up subscriptions with `DestroyRef` when a widget component is destroyed.
- Persist per-user app channel selections through the local backend contract in [ADR 0010](./0010-state-management-persistence-and-debugging.md), require the `switchAppChannel` capability granted only to `workspace-admin` per [ADR 0011](./0011-authentication-access-and-roles.md), and reject backend writes without that capability with HTTP `403`.
- Add a route-scoped `AppChannelStore` and `AppChannelPersistence` in showcase that sync selections into `WidgetChannelService` and reset runtime selections on logout and route teardown.
- Add an app channel selector to the workspace sidebar that shows the current selection, labels the private option as app-local, and allows switching only when `canSwitchAppChannel` is true.
- Delete the previous widget remotes and add `send-message`, `receive-message`, and `message-logger` with messaging behavior, metadata, workspace seeds, and mock access rules aligned to them.
- Cross-app and cross-workspace delivery depends on the keep-alive mounting recorded in [ADR 0009](./0009-showcase-shell-and-workbench.md).

### Host commands, navigation lock, and notifications

- Add a generic `HostCommandService` to `@shared-state/shared-state` as a shared singleton.
- Model host commands in `host-command.model.ts` with `HostAppTarget`, `HostAppWorkspace`, typed notification request types, `HostCommand`, `HostCommandResult`, and `HostCommandHandler`.
- The initial commands are `app.open`, `navigation.setLocked`, and `notification.show`, and widgets inject `HostCommandService`, read its `connected`, `apps`, and `navigationLocked` signals, and call `execute(command)`.
- Return a typed failure when no host is connected so standalone remote previews remain usable.
- Register `ShowcaseHostBridge` through the shell route providers so one host handler is connected for the shell session and disconnected on route teardown, and keep `WidgetAction` for per-widget frame and notice intents and `WidgetChannelService` for app-scoped widget pub/sub.
- Target shell navigation through the route-scoped `ShellNavigationStore` and `WorkspaceSelectionStore` recorded in [ADR 0009](./0009-showcase-shell-and-workbench.md), so the host bridge can target a workspace before or after activating a tab.
- Add the root `NavigationLockService` with a `locked` signal and session reset.
- While locked, block tab changes, app opening, Apps and My Apps switching, workspace sidebar switching, direct URL and history changes, active-tab closing, and `app.open` commands from any widget; allow closing inactive tabs because the visible page does not change; allow logout as an escape hatch and reset lock and notification state through `AuthService.logout()`; restore the active page's canonical URL when a locked URL change is detected; and show the shell lock status indicator and a warning snackbar for blocked user navigation.
- Add the root `NotificationCenterService` for session-only notifications and unread counts, and replace the static bell in `ds-tab-bar` with `NotificationCenter` and an anchored `NotificationPanel` opened through `DsOverlayService`.
- The panel lists notifications newest first with unread state, variant, timestamp, per-item mark-read and remove actions, mark all as read, and clear, delivers snackbar surfaces with `DsSnackbarService`, and supports bell-only, snackbar-only, and both surfaces.
- Extend built-in apps with per-workspace definitions that carry workspace labels, metadata, and widget types, preserve the existing `Interopability Test` workspace ID, and add `Console Lab` with `Console` and `Activity` workspaces.
- Place `showcase-console` automatically in the `Console` workspace and place the messaging widgets in `Activity`, ensure app widgets per workspace instead of only the first workspace, and implement `showcase-console` as a standalone widget remote that demonstrates navigation targeting, the navigation lock toggle, and notification delivery while any other widget can use `HostCommandService` directly.

## Alternatives considered

- **Pass a `preset` input with widget state** - rejected because it duplicates shared state in inputs and keeps initial state coupled to host seeds.
- **Put every widget's state interfaces in `shared-state`** - rejected because the shared library would depend on every widget's domain and break decoupling.
- **Use a global store for host-widget communication** - rejected because it couples remotes to host internals and complicates independent deployment.
- **Emit DOM events or use an untyped event bus** - rejected because the contract would lose type safety and discoverability.
- **Bind widget outputs through `NgComponentOutlet`** - rejected because the outlet does not support output bindings, so a typed callback input is required.
- **Maintain a central widget kind list in showcase** - rejected because runtime metadata discovery removes host edits for new widgets.
- **Use a global `"private"` channel** - rejected because every app would communicate by default; private channels must always resolve to `private:<appId>`.
- **Let widgets import each other's services or state** - rejected because remotes must remain independently deployable and must not depend on other widget projects.
- **Put channel routing only in the host application** - rejected because remote widgets could not publish or subscribe through the shared runtime without importing host code.
- **Keep channel selection session-only or let any signed-in user switch channels** - rejected by the user decisions to persist channel selection in the backend and restrict switching to `workspace-admin`.
- **Add retained messages instead of keeping workbenches mounted** - considered for cross-tab delivery but not chosen; the user chose keep-alive mounting recorded in [ADR 0009](./0009-showcase-shell-and-workbench.md).
- **Keep the old widget catalog and add messaging widgets alongside it** - rejected by the user decision to delete all existing widgets and replace them with the messaging set.
- **Name the shared service and host bridge after `showcase-console`** - rejected by the user because every widget should share the capability and `showcase-console` should only demonstrate it.
- **Extend `WidgetAction` for the new host commands** - rejected because the console needs host context, reactive state, command results, and shell-level execution that would leak through `WorkspaceGrid` and `WorkspacePage`.
- **Use `WidgetChannelService` for host commands** - rejected because channels are app-scoped widget pub/sub and do not represent host control.
- **Let widgets import showcase services directly or use DOM events for host commands** - rejected by [ADR 0004](./0004-widget-remotes-and-shared-runtime.md) and incompatible with independently deployable remotes.
- **Enforce the navigation lock with route guards only** - rejected because the single wildcard route keeps the shell mounted and in-shell URL changes do not reliably run route guards.
- **Persist the navigation lock or notification history in the backend** - rejected by the user decision to keep both session-only.
- **Keep the static bell badge or route notifications through dead notice state** - rejected because the bell needs live unread state and the notification panel and snackbars need real delivery.
- **Add only a single-workspace console app** - rejected by the user decision to create a multi-workspace built-in app so workspace targeting is directly testable.

## Consequences

### Positive

- The host and remotes share one typed contract with no host imports from widgets, and widget-specific state can change independently of the shared library.
- Widgets communicate through a typed shared bus without importing host or peer widget code, private channels are isolated per app, and apps on the same colour channel can exchange messages while keeping per-instance identity.
- Every widget can use one typed host capability without importing showcase code, while `showcase-console` demonstrates all current commands and other widgets can inject `HostCommandService`.
- Navigation lock enforcement is centralized in the shell navigation layer and also blocks direct URL history changes with URL restoration, while live unread notification state replaces the static bell.
- Built-in apps can define multiple workspaces and place different widgets in each workspace.

### Negative

- Existing widgets must declare the `appId` input alongside `widgetId` and `workspaceId`.
- The shared-state package owns the typed message catalog and host command types, so adding cross-widget message types or host commands updates the shared contract package, which must stay generic and free of widget-specific state.
- Channel switching is role-gated in both the UI and backend, backend writes require the capability, and channel selections load asynchronously through persisted stores.
- The workbench now ships three messaging widgets instead of the previous nine domain widgets.
- Cross-app and cross-workspace delivery depends on keep-alive mounting, so inactive tabs and workspaces stay loaded.
- Session-only lock and notification state resets on logout and reload, and visual baselines change for the new built-in app card, dynamic bell badge, and Console Lab workspace.

### Neutral

- The shared-state package gains generic host command types and a singleton service.
- Visibility of the messaging widgets and host commands is documented in the shared-state, showcase, and widget documentation.

## References

- [widget-contract.md](../../libs/shared-state/docs/widget-contract.md)
- [widget-state.md](../../libs/shared-state/docs/widget-state.md)
- [widget-metadata.md](../../libs/shared-state/docs/widget-metadata.md)
- [channels-and-messaging.md](../../libs/interop/docs/channels-and-messaging.md)
- [host-commands.md](../../libs/interop/docs/host-commands.md)
- [host-commands.md](../../apps/showcase/docs/host-commands.md)
- [state-management.md](../../apps/showcase/docs/state-management.md)
- [app-channels.md](../../apps/showcase/docs/app-channels.md)
- [showcase-console.md](../../apps/widgets/core/diagnostics/showcase-console/docs/showcase-console.md)
- `libs/interop/src/lib/host-command/host-command.model.ts`
- `libs/interop/src/lib/host-command/host-command.service.ts`
- `libs/interop/src/lib/channels/channel.model.ts`
- `libs/interop/src/lib/runtime/interop.service.ts`
- `apps/showcase/src/app/core/host/showcase-host-bridge.ts`
- `apps/showcase/src/app/core/state/navigation-lock.service.ts`
- `apps/showcase/src/app/core/state/notification-center.service.ts`
- `apps/showcase/src/app/shell/components/notification-center/notification-center.ts`
- [ADR 0004: Widget Remotes and Shared Runtime](./0004-widget-remotes-and-shared-runtime.md)
- [ADR 0009: Showcase Shell and Workbench](./0009-showcase-shell-and-workbench.md)
- [ADR 0010: State Management, Persistence, and Debugging](./0010-state-management-persistence-and-debugging.md)
- [ADR 0011: Authentication, Access, and Roles](./0011-authentication-access-and-roles.md)
