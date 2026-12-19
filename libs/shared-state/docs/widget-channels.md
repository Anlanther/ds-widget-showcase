# Widget Channels

`@shared-state/shared-state` provides a typed pub/sub channel layer so widget remotes can communicate without importing host code or each other.
The runtime and contracts live in [widget-channel.model.ts](../src/lib/widget-channel.model.ts), [widget-channel.service.ts](../src/lib/widget-channel.service.ts), and [widget-channel-client.ts](../src/lib/widget-channel-client.ts).

## Channel model

- Each app (workbench tab) has a stable app ID from `appIdForTabId(tab.id)`: `seed:<tabId>` for seeded tabs, `builtin:<slug>` for built-in apps, and `created:<uuid>` for created apps.
- `AppChannelSelection` is `{ kind: "private" }` or `{ kind: "shared", color }`, where `color` is one of `red`, `amber`, `green`, `blue`, or `violet`.
- Private is the default selection and always resolves to `private:<appId>`, so two apps on private channels never share a channel key.
- Shared colour selections resolve to `shared:<color>` and match across every app that selected that colour.
- An app has exactly one active channel at a time; switching to a colour leaves the app's private channel, and switching back to private isolates it again.
- The app channel covers every workspace in the app, so widgets in different workspaces resolve to the same channel key.

## Messages

- `WidgetMessageType` initially contains `message.info`, `message.warning`, and `message.alert`.
- `WidgetMessagePayloadMap` maps every message type to its payload shape; all three initial types carry `{ text: string }`.
- `WidgetMessage` is the typed outbound contract, and `WidgetMessageEnvelope` adds `sender` (`{ appId, workspaceId, widgetId }`) and `sentAt`.
- Keep cross-widget message contracts in `WidgetMessagePayloadMap` and `WIDGET_MESSAGE_TYPES`; widget-internal interactions stay in local signals and do not use the bus.

## Runtime service

`WidgetChannelService` is a root singleton shared across the host and every remote through `createSharedConfig()` in [tools/module-federation/shared.ts](../../../tools/module-federation/shared.ts).

- The host sets app channel selections with `setAppChannel()`, `replaceAppChannels()`, or `resetAppChannels()`.
- `publish(sender, message)` resolves the sender app's current channel key at publish time and delivers only to subscribers whose app currently resolves to the same key and whose message type matches.
- Subscriptions are stored against the widget identity resolver, so switching an app channel reroutes existing subscriptions without resubscribing.
- A widget instance does not receive its own published messages by default; other instances of the same widget type in the same or other workspaces still receive them.
- Subscriber handler errors are caught and logged so one widget cannot stop delivery to other widgets.
- Subscriptions return an `unsubscribe` handle and the widget helper also cleans them up through `DestroyRef`.

## Widget usage

Widget components declare `appId`, `widgetId`, and `workspaceId` inputs and create a client with `injectWidgetChannel()`.

```ts
private readonly channel = injectWidgetChannel({
    appId: this.appId,
    workspaceId: this.workspaceId,
    widgetId: this.widgetId,
});

constructor() {
    this.channel.subscribe("message.info", (message) => {
        // message.payload is typed for message.info
    });
}

protected send(): void {
    this.channel.publish({
        type: "message.info",
        payload: { text: "Hello channel" },
    });
}
```

`subscribeAll(handler)` subscribes to every message type in `WIDGET_MESSAGE_TYPES`, which is used by the message logger widget.
The client also exposes a reactive `selection` signal for widgets that display the app's current channel.

## Host flow

- [app-channel.store.ts](../../../apps/showcase/src/app/features/workbench/state/app-channel/app-channel.store.ts) is a route-scoped store that loads per-user selections from `GET /api/me/app-channels`, saves through `PUT /api/me/app-channels`, and syncs effective selections into `WidgetChannelService`.
- Switching requires the `switchAppChannel` capability, which only `workspace-admin` receives; the backend also rejects writes without it with `403`.
- [channel-selector](../../../apps/showcase/src/app/features/workbench/components/channel-selector/channel-selector.ts) renders the private and colour options in the workspace sidebar, disabled for roles without the capability.
- Logout and route teardown reset runtime selections; widget subscriptions clean up when their components are destroyed.
- [ADR 0024](../../../docs/adr/0024-widget-pubsub-channels-with-typed-messages.md) records the channel and persistence decisions, and [ADR 0025](../../../docs/adr/0025-keep-open-workbenches-mounted.md) records the keep-alive mounting that makes cross-app delivery live.

## Messaging widgets

- `send-message` selects a message type, enters text, and publishes the typed message on the current app channel.
- `receive-message` subscribes to the selected message types and shows received messages with sender identity and timestamp.
- `message-logger` subscribes to every message type and logs all messages received on the current channel.
