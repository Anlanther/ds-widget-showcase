# Receive Message Widget

`receive-message` subscribes to selected message types on the current app channel and lists received messages.
It is an independent Module Federation remote under `apps/widgets/receive-message` that exposes `./Widget` and `./Metadata`.

## Behavior

- Declares the single `host` input typed as `WidgetHostInputs`, including `appId`, `widgetId`, `workspaceId`, `onAction`, and widget frame chrome fields.
- Creates an interop client with `injectInterop(widgetHostIdentity(this.host))`.
- Shows the current app channel using `appChannelSelectionLabel()`.
- Lets the user choose which message types to subscribe to with a multiple chip list; by default all message types are selected.
- Uses `subscribeMany()` to replace subscriptions when the selected types change so unselected types are not subscribed.
- Displays received messages newest first with type badge, text, timestamp, and sender app, workspace, and widget identity.
- Keeps up to 40 received messages locally and provides a clear action.

## Related code

- [receive-message.ts](../src/app/receive-message.ts) - subscription management, received message history, and display helpers.
- [receive-message.html](../src/app/receive-message.html) - widget frame, type chips, toolbar, empty state, and message list.
- [receive-message.constants.ts](../src/app/constants/receive-message.constants.ts) - default subscriptions, catalog-derived options, and history limit.
- [message-catalog.md](../../../../libs/interop/docs/message-catalog.md) - every message type, payload shape, and catalog metadata.
- [channels-and-messaging.md](../../../../libs/interop/docs/channels-and-messaging.md) - shared channel contract, client, and service.
