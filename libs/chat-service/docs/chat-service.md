# Chat Service

`chat-service` (`@chat-service/chat-service`) provides the shared chat models and a mock streaming assistant endpoint for widgets and shared widget components.
The service imports and optionally injects `HttpClient` from `@angular/common/http`, so widgets can consume the mock stream without registering an HTTP provider.

`streamReply(request)` is the documented exception to the 1 to 3 second request/response mock delay rule.
A request waits 400 to 800 milliseconds of simulated thinking, then emits stream events on a 20 to 90 millisecond cadence, and the whole reply still completes within the 1 to 3 second window.
Unsubscribing cancels the stream immediately because every timer is created inside the cold `defer` block.

## Public API

Models exported from `@chat-service/chat-service`:

- `ChatRole` - `"user"`, `"assistant"`, `"system"`, or `"tool"`.
- `ChatMessageStatus` - `"complete"`, `"streaming"`, `"interrupted"`, or `"error"`.
- `ChatAttachment` - attachment id, name, size, optional kind and preview URL.
- `ChatSource` - source id, title, optional URL, optional `kind` (`"pdf"` or `"web"`), snippet, page, section, and published timestamp.
- `ChatSourceKind` - `"pdf"` or `"web"`.
- `ChatSourceStreamEvent` - `source` stream event carrying `ChatSource` fields plus `type: "source"`.
- `ChatToolCall`, `ChatToolCallStatus` - tool call id, name, status, and optional result.
- `ChatRequest` - prompt, optional conversation id, and optional attachments.
- `ChatStreamEvent` - `text-delta`, `reasoning-delta`, `tool-start`, `tool-result`, `source`, `done`, or `error` events.
- `ChatStreamEventType` - union of the event type keys.

`ChatService` (`@Service()` singleton):

- `requests` - readonly signal counting subscribed streams.
- `streamReply(request)` - cold Observable that emits a `ChatStreamEvent` sequence and completes.
- `resetChat()` - resets the request counter.

## Fixture keywords

- `code` - streams a markdown reply containing a fenced TypeScript block.
- `tool` or `tools` - streams reasoning deltas, a tool start and result, a PDF source with preview metadata, and a text reply.
- `source` - adds a PDF source and a website source with preview metadata before the reply.
- `error` - emits a partial reply and then an `error` event without `done`.
- anything else - streams a short markdown reply that references any attachments in the request.

Deltas split text on word groups, so a fenced code block can be incomplete mid-stream.
Markdown rendering closes trailing unclosed fences for display while streaming.

## Widget usage

```ts
import { ChatService } from "@chat-service/chat-service";

const chat = inject(ChatService);
const subscription = chat.streamReply({ prompt }).subscribe({
    next: (event) => {
        if (event.type === "text-delta") {
            // append event.delta to the streaming message
        }
    },
});
```
