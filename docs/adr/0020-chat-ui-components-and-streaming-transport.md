# ADR 0020: Chat UI Components and Streaming Transport

## Status

Accepted

## Date

2026-12-22

## Scope

- `design-system`
- `widget-kit`
- `chat-service`
- `widgets`
- `chat`

## Context

The project had no AI chat surface and needed the typical components of a chat UI: a message thread, message actions, composer, history sidebar, attachments, sources, tool-call disclosure, markdown rendering, and streaming feedback.
The design system must stay product-agnostic, and provider chat models change often, so provider request and event types cannot live in design-system packages.
The existing mock services follow a request/response rule with a random 1 to 3 second delay, which does not fit a streaming reply that must look live.
The design system dependency graph also constrains placement: `@design-system/layout` depends only on tokens, `@design-system/ui` cannot depend on `@design-system/overlays`, and `@design-system/forms` already depends on both `ui` and `overlays`.
An earlier attempt to plan the components from memory missed `docs/design-system.md` and proposed package homes that do not exist, so the plan also had to make design-system context routing reliable.

## Decision

### Design-system primitives

- Add `ds-message-bubble` and `ds-typing-indicator` to `@design-system/ui`, alongside the existing `ds-card`, `ds-avatar`, `ds-badge`, `ds-banner`, `ds-icon-button`, and `ds-empty-state` primitives.
- Add `ds-composer` to `@design-system/forms` as a `ControlValueAccessor` draft control with auto-grow textarea, send/stop buttons, attach output, and Enter handling.
- Reuse `ds-chip`, `ds-avatar`, `ds-banner` with `dsBannerAction`, `ds-divider`, `ds-expansion-panel`, `ds-nav-list`, and `ds-icon-button` instead of adding near-duplicates.
- Keep message bubbles limited to structural identity and role (`user`, `assistant`, `system`, `tool`), alignment, status, and projected content, avatar, and action slots; never put provider request or stream types in the design system.
- Do not add a new design-system chat package or upfront chat-specific tokens; derive bubble and role colours from existing semantic tokens across all token libraries and both colour schemes.
- Add only generic icons needed by the components (`copy`, `send`, `square`, `paperclip`, `thumbs-up`, `thumbs-down`, `arrow-down`, `message-square`) to `@design-system/icons`.

### Chat widget kit

- Add `libs/widget-kit/chat` (`@widget-kit/chat`) for chat-specific composition: `wk-message-list`, `wk-message-actions`, `wk-markdown`, `wk-conversation-list`, `wk-attachment-list`, `wk-date-divider`, and `wk-scroll-to-bottom`.
- Define `ChatTransport`, `WK_CHAT_TRANSPORT`, and `provideWkChatTransport(type)` in `@widget-kit/chat` as the consumer-owned streaming boundary, while `ChatRequest`, `ChatStreamEvent`, `ChatAttachment`, `ChatSource`, and `ChatToolCall` come from `@chat-service/chat-service`.
- Implement `wk-markdown` with `marked`, `DOMPurify`, and the lazily loaded `highlight.js` common bundle, closing trailing unclosed code fences while streaming, re-rendering on an animation frame during streaming, and decorating code blocks with a language label and copy button.
- Keep markdown and prose SCSS in `wk-markdown.scss` using semantic tokens and design-system mixins; use `ViewEncapsulation.None` only with `.wk-markdown-host` and `.wk-markdown` prefixes so dynamically created code block DOM can be styled without global markdown CSS.
- Use `role="log"`, `aria-live="polite"`, and `aria-relevant="additions"` on the message scroll region, `aria-busy` on streaming bubbles, and a separate hidden `role="status"` region to announce completion, interruption, or failure instead of every token.
- Keep message actions and chat controls visible rather than hover-only, wrap them on narrow widths, and use `ds` touch target and form text helpers.
- Use a container query in the Core Chat widget so the conversation sidebar stacks above the thread when the widget container is narrower than `560px`.

### Mock streaming endpoint

