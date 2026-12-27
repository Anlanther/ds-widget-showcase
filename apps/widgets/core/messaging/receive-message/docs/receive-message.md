# Receive Message Widget

`receive-message` subscribes to selected message types on the current app channel and lists received messages.
It is an independent Module Federation remote under `apps/widgets/core/messaging/receive-message` that exposes `./Widget` and `./Metadata`.

## Behavior

- Declares the single content `host` input typed as `WidgetHostInputs`, including `appId`, `widgetId`, `workspaceId`, and `onAction`; the host owns the widget frame.
- Creates an interop client with `injectInterop(widgetHostIdentity(this.host))`.
- Shows the current app channel using `appChannelSelectionLabel()`.
- Lets the user choose which message types to subscribe to with a multiple chip list; by default all message types are selected.
- Uses `subscribeMany()` to replace subscriptions when the selected types change so unselected types are not subscribed.
- Displays received messages newest first with type badge, text, timestamp, and sender app, workspace, and widget identity.
- Persists selected subscriptions and up to 40 received messages through the generic widget state service.
- Provides a clear action that saves an empty message list.

## Persisted state

- `ReceiveMessageState` in [receive-message.model.ts](../src/app/models/receive-message.model.ts) carries `subscribedTypes` and `messages`.
- `RECEIVE_MESSAGE_STATE_SCHEMA_VERSION` is `1`, and `RECEIVE_MESSAGE_STATE_KEY` is `state`, used with `widgetStateKey({ appId, workspaceId, widgetId, key })` so each widget placement keeps isolated history.
- `parseReceiveMessageState()` in [receive-message-state.ts](../src/app/state/receive-message-state.ts) validates saved subscriptions and message entries, drops invalid entries, and caps messages at `RECEIVE_MESSAGE_HISTORY_LIMIT` (40).
- [receive-message.store.ts](../src/app/state/receive-message.store.ts) is a component-provided store using `PersistedWidgetState<ReceiveMessageState>`; received messages are prepended with monotonic IDs and changing chips or clearing messages saves through the shared `WidgetStateService`.
- Saved state hydrates before the widget mounts; a saved empty list remains authoritative over the default state.
- The widget records messages it received while mounted and subscribed; messages published while the widget was unmounted are not captured retroactively.

## Related code

- [receive-message.ts](../src/app/receive-message.ts) - subscription management, channel display, and store integration.
- [receive-message.store.ts](../src/app/state/receive-message.store.ts) and [receive-message-state.ts](../src/app/state/receive-message-state.ts) - persisted state store and parser.
- [receive-message.html](../src/app/receive-message.html) - widget frame, type chips, toolbar, empty state, and message list.
- [receive-message.constants.ts](../src/app/constants/receive-message.constants.ts) - default subscriptions, catalog-derived options, and history limit.
- [message-catalog.md](../../../../../../libs/interop/docs/message-catalog.md) - every message type, payload shape, and catalog metadata.
- [channels-and-messaging.md](../../../../../../libs/interop/docs/channels-and-messaging.md) - shared channel contract, client, and service.
