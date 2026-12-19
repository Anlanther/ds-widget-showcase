# Send Message Widget

`send-message` broadcasts typed messages on the current app channel.
It is an independent Module Federation remote under `apps/widgets/send-message` that exposes `./Widget` and `./Metadata`.

## Behavior

- Declares the shared widget contract inputs including `appId`, `widgetId`, `workspaceId`, and widget frame chrome inputs.
- Creates a channel client with `injectWidgetChannel()`.
- Shows the current app channel using `appChannelSelectionLabel()`.
- Lets the user choose `message.info`, `message.warning`, or `message.alert`, enter message text, and send.
- Publishes `{ type, payload: { text } }` on the app channel and clears the draft.
- Emits a `notify` host action after sending and records the last sent label and sent count locally.
- Disables sending while the trimmed message text is empty.

## Related code

- [send-message.ts](../src/app/components/send-message.ts) - component state, publishing, and notification.
- [send-message.html](../src/app/components/send-message.html) - widget frame, type select, input, and footer actions.
- [send-message.constants.ts](../src/app/constants/send-message.constants.ts) - default state, type options, and labels.
- [widget-channels.md](../../../../libs/shared-state/docs/widget-channels.md) - shared channel contract and service.
