# Message Logger Widget

`message-logger` subscribes to every message type in the catalog and logs messages seen on the current app channel.
It is an independent Module Federation remote under `apps/widgets/message-logger` that exposes `./Widget` and `./Metadata`.

## Behavior

- Declares the shared widget contract inputs including `appId`, `widgetId`, `workspaceId`, and widget frame chrome inputs.
- Creates a channel client with `injectWidgetChannel()` and calls `subscribeAll()` to receive every catalog message type.
- Shows the current app channel using `appChannelSelectionLabel()`.
- Displays logged entries newest first with type badge, text, timestamp, and sender app, workspace, and widget identity.
- Keeps up to 100 logged messages locally and provides a clear action.
- Does not publish messages, so it has no self-echo to filter.

## Related code

- [message-logger.ts](../src/app/components/message-logger.ts) - subscription setup, logging history, and display helpers.
- [message-logger.html](../src/app/components/message-logger.html) - widget frame, toolbar, empty state, and log list.
- [message-logger.constants.ts](../src/app/constants/message-logger.constants.ts) - labels, badge variants, and history limit.
- [widget-channels.md](../../../../libs/shared-state/docs/widget-channels.md) - shared channel contract and service.
