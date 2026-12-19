# Receive Message Widget

`receive-message` subscribes to selected message types on the current app channel and lists received messages.
It is an independent Module Federation remote under `apps/widgets/receive-message` that exposes `./Widget` and `./Metadata`.

## Behavior

- Declares the shared widget contract inputs including `appId`, `widgetId`, `workspaceId`, and widget frame chrome inputs.
- Creates a channel client with `injectWidgetChannel()`.
- Shows the current app channel using `appChannelSelectionLabel()`.
- Lets the user choose which message types to subscribe to with a multiple chip list; by default all message types are selected.
- Rebuilds subscriptions when the selected types change so unselected types are not subscribed.
- Displays received messages newest first with type badge, text, timestamp, and sender app, workspace, and widget identity.
- Keeps up to 40 received messages locally and provides a clear action.

## Related code

- [receive-message.ts](../src/app/components/receive-message.ts) - subscription management, received message history, and display helpers.
- [receive-message.html](../src/app/components/receive-message.html) - widget frame, type chips, toolbar, empty state, and message list.
- [receive-message.constants.ts](../src/app/constants/receive-message.constants.ts) - default subscriptions, options, labels, badge variants, and history limit.
- [widget-channels.md](../../../../libs/shared-state/docs/widget-channels.md) - shared channel contract and service.
