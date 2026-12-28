# Message Logger Widget

`message-logger` subscribes to every message type in the catalog and logs messages seen on the current app channel.
It is an independent Module Federation remote under `apps/widgets/core/messaging/message-logger` that exposes `./Widget` and `./Metadata`.

## Behavior

- Declares the single content `host` input typed as `WidgetHostInputs`, including `appId`, `widgetId`, `workspaceId`, and `onAction`; the host owns the widget frame.
- Creates an interop client with `injectInterop(widgetHostIdentity(this.host))` and calls `subscribeAll()` to receive every catalog message type.
- Shows the current app channel using `appChannelSelectionLabel()`.
- Displays logged entries newest first with type badge, text, timestamp, and sender app, workspace, and widget identity.
- Keeps up to 100 logged messages locally and provides a clear action.
- Does not publish messages, so it has no self-echo to filter.

## Storybook

Widget Storybook files live under [storybook](../storybook/) and render the real `MessageLogger` with `WidgetStoryHost` from `@workspace/storybook`.
[message-logger.mocks.ts](../storybook/message-logger.mocks.ts) owns Message Logger story args, frame presets, and the `message-logger.host.onAction` Actions spy.
[message-logger.stories.ts](../storybook/message-logger.stories.ts) surfaces the widget under `Widgets/Core/Messaging/Message Logger` with global autodocs, a `ResizableWidgetFrame` story, `WindowFrame`, `CompactFrame`, `Collapsed`, `Manageable`, and `MobileViewport` stories.
`ResizableWidgetFrame` exposes pixel `frameWidth` and `frameHeight` controls, a canvas drag-resize handle, independent `cols` and `rows` controls for the frame header size readout, and frame chrome controls so toolbar wrapping, empty-state layout, and log scrolling can be inspected at different frame sizes.
Host intents emitted by the widget content appear in Storybook's Actions panel through the mock `onAction` spy.
Stories import the widget directly and need no backend or Module Federation runtime; root services run in memory and the log starts empty because no peer widget is publishing in the story canvas.
Run `npx nx run design-system:storybook` and see [storybook.md](../../../../../../docs/storybook.md) for the shared catalog, docs addon, and validation conventions.

## Related code

- [message-logger.ts](../src/app/message-logger.ts) - subscription setup, logging history, and display helpers.
- [message-logger.html](../src/app/message-logger.html) - widget frame, toolbar, empty state, and log list.
- [message-logger.constants.ts](../src/app/constants/message-logger.constants.ts) - history limit.
- [message-catalog.md](../../../../../../libs/interop/docs/message-catalog.md) - every message type, payload shape, and catalog metadata.
- [channels-and-messaging.md](../../../../../../libs/interop/docs/channels-and-messaging.md) - shared channel contract, client, and service.
