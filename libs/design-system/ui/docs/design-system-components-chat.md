# Design System Chat Components

These are the chat presentation components exported by `@design-system/ui`.
Core primitives and shared platform conventions live in [design-system-components.md](./design-system-components.md), and container and display components live in [design-system-components-containers.md](./design-system-components-containers.md).

## Components

### `ds-message-bubble`

Message surface for chat, comments, and thread views, with role-based tone, start or end alignment, status treatment, and avatar and action slots.

#### When to use

- Use to render individual user, assistant, system, or tool messages in chat, comments, and thread views.

| Kind  | Name        | Type                                            | Notes                                                                                     |
| ----- | ----------- | ----------------------------------------------- | ----------------------------------------------------------------------------------------- |
| Input | `role`      | `user \| assistant \| system \| tool`           | Default `assistant`; selects bubble tone and border radius.                               |
| Input | `alignment` | `auto \| start \| end`                          | Default `auto`; `auto` aligns `user` to the end and other roles to the start.             |
| Input | `status`    | `complete \| streaming \| interrupted \| error` | Default `complete`; streaming sets `aria-busy`, interrupted and error use warning/danger. |
| Input | `label`     | `string`                                        | Optional sender label in the header.                                                      |
| Input | `meta`      | `string`                                        | Optional subtle header metadata.                                                          |
| Input | `size`      | `DsSize`                                        | Inherits surrounding density when omitted.                                                |

Projected default content renders in the bubble body.
Use `[dsMessageBubbleAvatar]` for a leading avatar slot and `[dsMessageBubbleActions]` for the action row below the content.

### `ds-typing-indicator`

Inline status indicator for typing and streaming states.

#### When to use

- Use in chat and assistant surfaces while a response is being generated or streamed.

| Kind  | Name      | Type            | Notes                                                         |
| ----- | --------- | --------------- | ------------------------------------------------------------- |
| Input | `variant` | `dots \| caret` | Default `dots`; caret is used inline while text is streaming. |
| Input | `label`   | `string`        | Default `Assistant is typing`; exposed as `aria-label`.       |
| Input | `size`    | `DsSize`        | Inherits surrounding density when omitted.                    |

The host uses `role="status"` and the animation is disabled under `prefers-reduced-motion: reduce`.
