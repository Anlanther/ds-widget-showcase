# App Channels and Messaging Widgets

Each workbench tab is an app with a stable app ID from `appIdForTabId(tab.id)` in [access.model.ts](../src/app/core/state/access.model.ts).
The app ID is `seed:<tabId>` for seeded tabs, `builtin:<slug>` for built-in apps, and `created:<uuid>` for created apps.
Every app has one active pub/sub channel that all widgets placed in that app connect to.

## Channel behavior

- Private is the default selection and resolves to `private:<appId>`, so two apps on private channels never share a channel key.
- Shared channels are `red`, `amber`, `green`, `blue`, and `violet`, resolved to `shared:<color>` so apps that choose the same colour communicate.
- An app has exactly one active channel at a time; switching to a colour leaves the app's private channel, and switching back to private isolates it again.
- The channel applies to every workspace in the app, so widgets in different workspaces of one app resolve to the same key.
- `WidgetChannelService` in [shared-state](../../../libs/shared-state/docs/widget-channels.md) routes messages from the sender's current channel to subscribers in apps that resolve to the same channel key.
- A widget instance does not receive its own messages by default, while another instance of the same widget type still receives them.
- Private key resolution always includes the app ID, so different apps default to isolated private channels.

## Switching app channels

- [app-channel.store.ts](../src/app/features/workbench/state/app-channel/app-channel.store.ts) is a route-scoped store provided in [app.routes.ts](../src/app/app.routes.ts).
- It loads per-user selections through [app-channel.persistence.ts](../src/app/features/workbench/state/app-channel/app-channel.persistence.ts) from `GET /api/me/app-channels`, saves through `PUT /api/me/app-channels`, and syncs effective selections into `WidgetChannelService`.
- Only the `workspace-admin` role receives the `switchAppChannel` capability in the session response.
- [access.service.ts](../src/app/core/state/access.service.ts) exposes `canSwitchAppChannel`, and the backend rejects writes without the capability with `403`.
- [channel-selector.ts](../src/app/features/workbench/components/channel-selector/channel-selector.ts) renders the selector in the workspace sidebar for the active app.
- Expanded sidebars show a `Private (this app)` option plus the five colour channels, with the control disabled for roles without the capability.
- Collapsed sidebars show a colour or private icon button, or a menu with the same options for admins.
- Selecting a channel updates the app notice and immediately reroutes mounted widgets through the shared channel service.
- Runtime channel assignments reset on logout and route teardown.

## Keep-alive mounting for live delivery

- [shell.html](../src/app/shell/shell.html) renders every open workspace tab's `WorkspacePage` at once and hides inactive tabs with `hidden` and `inert`.
- The shell hides the workspace panel container while the Apps or My Apps page is active without destroying the mounted workbench pages.
- [workspace-page.html](../src/app/features/workbench/workspace-page.html) renders a `WorkspaceGrid` for every workspace and hides inactive grids with `hidden` and `inert`.
- [workspace-page.ts](../src/app/features/workbench/workspace-page.ts) receives a `visible` input from the shell, and a workspace grid is active only when its tab is visible and its workspace is selected.
- [workspace-grid.ts](../src/app/features/workbench/components/workspace-grid/workspace-grid.ts) recalculates Gridster when a hidden grid becomes active so layout, drag, and resize still work.
- Hidden workbench pages cannot overwrite the active workbench notice.
- Closing an app tab destroys its page, unsubscribes its widgets, and resets their local state.
- Widget local state survives tab and workspace switches because those widgets remain mounted.

## Messaging widgets

The workspace ships three messaging widgets that replace the previous widget set:

- [send-message](../../widgets/send-message/docs/send-message.md) selects `message.info`, `message.warning`, or `message.alert`, enters text, and publishes the typed message.
- [receive-message](../../widgets/receive-message/docs/receive-message.md) subscribes only to the selected message types and lists received messages with sender identity.
- [message-logger](../../widgets/message-logger/docs/message-logger.md) subscribes to every message type and logs all messages received on the app channel.

The built-in `Interopability Test` app places Send Message, Receive Message, and Message Logger together in one workspace so they can share an app channel.

## Related decisions and code

- [ADR 0024](../../../docs/adr/0024-widget-pubsub-channels-with-typed-messages.md) records the typed pub/sub channel and persistence decisions.
- [ADR 0025](../../../docs/adr/0025-keep-open-workbenches-mounted.md) records the keep-alive mounting decision.
- [widget-channels.md](../../../libs/shared-state/docs/widget-channels.md) documents the shared channel contracts and service.
- [state-management.md](./state-management.md) documents state ownership and backend persistence.
- [workspace-widgets.md](./workspace-widgets.md) documents the workspace grid and sidebar.
- [shell.ts](../src/app/shell/shell.ts), [shell.html](../src/app/shell/shell.html), [workspace-page.ts](../src/app/features/workbench/workspace-page.ts), and [workspace-sidebar.ts](../src/app/features/workbench/components/workspace-sidebar/workspace-sidebar.ts).
