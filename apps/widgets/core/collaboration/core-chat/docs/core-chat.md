# Core Chat Widget

`apps/widgets/core/collaboration/core-chat` is the Core Chat widget remote, exposed as `./Widget` and `./Metadata` and registered in the showcase module federation manifest as `widgets_core_chat` on port `4207`.

## Behavior

- Conversation history lives in `CoreChatStore` (`src/app/state/core-chat.store.ts`), provided per widget instance by the `CoreChat` component.
- `CoreChatStore` implements `ChatTransport` and injects the mock `ChatService`, so `provideWkChatTransport(CoreChatStore)` is available to shared chat components while a provider SDK can replace the mock later.
- Sending a prompt creates a user message and an assistant placeholder with status `streaming`, then subscribes to `streamReply`.
- Stream events update the assistant message: `text-delta`, `reasoning-delta`, `tool-start`, `tool-result`, `source`, `done`, and `error`.
- Stopping a stream unsubscribes, keeps the partial reply, and marks it `interrupted`.
- Regenerate and retry reuse the preceding user prompt and truncate later messages before restarting the stream.
- Feedback toggles between `up`, `down`, and unset.

## Composer and attachments

- `ds-composer` handles the draft text, Enter to send, Shift+Enter newline, auto-grow, attach button, send button, and stop button.
- Enter is a no-op while streaming and the draft is preserved; stop is the explicit interruption control.
- Attachments selected from the hidden file input become chips; images get object URLs used by the preview dialog and revoked on removal or destroy.
- Message attachments and sources render as chips; clicking an attachment opens the preview dialog.

## Responsive layout

The `.core-chat` grid uses a container query at `560px` inline size: below that width the conversation sidebar stacks above the thread and is capped in height.
The layout uses design-system spacing and tokens only and follows the compact stacked widget feed rules.

## Test IDs

- `core-chat-root`, `core-chat`, `core-chat-history`, `core-chat-conversations`, `core-chat-messages`, `core-chat-welcome`, `core-chat-composer`, `core-chat-composer-input`, `core-chat-draft-attachments`, `core-chat-file-input`.
- `core-chat-conversation-<id>` on conversation items.
- `wkchat-message-<id>`, `wkchat-actions-<id>`, and `wkchat-scroll-bottom` inside the shared chat message list.
