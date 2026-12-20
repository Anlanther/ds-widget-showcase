# ADR 0029: Expose Typed Host Commands and Navigation Lock

## Status

Accepted

## Date

2026-12-20

## Scope

- `widget`
- `showcase`
- `shared-state`

## Context

Widgets need to trigger showcase-level behaviour such as opening an app on a specific workspace, locking navigation, and creating notifications.
`showcase-console` is the demo widget that exposes every capability, but the capability itself should be available to every widget remote.
ADR 0009 established `WidgetAction` and `onAction` as one-way host intents for actions such as `notify`, `edit`, and `remove`.
Those actions are routed through `WorkspaceGrid` and `WorkspacePage`, carry no host context, return no result, and do not reach shell navigation or host notifications cleanly.
The `ds-tab-bar` bell was static with a hardcoded badge and a dead notice action, and notifications were not stored or displayed in a panel.
Workspace selection lived in a local `linkedSignal` inside `WorkspacePage`, so an app tab could not be opened directly on a target workspace.
The shell keeps one wildcard route mounted so open tabs survive navigation, which means route guards do not reliably run for in-shell URL changes.
All built-in apps previously supported only one workspace, which made optional workspace targeting impossible to demonstrate.
The user decided that the host capability should not be named for the console widget, that a multi-workspace built-in app should be added with `showcase-console` placed automatically, that notifications and lock state are session-only, and that the notification bell lives in `ds-tab-bar`.

## Decision

Add a generic `HostCommandService` to `@shared-state/shared-state` as a shared singleton.
Model host commands in `host-command.model.ts` with `HostAppTarget`, `HostAppWorkspace`, typed notification request types, `HostCommand`, `HostCommandResult`, and `HostCommandHandler`.
The initial commands are `app.open`, `navigation.setLocked`, and `notification.show`.
Widgets inject `HostCommandService`, read its `connected`, `apps`, and `navigationLocked` signals, and call `execute(command)`.
The service returns a typed failure when no host is connected, so standalone remote previews remain usable.
Showcase registers `ShowcaseHostBridge` through the shell route providers so one host handler is connected for the shell session and disconnected on route teardown.
Keep `WidgetAction` for per-widget frame and notice intents and keep `WidgetChannelService` for app-scoped widget pub/sub.

Extract shell tab and navigation state into the route-scoped `ShellNavigationStore`.
It owns `openTabs`, `activeTabId`, app opening, tab switching and closing, route reconciliation, widget ensuring for every workspace in a tab, and navigation lock checks.
Move workspace selection into the route-scoped `WorkspaceSelectionStore`, keyed by shell tab ID, so `WorkspacePage` reads selected workspace from the store and the host bridge can target a workspace before or after activating a tab.
Keep the sidebar selection controlled so a rejected navigation attempt does not visually change the active workspace.

Add the root `NavigationLockService` with a `locked` signal and session reset.
While locked, block tab changes, app opening, Apps and My Apps switching, workspace sidebar switching, direct URL and history changes, active-tab closing, and `app.open` commands from any widget.
Allow closing inactive tabs because the visible page does not change.
Allow logout as an escape hatch and reset lock and notification state through `AuthService.logout()`.
Restore the active page's canonical URL when a locked URL change is detected, and show the shell lock status indicator and a warning snackbar for blocked user navigation.

Add the root `NotificationCenterService` for session-only notifications and unread counts.
Replace the static bell in `ds-tab-bar` with `NotificationCenter` and an anchored `NotificationPanel` opened through `DsOverlayService`.
The panel lists notifications newest first with unread state, variant, timestamp, per-item mark-read and remove actions, mark all as read, and clear.
Deliver snackbar surfaces with `DsSnackbarService` and support bell-only, snackbar-only, and both surfaces.

Extend built-in apps with per-workspace definitions that carry workspace labels, metadata, and widget types.
Preserve the existing `Interopability Test` workspace ID and add `Console Lab` with `Console` and `Activity` workspaces.
Place `showcase-console` automatically in the `Console` workspace and place the messaging widgets in `Activity`.
Ensure app widgets per workspace instead of only the first workspace.
Implement `showcase-console` as a standalone widget remote that demonstrates navigation targeting, the navigation lock toggle, and notification delivery, while any other widget can use `HostCommandService` directly.

