# Message Logger Widget

`message-logger` subscribes to every message type in the catalog and logs messages seen on the current app channel.
It is an independent Module Federation remote under `apps/widgets/core/messaging/message-logger` that exposes `./Widget` and `./Metadata`.

## Behavior

- Declares the single content `host` input typed as `WidgetHostInputs`, including `appId`, `widgetId`, `workspaceId`, and `onAction`; the host owns the widget frame.
- Creates an interop client with `injectInterop(widgetHostIdentity(this.host))` and calls `subscribeAll()` to receive every catalog message type.
- Shows the current app channel using `appChannelSelectionLabel()`.
- Displays logged entries newest first with type badge, text, timestamp, and sender app, workspace, and widget identity.
- Keeps up to 100 logged messages locally and provides a clear action.
- Does not publish messages, so it has no self-echo to filter.

## Related code

- [message-logger.ts](../src/app/message-logger.ts) - subscription setup, logging history, and display helpers.
- [message-logger.html](../src/app/message-logger.html) - widget frame, toolbar, empty state, and log list.
- [message-logger.constants.ts](../src/app/constants/message-logger.constants.ts) - history limit.
- [message-catalog.md](../../../../../../libs/interop/docs/message-catalog.md) - every message type, payload shape, and catalog metadata.
- [channels-and-messaging.md](../../../../../../libs/interop/docs/channels-and-messaging.md) - shared channel contract, client, and service.
