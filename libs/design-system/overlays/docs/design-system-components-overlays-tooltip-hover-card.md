# Design System Overlay Tooltip, Hover Card, and Citation Chip

These are the tooltip, hover card, and citation chip components exported by `@design-system/overlays`.
They share `DsOverlayService` anchored positioning and dismissal; shared overlay infrastructure and the full export list live in [design-system-components-overlays.md](./design-system-components-overlays.md).
Menu and popover components live in [design-system-components-overlays-menu-popover.md](./design-system-components-overlays-menu-popover.md).

## Components

### `[dsTooltip]`

`DsTooltip` is an attribute directive that shows a text tooltip for its host element through `DsOverlayService` and an internal `ds-tooltip-panel`.

#### When to use

- Use for brief, supplementary text hints on icons or controls that already have an accessible name.

Supporting type:

- `DsTooltipPosition` - alias of `DsOverlayPlacement`, with values `"top" | "top-start" | "top-end" | "bottom" | "bottom-start" | "bottom-end" | "left" | "left-start" | "left-end" | "right" | "right-start" | "right-end"`.

| Kind  | Name                 | Type                | Notes                                                                             |
| ----- | -------------------- | ------------------- | --------------------------------------------------------------------------------- |
| Input | `dsTooltip`          | `string`            | Default empty string; TypeScript property `tooltip`; no tooltip shows when empty. |
| Input | `dsTooltipPlacement` | `DsTooltipPosition` | Default `"top"`; TypeScript property `placement`.                                 |
| Input | `dsTooltipDisabled`  | `boolean`           | Default `false`; TypeScript property `disabled`; prevents showing.                |
| Input | `dsTooltipShowDelay` | `number`            | Default `200` milliseconds; TypeScript property `showDelay`.                      |
| Input | `dsTooltipHideDelay` | `number`            | Default `100` milliseconds; TypeScript property `hideDelay`.                      |

Projection slots: none.

Accessibility and keyboard behavior:

- The directive opens the tooltip after `showDelay` on host `pointerenter` or `focusin` when not disabled and the tooltip text is non-empty.
- Touch pointer enter and leave events are ignored so tapping does not leave a stuck hover tooltip.
- On host `pointerleave` or `focusout`, the tooltip hides after `hideDelay` only when the host is neither hovered nor focused.
- On host `pointerdown`, timers are cleared and an open tooltip hides immediately.
- While open, the host sets `aria-describedby` to the tooltip panel id.
- The internal panel renders a `<span role="tooltip">` with its id and text.
- The tooltip opens with the host as `anchor`, `interactive: false`, `closeOnEscape: true`, `closeOnOutsidePointer: true`, `focusOnOpen: false`, and `restoreFocus: false`.
- Escape or an outside pointerdown closes the tooltip through `DsOverlayService`.
- Directive destruction clears timers and closes any open tooltip.

### `[dsHoverCard]`

`DsHoverCard` is an attribute directive that opens a large, interactive, optionally lingering rich preview panel for its host element through `DsOverlayService` and an internal `ds-hover-card-panel`.
Use it for rich preview content instead of `[dsTooltip]`, which is text-only and non-interactive.

#### When to use

- Use for rich hover or focus previews with interactive content such as details, supplementary controls, or multi-line metadata.

Supporting type:

- `DsHoverCardPlacement` - alias of `DsOverlayPlacement`.

| Kind   | Name                     | Type                   | Notes                                                                        |
| ------ | ------------------------ | ---------------------- | ---------------------------------------------------------------------------- |
| Input  | `dsHoverCard`            | `TemplateRef<unknown>` | Required preview template.                                                   |
| Input  | `dsHoverCardContext`     | `unknown`              | Optional implicit template context.                                          |
| Input  | `dsHoverCardPlacement`   | `DsHoverCardPlacement` | Default `"top"`.                                                             |
| Input  | `dsHoverCardShowDelay`   | `number`               | Default `200` milliseconds.                                                  |
| Input  | `dsHoverCardHideDelay`   | `number`               | Default `120` milliseconds.                                                  |
| Input  | `dsHoverCardLinger`      | `boolean`              | Default `false`; when true the panel stays open after pointer leave or blur. |
| Input  | `dsHoverCardDisabled`    | `boolean`              | Default `false`; prevents opening.                                           |
| Input  | `dsHoverCardInteractive` | `boolean`              | Default `true`; allows pointer interaction with the panel.                   |
| Input  | `dsHoverCardLabel`       | `string`               | Default `Preview`; accessible dialog name.                                   |
| Input  | `dsHoverCardWidth`       | `string \| undefined`  | Optional CSS width for the panel.                                            |
| Input  | `dsHoverCardMaxHeight`   | `string \| undefined`  | Optional CSS max-height for the panel.                                       |
| Output | `opened`                 | `void`                 | Emitted when the panel opens.                                                |
| Output | `closed`                 | `void`                 | Emitted when the panel closes.                                               |