## Alternatives considered

- **Name the shared service and host bridge after `showcase-console`** - rejected by the user because every widget should share the capability and `showcase-console` should only demonstrate it.
- **Extend `WidgetAction` for the new commands** - rejected because the console needs host context, reactive state, command results, and shell-level execution that would leak through `WorkspaceGrid` and `WorkspacePage`.
- **Use `WidgetChannelService` for host commands** - rejected because channels are app-scoped widget pub/sub and do not represent host control.
- **Let widgets import showcase services directly or use DOM events** - rejected by ADR 0007 and ADR 0009 and incompatible with independently deployable remotes.
- **Enforce the navigation lock with route guards only** - rejected because the single wildcard route keeps the shell mounted and in-shell URL changes do not reliably run route guards.
- **Persist the navigation lock or notification history in the backend** - rejected by the user decision to keep both session-only.
- **Keep the static bell badge or route notifications through dead notice state** - rejected because the bell needs live unread state and the notification panel and snackbars need real delivery.
- **Add only a single-workspace console app** - rejected by the user decision to create a multi-workspace built-in app so workspace targeting is directly testable.
- **Store the selected workspace locally in `WorkspacePage`** - rejected because the host bridge cannot target a workspace in an already open app.

## Consequences

- Every widget can use one typed host capability without importing showcase code, while `showcase-console` demonstrates all current commands.
- Host behaviour is testable through the console widget and through other widgets that inject `HostCommandService`.
- Navigation lock enforcement is centralized in the shell navigation layer and also blocks direct URL history changes with URL restoration.
- Workspace targeting is reactive and survives keep-alive tab switching because selection is keyed by tab ID in a route-scoped store.
- The notification bell now reflects live unread state and exposes an accessible notification panel, while snackbars reuse `DsSnackbarService`.
- Built-in apps can define multiple workspaces and place different widgets in each workspace.
- Session-only lock and notification state resets on logout and reload.
- The shared-state contract package gains host command types and a singleton service, which must stay generic and free of widget-specific state.
- Visual baselines change for the new built-in app card, the dynamic bell badge, and the Console Lab workspace.

## References

- [ADR 0007: Use Module Federation per Widget Remote](./0007-use-module-federation-per-widget-remote.md)
- [ADR 0008: Share Runtime Singletons Across Remotes](./0008-share-runtime-singletons-across-remotes.md)
- [ADR 0009: Use Typed Widget Contract and Shared State](./0009-use-typed-widget-contract-and-shared-state.md)
- [ADR 0018: Open Apps as Route-Addressable Tabs](./0018-open-apps-as-route-addressable-tabs.md)
- [ADR 0024: Widget Pub/Sub Channels with Typed Messages](./0024-widget-pubsub-channels-with-typed-messages.md)
- [host-commands.md](../../libs/shared-state/docs/host-commands.md)
- [host-commands.md](../../apps/showcase/docs/host-commands.md)
- [widget-contract.md](../../libs/shared-state/docs/widget-contract.md)
- [state-management.md](../../apps/showcase/docs/state-management.md)
- [showcase-console.md](../../apps/widgets/showcase-console/docs/showcase-console.md)
- `libs/shared-state/src/lib/host-command.model.ts`
- `libs/shared-state/src/lib/host-command.service.ts`
- `apps/showcase/src/app/core/host/showcase-host-bridge.ts`
- `apps/showcase/src/app/core/state/navigation-lock.service.ts`
- `apps/showcase/src/app/core/state/notification-center.service.ts`
- `apps/showcase/src/app/shell/state/shell-navigation.store.ts`
- `apps/showcase/src/app/features/workbench/state/workspace-selection/workspace-selection.store.ts`
- `apps/showcase/src/app/shell/components/notification-center/notification-center.ts`
