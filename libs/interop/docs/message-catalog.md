# Interop Message Catalog

This page is the reference for every message type that widgets can publish or subscribe to on the app channel.
The source of truth is [`message-type.ts`](../src/lib/messages/message-type.ts), [`message-payloads.ts`](../src/lib/messages/message-payloads.ts), and [`message-catalog.ts`](../src/lib/messages/message-catalog.ts).
Every message type has an enum member, a dedicated payload interface, and an exhaustive catalog definition with display metadata.
The `INTEROP_MESSAGE_CATALOG` record is typed by `InteropMessageType`, so adding an enum member without catalog metadata fails compilation.

## Message types

| Enum member                         | Wire value                | Payload interface       | Payload shape                                                                                       | Severity  | Description                                                          |
| ----------------------------------- | ------------------------- | ----------------------- | --------------------------------------------------------------------------------------------------- | --------- | -------------------------------------------------------------------- |
| `InteropMessageType.Info`           | `message.info`            | `InfoMessagePayload`    | `{ readonly text: string }`                                                                         | `info`    | General information for subscribers.                                 |
| `InteropMessageType.Warning`        | `message.warning`         | `WarningMessagePayload` | `{ readonly text: string }`                                                                         | `warning` | Something subscribers should review.                                 |
| `InteropMessageType.Alert`          | `message.alert`           | `AlertMessagePayload`   | `{ readonly text: string }`                                                                         | `danger`  | Urgent message for subscribers.                                      |
| `InteropMessageType.CoreDemo`       | `core.demo.v1`            | `CoreDemoPayload`       | `{ readonly source: "grid-demo" \| "chart-demo"; readonly topic: string; readonly detail: string }` | `info`    | Structured core demo message for reference and messaging inspection. |
| `InteropMessageType.ConfigEndpoint` | `core.config-endpoint.v1` | `ConfigEndpointPayload` | `{ readonly url: string }`                                                                          | `info`    | Requests a config-driven widget to load an endpoint URL.             |

`INTEROP_MESSAGE_TYPES` lists the enum members in display order and is used by widgets that offer or subscribe to multiple types.
`INTEROP_TEXT_MESSAGE_TYPES` lists only the text-payload message types for widgets such as Send Message, and `isTextInteropMessageType()` validates those selections.
`isInteropMessageType()` validates unknown values before they are stored in widget state or passed to the interop client.
`interopMessageText()` returns a display summary for every catalog message type.
Widget metadata declares `publishes` and `subscribes` arrays using these versioned wire values so publish-time validation can check publisher and subscriber compatibility against the candidate environment catalogue before publication.

## `message.info`

`InteropMessageType.Info` carries an `InfoMessagePayload` with a `text` string.
Its catalog definition uses the label `Info`, the icon `info`, severity `info`, and the description `General information for subscribers.`
Use it for general notifications and broadcast summaries.

```ts
import { InteropMessageType, createInteropMessage } from "@interop/interop";

channel.publish(
    createInteropMessage(InteropMessageType.Info, { text: "Filters shared" }),
);
```

## `message.warning`

`InteropMessageType.Warning` carries a `WarningMessagePayload` with a `text` string.
Its catalog definition uses the label `Warning`, the icon `alert-triangle`, severity `warning`, and the description `Something subscribers should review.`
Use it when subscribers should review or verify something.

```ts
channel.publish(
    createInteropMessage(InteropMessageType.Warning, {
        text: "Quote is stale",
    }),
);
```

## `message.alert`

`InteropMessageType.Alert` carries an `AlertMessagePayload` with a `text` string.
Its catalog definition uses the label `Alert`, the icon `bell`, severity `danger`, and the description `Urgent message for subscribers.`
Use it for urgent messages that need immediate attention.

```ts
channel.publish(
    createInteropMessage(InteropMessageType.Alert, {
        text: "Trading halted",
    }),
);
```

## `core.demo.v1`

`InteropMessageType.CoreDemo` carries a `CoreDemoPayload` with a `source` of `grid-demo` or `chart-demo`, a non-empty `topic` string and a non-empty `detail` string.
Its catalog definition uses the label `Core demo`, the icon `sparkles`, severity `info`, and the description `Structured core demo message for reference and messaging inspection.`
Validate untrusted payloads with `isCoreDemoPayload()` before using their fields.
The grid demo and chart demo widgets publish demo events with this contract as the reference pattern for future structured widget messages.

```ts
import {
    InteropMessageType,
    createInteropMessage,
    isCoreDemoPayload,
} from "@interop/interop";

const payload = {
    source: "grid-demo",
    topic: "cell-action",
    detail: "Grid action on ORD-2026-1001",
} as const;
if (isCoreDemoPayload(payload)) {
    channel.publish(createInteropMessage(InteropMessageType.CoreDemo, payload));
}
```

## `core.config-endpoint.v1`

`InteropMessageType.ConfigEndpoint` carries a `ConfigEndpointPayload` with a non-empty `url` string.
Its catalog definition uses the label `Config endpoint`, the icon `link`, severity `info`, and the description `Requests a config-driven widget to load an endpoint URL.`
Validate untrusted payloads with `isConfigEndpointPayload()` before using the URL.
The core filter widget publishes grid and chart endpoint URLs with this contract, and the config grid and config chart widgets subscribe to it and load the matching endpoint through `@core-demo-service/core-demo-service`.

```ts
import {
    InteropMessageType,
    createInteropMessage,
    isConfigEndpointPayload,
} from "@interop/interop";

const payload = { url: "/api/core-demo/config-grid" } as const;
if (isConfigEndpointPayload(payload)) {
    channel.publish(
        createInteropMessage(InteropMessageType.ConfigEndpoint, payload),
    );
}
```

## Catalog metadata

Each `INTEROP_MESSAGE_CATALOG` entry exposes:

- `type`: the matching `InteropMessageType` member.
- `label`: the short display name used by messaging widgets.
- `description`: the explanation used by message type options.
- `icon`: the design system icon name used by messaging widgets.
- `severity`: one of `info`, `warning`, or `danger`, used for badge tone without importing design system types into `interop`.

Widgets read catalog labels, descriptions, icons, and severities instead of maintaining local per-type maps.

## Adding a message type

1. Add the enum member and wire value to `InteropMessageType` in [`message-type.ts`](../src/lib/messages/message-type.ts), and add it to `INTEROP_MESSAGE_TYPES`; add it to `INTEROP_TEXT_MESSAGE_TYPES` only when its payload carries `text`.
2. Add a dedicated payload interface, payload validator when the payload is structured, and a matching `InteropMessagePayloadMap` entry in [`message-payloads.ts`](../src/lib/messages/message-payloads.ts).
3. Add the catalog definition in [`message-catalog.ts`](../src/lib/messages/message-catalog.ts), extend `interopMessageText()` for the new payload, and update the `publishes` or `subscribes` metadata of widgets that use it.
4. Document the type on this page with its enum member, wire value, payload interface, payload shape, and usage.
5. Update publishers and subscribers that should use the new type, then run `npx nx run interop:check-docs`.
6. Keep existing wire values stable unless a deliberate migration is documented.

See [channels and messaging](./channels-and-messaging.md) for workspace-scoped routing, subscriptions, and widget client usage.
