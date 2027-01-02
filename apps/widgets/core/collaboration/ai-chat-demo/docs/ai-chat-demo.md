# AI Chat Demo Widget

`apps/widgets/core/collaboration/ai-chat-demo` is the AI Chat Demo widget remote, exposed as `./Widget` and `./Metadata` and registered in the showcase module federation manifest as `widgets_ai_chat_demo` on port `4207`.

## Behavior

- Conversation history lives in `AiChatDemoStore` (`src/app/state/ai-chat-demo.store.ts`), provided per widget instance by the `AiChatDemo` component.
- `AiChatDemoStore` implements `ChatTransport` and injects the mock `ChatService`, so `provideWkChatTransport(AiChatDemoStore)` is available to shared chat components while a provider SDK can replace the mock later.
- `AiChatDemoStore` owns conversation signals, active conversation selection, and the single streaming subscription; it stops the subscription on stop, completion, error, and destroy.
- Conversation title trimming and summary formatting live in `src/app/utils/ai-chat-demo-conversation.utils.ts`; user and assistant message construction, rerun resets, and stream-event message updates live in `src/app/utils/ai-chat-demo-message.utils.ts`.
- Sending a prompt creates a user message and an assistant placeholder with status `streaming`, then subscribes to `streamReply`.
- Stream lifecycle events are handled by the store, and content events (`text-delta`, `reasoning-delta`, `tool-start`, `tool-result`, `source`) are reduced into the assistant message by `applyChatStreamEvent`; `done` and `error` events complete or fail the message.
- Stopping a stream unsubscribes, keeps the partial reply, and marks it `interrupted`.
- Regenerate and retry both call the shared `AiChatDemoStore.rerun()` intent, reusing the preceding user prompt and truncating later messages before restarting the stream.
- Feedback toggles between `up`, `down`, and unset.
- Conversation title and preview length limits and the mock stream error message live in `src/app/constants/ai-chat-demo.constants.ts`.

## Composer and attachments

- `ds-composer` handles the draft text, Enter to send, Shift+Enter newline, auto-grow, attach button, send button, and stop button.
- Enter is a no-op while streaming and the draft is preserved; stop is the explicit interruption control.
- Attachments selected from the hidden file input become chips; images get object URLs used by the preview dialog and revoked on removal or destroy.
- Message attachments render as chips; clicking an attachment opens the preview dialog.
- Message sources render through `wk-source-list` as `ds-citation-chip` items with numbered markers, PDF or website icons, and rich hover previews.
- Activating a source opens `core-doc-viewer` through `HostCommandType.WidgetDialogOpen` with a safe `http` or `https` URL, title, and optional kind in `context`; invalid, missing, or overlong URLs and host command failures surface through `host().onAction({ type: "notify", message })`.
- On touch, the first tap opens a pinned preview and the preview Open action opens the viewer.

## Responsive layout

The `.ai-chat-demo` grid uses a container query at `560px` inline size: below that width the conversation sidebar stacks above the thread and is capped in height.
The layout uses design-system spacing and tokens only and follows the compact stacked widget feed rules.

## Features

- Streaming chat with conversation history, active conversation selection, and welcome starters.
- Assistant replies stream through `ChatService` with thinking, tool calls, markdown, citations, and error states.
- Assistant thinking renders through `wk-message-thinking`; it stays expanded while reasoning streams and auto-collapses when streaming completes.
- Stop keeps the partial reply and marks it interrupted; regenerate and retry reuse the preceding prompt.
- Message feedback toggles between up, down, and unset per message.
- Composer supports Enter to send, Shift+Enter newline, auto-grow, attachments, image previews, and stop while streaming.
- Source activation opens `core-doc-viewer` through a host command with safe URL and title validation.
- Responsive layout stacks the conversation sidebar above the thread below the 560px container query breakpoint.

## Design system components

| Package                   | Class          | Selector         |
| ------------------------- | -------------- | ---------------- |
| `@design-system/forms`    | `DsComposer`   | `ds-composer`    |
| `@design-system/forms`    | `DsChip`       | `ds-chip`        |
| `@design-system/overlays` | `DsDialog`     | `ds-dialog`      |
| `@design-system/ui`       | `DsEmptyState` | `ds-empty-state` |