Public methods:

- `openPreview(pinned = false): void` - opens the panel; a pinned panel ignores pointer leave and blur until dismissed.
- `closePreview(reason = "programmatic"): void` - closes the panel and clears timers.

Behavior:

- Opens after `showDelay` on pointer enter or focus for fine pointers, and keeps the panel open while the pointer or focus remains on the trigger or inside the panel.
- `linger` keeps the panel open after pointer leave or blur until Escape, outside pointer down, or an explicit close.
- Touch pointer enter and leave are ignored; on coarse pointers consumers open the preview explicitly with `openPreview(true)`.
- Uses `role="dialog"` on the panel, and exposes `aria-haspopup="dialog"`, `aria-expanded`, and `aria-controls` on the host while open.
- Opens as a non-modal anchored overlay with `interactive` from the input, `focusOnOpen: false`, `trapFocus: false`, `restoreFocus: false`, `closeOnEscape: true`, `closeOnOutsidePointer: true`, `zIndex: "dropdown"`, and inherited density.
- The panel caps its width and height to the viewport, uses `100dvh` with a fallback for max-height, and scrolls internally.
- Escape, outside pointerdown, and directive destruction close the panel.

### `ds-citation-chip`

`DsCitationChip` renders an interactive chip trigger with an optional marker, icon, and rich citation preview through `[dsHoverCard]`.
It is generic and does not know about chat sources, URLs, host commands, or viewers.

#### When to use

- Use for references, sources, and inline citations that open a preview with title, kind, snippet, and metadata.

Supporting types:

- `DsCitationPreview` - `title`, optional `kind`, `icon`, `description`, `snippet`, and `metadata`.
- `DsCitationMetaItem` - `{ label, value }` metadata row.
- `DsCitationPreviewContext` - template context with `$implicit: DsCitationPreview | undefined`.

| Kind   | Name               | Type                                                 | Notes                                                                     |
| ------ | ------------------ | ---------------------------------------------------- | ------------------------------------------------------------------------- |
| Input  | `label`            | `string` (required)                                  | Citation chip label.                                                      |
| Input  | `marker`           | `string \| number \| undefined`                      | Optional citation marker shown before the icon and label.                 |
| Input  | `icon`             | `string \| undefined`                                | Optional icon name.                                                       |
| Input  | `size`             | `DsSize \| undefined`                                | Inherits surrounding density when omitted.                                |
| Input  | `disabled`         | `boolean`                                            | Default `false`.                                                          |
| Input  | `ariaLabel`        | `string \| undefined`                                | Optional accessible name; otherwise derived from the marker and label.    |
| Input  | `preview`          | `DsCitationPreview \| undefined`                     | Structured preview data for the default preview layout.                   |
| Input  | `previewTemplate`  | `TemplateRef<DsCitationPreviewContext> \| undefined` | Optional custom preview template.                                         |
| Input  | `placement`        | `DsHoverCardPlacement`                               | Default `"bottom-start"`.                                                 |
| Input  | `showDelay`        | `number`                                             | Default `200` milliseconds.                                               |
| Input  | `hideDelay`        | `number`                                             | Default `120` milliseconds.                                               |
| Input  | `linger`           | `boolean`                                            | Default `false`.                                                          |
| Input  | `previewWidth`     | `string \| undefined`                                | Optional preview panel width.                                             |
| Input  | `previewMaxHeight` | `string \| undefined`                                | Optional preview panel max height.                                        |
| Input  | `previewLabel`     | `string \| undefined`                                | Optional accessible preview name; defaults to `<label> preview`.          |
| Input  | `openLabel`        | `string`                                             | Default `Open`; label of the explicit touch preview action.               |
| Output | `activated`        | `Event`                                              | Emitted on click, Enter, or Space, or from the touch preview Open action. |

Behavior:

- Renders a native `button` with chip styling, marker, optional icon, and truncated label.
- If no `preview` or `previewTemplate` is supplied, no preview opens and activation emits immediately.
- Hover or focus opens the preview through `DsHoverCard`; click, Enter, or Space closes the preview and emits `activated`.
- On coarse pointers, the first tap opens a pinned preview and the preview footer exposes an explicit `openLabel` action to emit `activated`; a second tap on the chip also closes the preview and emits `activated`.
- The default preview layout shows kind, title, optional snippet or description, and optional metadata rows with `ds-definition-list`.
- The preview is portaled to the document body, so it escapes overflow clipping inside narrow containers and grid cells.
