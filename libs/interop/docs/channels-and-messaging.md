# Channels and Messaging

`@interop/interop` provides a typed pub/sub channel layer so widget remotes can communicate without importing host code or each other.
The runtime and contracts live in [`channel.model.ts`](../src/lib/channels/channel.model.ts), [`channel-wire.ts`](../src/lib/channels/channel-wire.ts), [`interop.service.ts`](../src/lib/runtime/interop.service.ts), and [`interop-client.ts`](../src/lib/runtime/interop-client.ts).
The full list of message types and payload shapes lives in the [message catalog](./message-catalog.md).

## Channel model

- Each app (workbench tab) has a stable app ID from `appIdForTabId(tab.id)` in [app-identity.ts](../../../apps/showcase/src/app/core/state/app-identity.ts): seeded catalog apps use their slug, and admin-created catalog apps use a generated UUID.
- `AppChannelSelection` is `{ kind: "private" }` or `{ kind: "shared", color }`, where `color` is one of `red`, `amber`, `green`, `blue`, or `violet`.
- Private is the default selection and resolves to `private:<appId>:<workspaceId>`, so neither two apps nor two workspaces in the same app share a private channel key.
- Shared colour selections resolve to `shared:<color>` and match across every app and workspace that selected that colour.
- An app has one active channel selection at a time: private selections isolate each workspace inside the app, and selecting a shared colour applies to every workspace in the app.
- `resolveAppChannelKey(appId, selection, workspaceId)` includes the workspace segment for private selections and omits it for shared colours; runtime routing always supplies sender and subscriber workspace IDs.
- The source of workspace-scoped private routing is [ADR 0003](../../../docs/adr/0003-widget-remotes-contract-and-interop.md).
- `parseAppChannelMap()` and `serializeAppChannelMap()` convert persisted `Record<string, AppChannelSelection>` payloads to and from `ReadonlyMap` values.

## Messages

- `InteropMessageType` is a string enum with `InteropMessageType.Info` (`message.info`), `InteropMessageType.Warning` (`message.warning`), `InteropMessageType.Alert` (`message.alert`), and `InteropMessageType.CoreDemo` (`core.demo.v1`).
- Every message type has its own payload interface in `InteropMessagePayloadMap`; structured payloads such as `CoreDemoPayload` also export runtime validation.
- `InteropMessage` is the typed outbound contract, and `InteropMessageEnvelope` adds `sender` (`{ appId, workspaceId, widgetId }`) and `sentAt`.
- `createInteropMessage(type, payload)` builds a correlated message without a type switch, and `interopMessageText()` returns a display summary for every catalog type.
- `INTEROP_TEXT_MESSAGE_TYPES` and `isTextInteropMessageType()` restrict generic text-message widgets to text payload types.
- `INTEROP_MESSAGE_CATALOG` supplies display metadata for every message type, and the [message catalog](./message-catalog.md) documents them.
- Widget metadata declares versioned `publishes` and `subscribes` capabilities so publish-time validation can check message links against the candidate environment catalogue.
- Never publish holdings, ratings, exposures, or entitlements on the bus; publish identifiers and let each subscriber resolve data through its own domain service and access checks.
- Keep cross-widget message contracts in `InteropMessageType` and `InteropMessagePayloadMap`; widget-internal interactions stay in local signals and do not use the bus.

## Runtime service

`InteropService` is a root `@Service()` singleton shared across the host and every remote through `createSharedConfig()` in [`tools/module-federation/shared.ts`](../../../tools/module-federation/shared.ts).

- The host sets app channel selections with `setAppChannel()`, `replaceAppChannels()`, or `resetAppChannels()`.
- `publish(sender, message)` resolves the sender app selection with the sender workspace ID through `channelKeyFor(appId, workspaceId)` at publish time and delivers only to subscribers whose app selection and workspace resolve to the same key and whose message type matches.
- Subscriptions are stored against the widget identity resolver, so switching an app channel reroutes existing subscriptions without resubscribing.
- A widget instance does not receive its own published messages by default; other instances of the same widget type in the same or other workspaces still receive them.
- Subscriber handler errors are caught and logged so one widget cannot stop delivery to other widgets.
- Subscriptions return an `unsubscribe` handle and the widget client also cleans them up through `DestroyRef`.

