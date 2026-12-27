# Send Message Widget

`send-message` broadcasts typed messages on the current app channel.
It is an independent Module Federation remote under `apps/widgets/core/messaging/send-message` that exposes `./Widget` and `./Metadata`.

## Behavior

- Declares the single content `host` input typed as `WidgetHostInputs`, including `appId`, `widgetId`, `workspaceId`, and `onAction`; content renders inside `app-widget-content` with the note and Send action in the content footer slot.
- Creates an interop client with `injectInterop(widgetHostIdentity(this.host))`.
- Shows the current app channel using `appChannelSelectionLabel()`.
- Lets the user choose `InteropMessageType.Info`, `InteropMessageType.Warning`, or `InteropMessageType.Alert` from the message catalog, enter message text, and send.
- Publishes `createInteropMessage(type, { text })` on the app channel and clears the draft.
- Emits a `notify` host action after sending and records the last sent label and sent count locally.
- Disables sending while the trimmed message text is empty.

## Related code

- [send-message.ts](../src/app/send-message.ts) - component state, publishing, and notification.
- [send-message.html](../src/app/send-message.html) - widget frame, type select, input, and footer actions.
- [send-message.constants.ts](../src/app/constants/send-message.constants.ts) - default state and type options derived from `INTEROP_MESSAGE_CATALOG`.
- [message-catalog.md](../../../../../../libs/interop/docs/message-catalog.md) - every message type, payload shape, and catalog metadata.
- [channels-and-messaging.md](../../../../../../libs/interop/docs/channels-and-messaging.md) - shared channel contract, client, and service.
