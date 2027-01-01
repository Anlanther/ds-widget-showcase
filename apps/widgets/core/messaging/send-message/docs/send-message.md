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

## Features

- Shows the current app channel label and lets users pick Info, Warning, or Alert message types.
- Collects message text and disables Send while the trimmed text is empty.
- Publishes `createInteropMessage(type, { text })` on the app channel and clears the draft.
- Emits a notify host action after sending and records the last sent label and sent count.

## Design system components

| Package                | Class      | Selector    |
| ---------------------- | ---------- | ----------- |
| `@design-system/ui`    | `DsBadge`  | `ds-badge`  |
| `@design-system/ui`    | `DsButton` | `ds-button` |
| `@design-system/forms` | `DsInput`  | `ds-input`  |
| `@design-system/forms` | `DsSelect` | `ds-select` |

## Custom components

| Component                              | Path                                                       | Purpose                                                                                               |
| -------------------------------------- | ---------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `SendMessage`                          | `src/app/send-message.ts`                                  | Widget shell with type select, draft input, send handling, channel label, and host action adaptation. |
| `WidgetContent`, `WidgetContentFooter` | `libs/widget-frame/src/lib/widget-frame/widget-content.ts` | Host frame content container and footer projection slot.                                              |

## Storybook

Widget Storybook files live under [storybook](../storybook/) and render the real `SendMessage` with `WidgetStoryHost` from `@workspace/storybook`.
[storybook/docs](../storybook/docs/index.ts) splits the widget documentation content into section files composed by `index.ts` with `buildWidgetStoryDocs` from `@workspace/storybook`.
[storybook/mocks](../storybook/mocks/index.ts) splits story args, presets, fixture draft text, pending interop providers, the compose play helper, and the Actions spies into concept files re-exported through `index.ts`.
[send-message.stories.ts](../storybook/send-message.stories.ts) surfaces the widget under `Widgets/Core/Messaging/Send Message` with global autodocs, a `ResizableWidgetFrame` story, `WindowFrame`, `CompactFrame`, `Collapsed`, `Manageable`, `MobileViewport`, `LoadingWorkspace`, `LoadingWindow`, `LoadingPreview`, `LoadingContent`, `MockData`, `ErrorWorkspace`, `ErrorWindow`, and `ContentError` stories.
`ResizableWidgetFrame` exposes pixel `frameWidth` and `frameHeight` controls, a canvas drag-resize handle, independent `cols` and `rows` controls for the frame header size readout, and frame chrome controls so the message type select, input, and footer actions can be inspected at different frame sizes.
Host intents emitted by the widget content appear in Storybook's Actions panel through the mock `onAction` spy.
Stories import the widget directly and need no backend or Module Federation runtime; root services run in memory and published messages stay on the storybook in-memory app channel.
Run `npx nx run design-system:storybook` and see [storybook.md](../../../../../../docs/storybook.md) for the shared catalog, docs addon, and validation conventions.

## Related code

- [send-message.ts](../src/app/send-message.ts) - component state, publishing, and notification.
- [send-message.html](../src/app/send-message.html) - widget frame, type select, input, and footer actions.
- [send-message.constants.ts](../src/app/constants/send-message.constants.ts) - default state and type options derived from `INTEROP_MESSAGE_CATALOG`.
- [message-catalog.md](../../../../../../libs/interop/docs/message-catalog.md) - every message type, payload shape, and catalog metadata.
- [channels-and-messaging.md](../../../../../../libs/interop/docs/channels-and-messaging.md) - shared channel contract, client, and service.
