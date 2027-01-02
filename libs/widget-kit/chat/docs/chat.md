# Chat Widget Kit

`@widget-kit/chat` (`libs/widget-kit/chat`) contains the shared chat composites for AI chat widgets.
The design system owns generic primitives (`ds-message-bubble`, `ds-typing-indicator`, `ds-composer`), and this library owns chat behaviour: transport types, message display models, thinking disclosure, markdown rendering, scrolling, message actions, conversation and attachment lists.

## Transport boundary

`ChatTransport` in `chat-transport.ts` is the consumer-owned streaming contract:

```ts
export interface ChatTransport {
    streamReply(request: ChatRequest): Observable<ChatStreamEvent>;
}
```

`ChatRequest`, `ChatStreamEvent`, `ChatAttachment`, `ChatSource`, and `ChatToolCall` come from `@chat-service/chat-service`.
`WK_CHAT_TRANSPORT` and `provideWkChatTransport(type)` are available when a widget wants to inject the transport instead of the mock service directly.
The mock `ChatService` satisfies `ChatTransport` structurally, so a provider SDK adapter can replace it later without changing widgets or the design system.

## Display models

- `WkChatMessage` is the shared view model rendered by `wk-message-list`:

- `id`, `role`, `content`, optional `createdAt` and `status`.
- Optional `reasoning`, `toolCalls`, `sources`, `attachments`, `feedback`, and `error`.
- `ChatSource` carries optional `kind`, `url`, `snippet`, `page`, `section`, and `publishedAt` values used by `wk-source-list` for citation preview metadata.
- `WkConversationSummary` holds conversation id, title, optional preview, updated timestamp, and test id.
- `WkMessageFeedbackEvent` carries the message id and `up` or `down` feedback.

## Components

- `wk-message-list` - scrollable log with `role="log"`, scroll anchoring when near the bottom, new-messages pill, date dividers, message bubbles, thinking and tool disclosures, attachments, citation source list, error and retry row, interrupted marker, and screen-reader completion announcements. It emits `sourceActivated` with the selected `ChatSource`.
- `wk-message-thinking` - collapsible assistant thinking disclosure built on `ds-expansion-panel` and `wk-markdown`, fed by `WkChatMessage.reasoning` through its `thinking` input. It starts expanded while `streaming` is true and auto-collapses when streaming completes, while the `expanded` model stays user-controllable afterwards. It renders nothing when `thinking` is empty.
- `wk-source-list` - renders message sources as `ds-citation-chip` items with numbered markers, PDF or website icons, rich hover previews with snippet and metadata, touch-pinned previews with an Open action, and a `sourceActivated` output.
- `wk-message-actions` - copy, thumbs up, thumbs down, and regenerate actions; always visible and touch-sized.
- `wk-markdown` - sanitized markdown rendering with lazily loaded syntax highlighting and copyable code block chrome.
- `wk-conversation-list` - conversation navigation built on `ds-nav-list`, with a new-chat button and date labels from `DateService`.
- `wk-attachment-list` - attachment chips with optional removal and preview events.
- `wk-scroll-to-bottom` - jump-to-latest pill with unread count.
- `wk-date-divider` - day divider built from `ds-divider` and `dsDate`.

## Dependencies

`@widget-kit/chat` depends on `@design-system/overlays` for `ds-citation-chip` and its hover preview, in addition to the existing design system, date-service, and chat-service packages.

## Streaming and accessibility

`wk-message-list` uses `role="log"` with `aria-live="polite"` and `aria-relevant="additions"` so new messages are announced without every streamed token being read.
A hidden `role="status"` region announces completion, interruption, or failure when a streaming message leaves the `streaming` state.
Message bubbles mark streaming messages with `aria-busy`.
`wk-message-thinking` relies on `ds-expansion-panel` for its trigger, keyboard focus, `aria-expanded`, and region semantics and adds no additional live region.
Actions are never hover-only; they render inline and wrap on narrow widths.

## Markdown

- `marked` parses markdown and `DOMPurify` sanitizes the HTML before insertion.
- `closeUnclosedCodeFences` closes a trailing unclosed code fence while `streaming` is true; final content renders exactly.
- Re-rendering is throttled to one animation frame during streaming.
- Code blocks are decorated with a language label and copy button; syntax highlighting uses the `highlight.js` common bundle loaded lazily on first code block.
- Markdown styles live in `wk-markdown.scss` and consume semantic tokens and `@design-system/styles` mixins; no global markdown CSS is added.
- Component styles use `ViewEncapsulation.None` scoped under `.wk-markdown-host` and `.wk-markdown` so decorated code block DOM can be styled.

## Storybook

Each exported chat component has a colocated `*.stories.ts` file with `Widget Kit/Chat/<Component>` titles, required docs description headings, Actions spies, state coverage, and mobile viewport stories.
`npm run storybook:docs:check` validates component story coverage and story metadata.

## Validation

```sh
npm run lint:styles
npx nx run-many -t lint -p widget-kit-chat,chat-service,widgets-ai-chat-demo,showcase --skip-nx-cache
npx nx run-many -t build -p widget-kit-chat,chat-service,widgets-ai-chat-demo,showcase --skip-nx-cache
npm run storybook:docs:check
npx nx run design-system:build-storybook
npm run test:deploy-storybook
```