## Widget usage

Widget components declare `appId`, `widgetId`, and `workspaceId` inputs and create a client with `injectInterop()`.

```ts
import {
    InteropMessageType,
    appChannelSelectionLabel,
    createInteropMessage,
    injectInterop,
} from "@interop/interop";

private readonly interop = injectInterop({
    appId: this.appId,
    workspaceId: this.workspaceId,
    widgetId: this.widgetId,
});

constructor() {
    this.interop.subscribe(InteropMessageType.Info, (message) => {
        // message.payload is typed as InfoMessagePayload
    });
}

protected send(): void {
    this.interop.publish(
        createInteropMessage(InteropMessageType.Info, { text: "Hello channel" }),
    );
}
```

The client exposes:

- `selection`: reactive `Signal<AppChannelSelection>` for widgets that display the app's current channel.
- `publish(message)`: publishes a typed message on the current app channel.
- `subscribe(type, handler, options?)`: subscribes to one message type.
- `subscribeMany(types, handler, options?)`: subscribes to a selected list of types with one cleanup handle, used by `receive-message`.
- `subscribeAll(handler, options?)`: subscribes to every type in `INTEROP_MESSAGE_TYPES`, used by `message-logger`.

The client is service-based and does not use decorators.
Static and dynamic subscription needs are covered by the typed client methods, and a decorator layer was explicitly rejected in [ADR 0003](../../../docs/adr/0003-widget-remotes-contract-and-interop.md).

## Host flow

- [`app-channel.store.ts`](../../../apps/showcase/src/app/features/workbench/state/app-channel/app-channel.store.ts) is a route-scoped store that loads per-user selections from `GET /api/me/app-channels`, saves through `PUT /api/me/app-channels`, and syncs effective selections into `InteropService`.
- [`app-channel.persistence.ts`](../../../apps/showcase/src/app/features/workbench/state/app-channel/app-channel.persistence.ts) uses the shared `parseAppChannelMap()` and `serializeAppChannelMap()` helpers and remains showcase-owned.
- Switching requires the `switchAppChannel` capability, which only `workspace-admin` receives; the backend also rejects writes without it with `403`.
- [`channel-selector.ts`](../../../apps/showcase/src/app/features/workbench/components/channel-selector/channel-selector.ts) renders the `Private (this workspace)` and colour options in the workspace sidebar, disabled for roles without the capability.
- Logout and route teardown reset runtime selections; widget subscriptions clean up when their components are destroyed.
- [ADR 0003](../../../docs/adr/0003-widget-remotes-contract-and-interop.md) records the channel and persistence decisions, and [ADR 0006](../../../docs/adr/0006-showcase-shell-workbench-and-mobile.md) records the keep-alive mounting that makes cross-app delivery live.

## Messaging widgets

- `send-message` selects a message type, enters text, and publishes the typed message on the current app channel.
- `receive-message` subscribes to the selected message types with `subscribeMany()`, shows received messages with sender identity and timestamp, and persists its subscriptions and message history through the generic widget state store.
- `message-logger` subscribes to every message type with `subscribeAll()` and logs all messages received on the current channel.

## Storybook fixtures

- [`libs/interop/storybook/interop-fixture.ts`](../storybook/interop-fixture.ts) provides the Storybook-only `createInteropFixtureService` and `interopFixtureProvider` helpers through the `@interop/storybook` path alias.
- `interopFixtureProvider({ messages, deliver, pending, onSubscribe, onPublish })` builds an `InteropService` stub that optionally delivers fixture messages per type on subscribe, can hold publishes pending, and reports subscribe and publish calls to `fn()` spies from the widget's `storybook/mocks/spies.mocks.ts`.
- Messaging widgets use it for fixture, pending, and failing interop providers so each widget only owns its fixture messages and spy names.

The helpers stay outside `libs/interop/src` and are not part of the published `@interop/interop` entry so Storybook-only code never enters the library build or production bundles.

See [message catalog](./message-catalog.md) for every message type and its payload shape, and [host commands](./host-commands.md) for widget-to-host capabilities.
