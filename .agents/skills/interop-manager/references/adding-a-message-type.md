# Adding a Message Type

Use this checklist when adding or changing a message type in `@interop/interop`.
Keep the change small and update the catalog and documentation in the same pass.

## 1. Add the enum member

Open `libs/interop/src/lib/messages/message-type.ts`.

1. Add one member to `InteropMessageType` with a stable versioned wire value, for example `Notice = "message.notice.v1"`.
2. Add the member to `INTEROP_MESSAGE_TYPES` in the intended display order; add it to `INTEROP_TEXT_MESSAGE_TYPES` only when its payload carries `text`.
3. Reuse existing wire values only when changing no semantics; do not rename or remove a wire value without a documented migration.

## 2. Add the payload interface and map entry

Open `libs/interop/src/lib/messages/message-payloads.ts`.

1. Add a dedicated payload interface named for the message, for example `NoticeMessagePayload`.
2. Define the fields the message carries; do not reuse another type's payload interface even when fields currently match.
3. Add a runtime type guard when the payload is structured, for example `isResearchInstrumentSelectedPayload(value)`.
4. Add the enum key to `InteropMessagePayloadMap` with the new payload interface.

Existing text types use `{ readonly text: string }`; structured payloads such as `ResearchInstrumentSelectedPayload` carry only identifiers, never holdings, ratings, exposures or entitlements.
Keep new payloads narrowly scoped to what subscribers need and validate them before use in subscribers.

## 3. Add catalog metadata

Open `libs/interop/src/lib/messages/message-catalog.ts`.

1. Add the new enum member to `INTEROP_MESSAGE_CATALOG` with `type`, `label`, `description`, `icon`, and `severity`.
2. Choose `severity` from `info`, `warning`, or `danger`; do not import design system types into interop.
3. The catalog is typed by `InteropMessageType`, so the build fails until every enum member has an entry.

## 4. Document the type

Open `libs/interop/docs/message-catalog.md`.

1. Add a row to the message table with enum member, wire value, payload interface, payload shape, severity, and description.
2. Add a section for the type with its purpose, payload, privacy rules, and publish or subscribe example.
3. Add the new type to any relevant summary in `libs/interop/docs/channels-and-messaging.md` and extend `interopMessageText()` for its payload.
4. Declare the wire value in the `publishes` or `subscribes` metadata of widgets that use it.

## 5. Update publishers and subscribers

- Publish with `createInteropMessage(InteropMessageType.Notice, payload)` and `InteropClient.publish()`.
- Subscribe with `InteropClient.subscribe(InteropMessageType.Notice, handler)` or `subscribeMany()` when the type is part of a selectable set.
- Read labels, descriptions, icons, and severities from `INTEROP_MESSAGE_CATALOG`; do not add local per-type label, option, or badge variant maps to widgets.
- Keep widget-specific defaults such as selected types or draft state inside the widget remote.
- Keep self-echo excluded by default unless the publisher needs to receive its own message.

## 6. Validate

```sh
npx nx build interop
npx nx run interop:check-docs
npx nx run projects:check
npx nx run-many -t lint -p interop,showcase,widgets-<name> --skip-nx-cache
npx nx run-many -t build -p interop,showcase,widgets-<name> --skip-nx-cache
```

Run `npx playwright test tests/interop.spec.ts` when the change affects messaging widget behavior or message visibility.