## Custom components

| Component                                                                             | Path                                                                     | Purpose                                                                                                    |
| ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------- |
| `AiChatDemo`                                                                          | `src/app/ai-chat-demo.ts`                                                | Widget shell with conversation layout, composer, attachments, preview dialog, and host command adaptation. |
| `AiChatDemoStore`                                                                     | `src/app/state/ai-chat-demo.store.ts`                                    | Component-provided `ChatTransport` store owning conversations, streaming, rerun, and feedback.             |
| `applyChatStreamEvent`                                                                | `src/app/utils/ai-chat-demo-message.utils.ts`                            | Pure helpers creating messages and reducing stream events.                                                 |
| `ai-chat-demo-conversation.utils`                                                     | `src/app/utils/ai-chat-demo-conversation.utils.ts`                       | Pure helpers trimming titles and building sidebar summaries.                                               |
| `WkConversationList`                                                                  | `libs/widget-kit/chat/src/lib/conversation-list/wk-conversation-list.ts` | Shared conversation sidebar.                                                                               |
| `WkMessageList`                                                                       | `libs/widget-kit/chat/src/lib/message-list/wk-message-list.ts`           | Shared thread list composing bubbles, actions, thinking, markdown, and sources.                            |
| `WkMessageThinking`                                                                   | `libs/widget-kit/chat/src/lib/message-thinking/wk-message-thinking.ts`   | Shared collapsible assistant thinking disclosure.                                                          |
| `WkMessageActions`, `WkSourceList`, `WkMarkdown`, `WkDateDivider`, `WkScrollToBottom` | `libs/widget-kit/chat/src/lib`                                           | Internal chat components rendered by `WkMessageList`.                                                      |
| `WkAttachmentList`                                                                    | `libs/widget-kit/chat/src/lib/attachment-list/wk-attachment-list.ts`     | Shared attachment list for draft and message attachments.                                                  |

## Storybook

Widget Storybook files live under [storybook](../storybook/) and render the real `AiChatDemo` with `WidgetStoryHost` from `@workspace/storybook`.
[storybook/docs](../storybook/docs/index.ts) splits the widget documentation content into section files composed by `index.ts` with `buildWidgetStoryDocs` from `@workspace/storybook`.
[storybook/mocks](../storybook/mocks/index.ts) splits story args, presets, fixture stream events, deferred and failing `ChatService` providers, the starter play helper, and the Actions spies into concept files re-exported through `index.ts`.
[ai-chat-demo.stories.ts](../storybook/ai-chat-demo.stories.ts) surfaces the widget under `Widgets/Core/Collaboration/AI Chat Demo` with global autodocs, a `ResizableWidgetFrame` story, `WindowFrame`, `CompactFrame`, `Collapsed`, `Manageable`, `MobileViewport`, `LoadingWorkspace`, `LoadingWindow`, `LoadingPreview`, `LoadingContent`, `LoadingAction`, `MockData`, `ErrorWorkspace`, `ErrorWindow`, `ContentError`, and `ActionError` stories.
`ResizableWidgetFrame` exposes pixel `frameWidth` and `frameHeight` controls, a canvas drag-resize handle, independent `cols` and `rows` controls for the frame header size readout, and frame chrome controls so sidebar stacking, composer wrapping, and message scrolling can be inspected at different frame sizes.
Host intents emitted by the widget content appear in Storybook's Actions panel through the mock `onAction` spy.
Stories import the widget directly and need no backend or Module Federation runtime; root services run in memory, the mock chat service streams locally, and widget state stays session-only.
Run `npx nx run design-system:storybook` and see [storybook.md](../../../../../../docs/storybook.md) for the shared catalog, docs addon, and validation conventions.

## Test IDs

- `aichat-root`, `aichat`, `aichat-history`, `aichat-conversations`, `aichat-messages`, `aichat-welcome`, `aichat-composer`, `aichat-composer-input`, `aichat-draft-attachments`, `aichat-file-input`.
- `aichat-conversation-<id>` on conversation items.
- `wkchat-message-<id>`, `wkchat-actions-<id>`, `wkchat-thinking-<message-id>`, `wkchat-source-<id>`, and `wkchat-scroll-bottom` inside the shared chat message list.
