# App Channels and Messaging Widgets

Each workbench tab is an app with a stable app ID from `appIdForTabId(tab.id)` in [access.model.ts](../src/app/core/state/access.model.ts).
The app ID is `builtin:<slug>` for seeded built-in catalog apps and `managed:<uuid>` for admin-created catalog apps, with legacy `created:<uuid>` IDs preserved for migrated created apps and `seed:<tabId>` still supported for legacy seeded tabs; `WORKSPACE_TABS` is currently empty.
Every app has one active pub/sub channel that all widgets placed in that app connect to.

## Channel behavior

The shared channel model, message catalog, delivery rules, and runtime service API live in [channels-and-messaging.md](../../../libs/interop/docs/channels-and-messaging.md) and the [message catalog](../../../libs/interop/docs/message-catalog.md).
Showcase-specific behavior:

- Private is the default selection and resolves to `private:<appId>:<workspaceId>`, so neither two apps nor two workspaces in the same app share a private channel key.
- Shared channels are `red`, `amber`, `green`, `blue`, and `violet`, resolved to `shared:<color>` so apps or workspaces that choose the same colour communicate.
- An app has one active channel selection at a time: private selections isolate each workspace inside the app, while a shared colour applies to every workspace in the app and matches other apps on that colour.
- Multi-workspace apps such as `Research Task Routing` keep their `Screening` and `Routing` workspaces isolated on the default private channel; see [ADR 0030](../../../docs/adr/0030-workspace-scoped-private-channel-routing.md).
- Private workspace channels keep the `Research Workspace` app and the private `Portfolio Desk` app isolated even when both place the `portfolio-exposure` widget.

## Switching app channels

- [app-channel.store.ts](../src/app/features/workbench/state/app-channel/app-channel.store.ts) is a route-scoped store provided in [app.routes.ts](../src/app/app.routes.ts).
- It loads per-user selections through [app-channel.persistence.ts](../src/app/features/workbench/state/app-channel/app-channel.persistence.ts) from `GET /api/me/app-channels`, saves through `PUT /api/me/app-channels`, and syncs effective selections into `InteropService`.
- Deleting an app from the shared catalog removes its channel selection through the shell catalog reconciliation (`AppChannelStore.removeApp()`), drops its runtime routing, and the backend prunes `appChannels` for that app ID for every user.
- Only the `workspace-admin` role receives the `switchAppChannel` capability in the session response; see [auth-and-access.md](./auth-and-access.md).
- [access.service.ts](../src/app/core/state/access.service.ts) exposes `canSwitchAppChannel`, and the backend rejects writes without the capability with `403`.
- [channel-selector.ts](../src/app/features/workbench/components/channel-selector/channel-selector.ts) renders the selector in the workspace sidebar for the active app.
- Expanded sidebars show a `Private (this workspace)` option plus the five colour channels, with the control disabled for roles without the capability.
- Collapsed sidebars show a colour or private icon button, or a menu with the same options for admins.
- Selecting a channel updates the app notice and immediately reroutes mounted widgets through the shared channel service, resolving each subscriber's workspace at publish time.
- Runtime channel assignments reset on logout and route teardown.

## Keep-alive mounting for live delivery

Cross-app delivery depends on open workbenches staying mounted rather than being destroyed when another tab is active.
The shell, workspace page, and grid keep-alive behavior and Gridster reveal handling are documented in [workspace-widgets.md](./workspace-widgets.md), and [ADR 0009](../../../docs/adr/0009-showcase-shell-and-workbench.md) records the decision.
Closing an app tab destroys its page, unsubscribes its widgets, and resets their local state.

## Messaging widgets

The workspace ships three messaging widgets:

- [send-message](../../widgets/core/send-message/docs/send-message.md) selects `InteropMessageType.Info`, `InteropMessageType.Warning`, or `InteropMessageType.Alert`, enters text, and publishes the typed message.
- [receive-message](../../widgets/core/receive-message/docs/receive-message.md) subscribes only to the selected message types, lists received messages with sender identity, and persists its subscriptions and up to 40 received messages through the generic widget state store.
- [message-logger](../../widgets/core/message-logger/docs/message-logger.md) subscribes to every message type and logs all messages received on the app channel.

The seeded `Interopability Test` catalog app places Send Message, Receive Message, and Message Logger together in one workspace so they can share an app channel.
The seeded `Research Workspace` catalog app places `security-search`, `credit-ratings`, and `portfolio-exposure` together on its private channel to demonstrate the versioned `research.instrument-selected.v1` contract.
`security-search` publishes the contract and the two subscribers resolve the identifier through `@research-service/research-service` and `@portfolio-service/portfolio-service`.

## Related decisions and code

- [ADR 0005](../../../docs/adr/0005-widget-contract-messaging-and-host-commands.md) records the typed pub/sub channel and persistence decisions.
- [ADR 0009](../../../docs/adr/0009-showcase-shell-and-workbench.md) records the keep-alive mounting decision.
- [ADR 0015](../../../docs/adr/0015-interop-library-and-message-catalog.md) records the interop library extraction and message catalog decisions.
- [ADR 0030](../../../docs/adr/0030-workspace-scoped-private-channel-routing.md) records workspace-scoped private routing.
- [ADR 0019](../../../docs/adr/0019-admin-managed-app-and-workspace-catalog.md) records the shared app catalog, app ID model, and deletion cleanup decisions.
- [channels-and-messaging.md](../../../libs/interop/docs/channels-and-messaging.md) documents the shared channel contracts and service.
- [message-catalog.md](../../../libs/interop/docs/message-catalog.md) documents every message type and payload shape.
- [auth-and-access.md](./auth-and-access.md) documents session capabilities and access decisions.
- [state-management.md](./state-management.md) documents state ownership and backend persistence.
- [workspace-widgets.md](./workspace-widgets.md) documents the workspace grid, sidebar, and keep-alive mounting.
- [shell.ts](../src/app/shell/shell.ts), [shell.html](../src/app/shell/shell.html), [workspace-page.ts](../src/app/features/workbench/workspace-page.ts), and [workspace-sidebar.ts](../src/app/features/workbench/components/workspace-sidebar/workspace-sidebar.ts).