- Add `libs/chat-service` (`@chat-service/chat-service`) with a `@Service()` `ChatService`, optional `HttpClient` injection for a future real endpoint, and `streamReply(request): Observable<ChatStreamEvent>`.
- Make `streamReply` a cold Observable that cancels timers on unsubscribe and emits deterministic fixture sequences selected by prompt keywords `code`, `tools`, `source`, and `error`.
- Document `streamReply` as the exception to the 1 to 3 second request/response mock rule: the think delay is 400 to 800 milliseconds, deltas arrive every 20 to 90 milliseconds, and total reply duration stays inside `MIN_STREAM_TOTAL_MS` and `MAX_STREAM_TOTAL_MS` of 1000 and 3000 milliseconds.
- Register `@chat-service/chat-service` and `@widget-kit/chat` in `createSharedConfig()` in `tools/module-federation/shared.ts`.

### Core Chat widget and showcase app

- Add `apps/widgets/core/collaboration/core-chat` (`widgets-core-chat`) as a Module Federation remote exposing `./Widget` and `./Metadata` on port `4207`.
- Keep conversation state in a component-provided `CoreChatStore` that implements `ChatTransport`, owns the single streaming subscription, appends stream events immutably, cancels on stop/error/done/destroy, keeps partial replies marked interrupted, and supports regenerate, retry, and feedback.
- Follow the streaming composer rule: the draft stays editable, send becomes an explicit stop control, Enter is a no-op that preserves the draft, and stopping keeps the partial reply.
- Support attachments as chips with image preview dialog object URLs revoked on removal and destroy, and seed a built-in `AI Chat` catalog app with an `Assistant` workspace placing `core-chat`.

### Design-system context routing

- Add a rule to `AGENTS.md` and `.github/copilot-instructions.md` that design system component, package, token, placement, and story work reads `docs/design-system.md` first and cites its package rows and dependency rules, and updates it whenever package responsibilities or dependency graph change.
- Add the same pre-read requirement to the `ds-manager` skill description and body so the rule appears in the skill catalogue and is the first step when the skill loads, and add it to `widget-kit-manager` for shared component placement.
- Keep `docs/design-system.md` authoritative as part of the component definition of done so the routing target never drifts.

## Consequences

- Generic chat primitives stay reusable for comments or support threads while chat behaviour and markdown remain isolated in `@widget-kit/chat`.
- Provider SDK and mock stream types are kept behind `ChatTransport`, so a real provider adapter can replace the mock without touching design-system packages.
- Markdown dependencies and code highlighting are scoped to one widget-kit library and a lazy chunk instead of the design system or every widget.
- The streaming mock intentionally diverges from the request/response delay rule, which is documented in the `mock-services-manager` skill and service docs.
- Agents working on design-system components now get the package map in context instead of inferring it, at the cost of maintaining one more documentation rule.

## Rejected alternatives

- **Provider SDK messages in design-system components** - would couple the design system to a changing provider contract and violate its product-agnostic rule.
- **A new `@design-system/chat` package** - rejected in favour of spreading generic primitives into existing libraries and keeping chat composite behaviour in `@widget-kit/chat`.
- **An HTTP SSE endpoint on `tools/local-backend`** - rejected because the shared mock service library convention, singleton registration, and Observable API already cover widget consumption; the service reserves optional `HttpClient` for a future endpoint.
- **Putting the message action bar in `@design-system/ui`** - rejected because tooltips and menus live in `@design-system/overlays`, and `ui` cannot depend on `overlays`; the action bar composes buttons, tooltips, and menus in widget-kit.
- **The design system owning markdown parsing and highlighting** - rejected because parsing, sanitization, and code chrome are renderer concerns and the dependencies are heavy for a generic design system.
- **New chat-specific `--ds-chat-*` tokens** - rejected in favour of existing semantic surface, border, text, primary, and tone tokens until a mapping proves insufficient.
- **Hover-only message actions** - rejected because actions must stay visible and reachable on coarse-pointer and touch devices.

## References

- [Design system](../design-system.md)
- [Shared widget components](../shared-widget-components.md)
- [Chat widget kit](../../libs/widget-kit/chat/docs/chat.md)
- [Chat service](../../libs/chat-service/docs/chat-service.md)
- [Core Chat widget](../../apps/widgets/core/collaboration/core-chat/docs/core-chat.md)
- [ADR 0006](./0006-shared-widget-libraries-and-grid-toolkit.md)
- [ADR 0003](./0003-workspace-dependency-boundaries.md)
