# Interop Message Catalog

This page is the reference for every message type that widgets can publish or subscribe to on the app channel.
The source of truth is [`message-type.ts`](../src/lib/messages/message-type.ts), [`message-payloads.ts`](../src/lib/messages/message-payloads.ts), and [`message-catalog.ts`](../src/lib/messages/message-catalog.ts).
Every message type has an enum member, a dedicated payload interface, and an exhaustive catalog definition with display metadata.
The `INTEROP_MESSAGE_CATALOG` record is typed by `InteropMessageType`, so adding an enum member without catalog metadata fails compilation.

## Message types

| Enum member                  | Wire value        | Payload interface      | Payload shape          | Severity  | Description                                 |
| ---------------------------- | ----------------- | ---------------------- | ---------------------- | --------- | ------------------------------------------- |
| `InteropMessageType.Info`    | `message.info`    | `InfoMessagePayload`    | `{ readonly text: string }` | `info`    | General information for subscribers.        |
| `InteropMessageType.Warning` | `message.warning` | `WarningMessagePayload` | `{ readonly text: string }` | `warning` | Something subscribers should review.        |
| `InteropMessageType.Alert`   | `message.alert`   | `AlertMessagePayload`   | `{ readonly text: string }` | `danger`  | Urgent message for subscribers.             |

`INTEROP_MESSAGE_TYPES` lists the enum members in display order and is used by widgets that offer or subscribe to multiple types.
`isInteropMessageType()` validates unknown values before they are stored in widget state or passed to the interop client.

## `message.info`

`InteropMessageType.Info` carries an `InfoMessagePayload` with a `text` string.
Its catalog definition uses the label `Info`, the icon `info`, severity `info`, and the description `General information for subscribers.`
Use it for general notifications and broadcast summaries.

```ts
import {
    InteropMessageType,
    createInteropMessage,
} from "@interop/interop";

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

## Catalog metadata

Each `INTEROP_MESSAGE_CATALOG` entry exposes:

- `type`: the matching `InteropMessageType` member.
- `label`: the short display name used by messaging widgets.
- `description`: the explanation used by message type options.
- `icon`: the design system icon name used by messaging widgets.
- `severity`: one of `info`, `warning`, or `danger`, used for badge tone without importing design system types into `interop`.

Widgets read catalog labels, descriptions, icons, and severities instead of maintaining local per-type maps.

## Adding a message type

1. Add the enum member and wire value to `InteropMessageType` in [`message-type.ts`](../src/lib/messages/message-type.ts), and add it to `INTEROP_MESSAGE_TYPES`.
2. Add a dedicated payload interface and a matching `InteropMessagePayloadMap` entry in [`message-payloads.ts`](../src/lib/messages/message-payloads.ts).
3. Add the catalog definition in [`message-catalog.ts`](../src/lib/messages/message-catalog.ts).
4. Document the type on this page with its enum member, wire value, payload interface, payload shape, and usage.
5. Update publishers and subscribers that should use the new type, then run `npx nx run interop:check-docs`.
6. Keep existing wire values stable unless a deliberate migration is documented.

See [channels and messaging](./channels-and-messaging.md) for routing, subscriptions, and widget client usage.
