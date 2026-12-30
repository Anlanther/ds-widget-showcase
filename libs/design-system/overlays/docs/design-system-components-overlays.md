# Design System Overlay Components

This document covers the exported symbol list, shared portal-based overlay infrastructure, menus, popovers, and tooltips exported by `@design-system/overlays`.
Dialog and bottom sheet components live in [design-system-components-overlays-dialogs.md](./design-system-components-overlays-dialogs.md), and snackbar components and services live in [design-system-components-overlays-snackbar.md](./design-system-components-overlays-snackbar.md).
See [design-system-components.md](../../ui/docs/design-system-components.md) for shared conventions and other design system packages.

## Exported symbols

The following symbols are exported from `libs/design-system/overlays/src/index.ts`.

### Components and directives

- `DsMenu` - selector `ds-menu`.
- `DsMenuHeader` - attribute directive selector `[dsMenuHeader]`.
- `DsPopover` - selector `ds-popover`.
- `DsPopoverHeaderMeta` - attribute directive selector `[dsPopoverHeaderMeta]`.
- `DsDialog` - selector `ds-dialog`.
- `DsDialogFooter` - attribute directive selector `[dsDialogFooter]`.
- `DsDialogHeaderAction` - attribute directive selector `[dsDialogHeaderAction]`.
- `DsBottomSheet` - selector `ds-bottom-sheet`.
- `DsBottomSheetFooter` - attribute directive selector `[dsBottomSheetFooter]`.
- `DsBottomSheetHeaderAction` - attribute directive selector `[dsBottomSheetHeaderAction]`.
- `DsSnackbar` - selector `ds-snackbar`.
- `DsTooltip` - attribute directive selector `[dsTooltip]`.
- `DsHoverCard` - attribute directive selector `[dsHoverCard]`.
- `DsCitationChip` - selector `ds-citation-chip`.

### Services

- `DsOverlayService` - root-provided service for portal mounting, positioning, dismissal, focus management, and scroll locking.
- `DsSnackbarService` - root-provided service for imperative snackbar notifications.

### Supporting types and helpers

- Overlay core: `DsOverlayPlacement`, `DsOverlayZIndex`, `DsOverlayBaseOptions`, `DsOverlayTemplateOptions`, `DsOverlayComponentOptions`, `DsOverlayRef`, `ResolvedOverlayOptions`, and the `resolveOverlayOptions` function.
- Menu: `DsMenuPlacement`, `DsMenuSelectionMode`, `DsMenuItem`.
- Popover: `DsPopoverPlacement`.
- Dialog: `DsDialogRole`, `DsDialogDismissReason`, `DsDialogSize`, `DsDialogPosition`.
- Bottom sheet: `DsBottomSheetDismissReason`.
- Snackbar service: `DsSnackbarConfig`, `DsSnackbarRef`.
- Tooltip: `DsTooltipPosition`.
- Hover card: `DsHoverCardPlacement`.
- Citation chip: `DsCitationPreview`, `DsCitationMetaItem`, `DsCitationPreviewContext`.

```ts
import { DsMenu, DsMenuItem, DsPopover } from "@design-system/overlays";
import { DsOverlayService, DsSnackbarService } from "@design-system/overlays";
```

The internal panel components `DsSnackbarPanel` (selector `ds-snackbar-panel`), `DsTooltipPanel` (selector `ds-tooltip-panel`), and `DsHoverCardPanel` (selector `ds-hover-card-panel`) are not exported from `src/index.ts`.
The snackbar supporting types `DsSnackbarVariant`, `DsSnackbarPosition`, and `DsSnackbarDismissReason` are declared in `snackbar-panel.ts` and used in `DsSnackbar` and `DsSnackbarConfig` signatures but are not re-exported by `snackbar.ts` or `src/index.ts`.

## Shared overlay infrastructure

`DsOverlayService` mounts overlay content in a container appended to `document.body`, positions anchored overlays next to an anchor element, manages a stacking order, and coordinates dismissal and focus.

### Placement and z-index types

- `DsOverlayPlacement` - `"top" | "top-start" | "top-end" | "bottom" | "bottom-start" | "bottom-end" | "left" | "left-start" | "left-end" | "right" | "right-start" | "right-end"`.
- `DsOverlayZIndex` - `"dropdown" | "overlay" | "modal" | "toast"`.

### Option types and defaults

`DsOverlayBaseOptions` is extended by `DsOverlayTemplateOptions` (adds `template: TemplateRef<unknown>` and optional `context?: unknown`) and `DsOverlayComponentOptions<T>` (adds `component: Type<T>`, optional `inputs?: Readonly<Record<string, unknown>>`, and optional `setup?: (componentRef: ComponentRef<T>) => void`).
`resolveOverlayOptions(options)` fills defaults for the resolved options.

| Option                  | Type                       | Default behavior                                                                                                                                                                 |
| ----------------------- | -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `anchor`                | `HTMLElement \| null`      | `null`; omit for modal or viewport overlays.                                                                                                                                     |
| `placement`             | `DsOverlayPlacement`       | `"bottom-start"`; flips to the opposite side when the preferred side does not fit.                                                                                               |
| `offset`                | `number`                   | `0`; when not greater than `0`, positioning reads `--ds-space-2` with an `8` pixel fallback.                                                                                     |
| `modal`                 | `boolean`                  | `false`.                                                                                                                                                                         |
| `interactive`           | `boolean`                  | `true`; when `false`, the overlay pane uses `pointer-events: none`.                                                                                                              |
| `lockScroll`            | `boolean`                  | Defaults to `modal`; locks `document.body` overflow while open.                                                                                                                  |
| `trapFocus`             | `boolean`                  | Defaults to `modal`; keeps Tab focus inside the top overlay.                                                                                                                     |
| `focusOnOpen`           | `boolean`                  | Defaults to `modal`; focuses the initial focus target when opened.                                                                                                               |
| `restoreFocus`          | `boolean`                  | `true`; restores focus to the previously focused element when closed.                                                                                                            |
| `closeOnEscape`         | `boolean`                  | `true`; closes the top overlay on Escape.                                                                                                                                        |
| `closeOnOutsidePointer` | `boolean`                  | `Boolean(anchor) && !modal`; closes on pointerdown outside the overlay and its anchor.                                                                                           |
| `matchAnchorWidth`      | `boolean`                  | `false`; sets the overlay `min-width` to the anchor width.                                                                                                                       |
| `zIndex`                | `DsOverlayZIndex`          | `"modal"` when `modal`, otherwise `"dropdown"` when anchored, otherwise `"overlay"`; default dropdown or overlay layers are promoted to `"modal"` while a modal overlay is open. |
| `density`               | `string \| null`           | Omitted; inferred from the closest `[data-ds-density]` ancestor of the anchor or active element, then the document element.                                                      |
| `onClose`               | `(reason: string) => void` | Optional callback invoked after the overlay closes.                                                                                                                              |

### `DsOverlayService`

`DsOverlayService` is `@Injectable({ providedIn: "root" })` and exposes two public methods.

| Method                                                    | Returns        | Behavior                                                                                                                                |
| --------------------------------------------------------- | -------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `openTemplate(options: DsOverlayTemplateOptions)`         | `DsOverlayRef` | Creates an embedded view from the template, attaches it to `ApplicationRef`, and mounts its root nodes in a new overlay pane.           |
| `openComponent<T>(options: DsOverlayComponentOptions<T>)` | `DsOverlayRef` | Creates the component with the environment injector, applies `inputs` with `setInput`, calls `setup`, attaches the view, and mounts it. |

### Creation and positioning

Each overlay gets a fixed-position `div.ds-overlay-pane` appended to `document.body` with `z-index: var(--ds-z-<zIndex>)` and a resolved `data-ds-density` attribute when available.
When a modal overlay is already open, non-modal overlays opened without an explicit `zIndex` on a lower default layer are promoted to `modal` so select, autocomplete, menu, tooltip, and picker panels render above the dialog or bottom sheet.
Modal panes use `inset: 0` and `pointer-events: auto`; non-modal panes use `top: 0` and `left: 0` with pointer events based on `interactive`.
Anchored overlays call `positionOverlay`, which flips top/bottom or left/right when the preferred side overflows the viewport, clamps the result within a `--ds-space-2` margin, and applies `matchAnchorWidth` as `min-width`.
Anchored overlays reposition on window `resize`, window `scroll`, and `visualViewport` `resize` and `scroll`, and expose `updatePosition()` on the returned ref.

### Closing, focus, and dismissal

`DsOverlayRef` exposes `element`, `closed`, `close(reason?: string)`, `updatePosition()`, and `focusInitial()`.
`close()` is idempotent and defaults to reason `"programmatic"`; it runs cleanup callbacks in reverse order, removes the overlay from the stack, destroys the view, removes the element, restores focus when allowed, and calls `onClose(reason)`.

The service tracks open overlays in a stack and only the topmost overlay receives document-level keyboard and outside-pointer handling.
Escape with `closeOnEscape` enabled calls `preventDefault()`, stops propagation, and closes with reason `"escape"`.
With `closeOnOutsidePointer` enabled, pointerdown outside both the overlay element and its anchor closes with reason `"outside"`.
When `trapFocus` is enabled, Tab and Shift+Tab cycle through focusable elements inside the top overlay; if no focusable element exists, Tab is prevented.

`focusInitial()` focuses the first element matching `[autofocus]` or `[data-ds-overlay-focus]`, falling back to the first focusable element.
Focusable detection includes links, enabled buttons, inputs, selects, textareas, `contenteditable="true"` elements, and elements with non-negative `tabindex`, excluding disabled, `aria-hidden="true"`, inert, hidden, or unrendered elements.
When `restoreFocus` is enabled, focus returns to the previously focused element only if it is still connected and the current focus is on the body or inside the closing overlay.

Scroll locking is reference-counted across overlays and restores the previous `document.body.style.overflow` when the last locked overlay closes.
When the service's injector is destroyed, all open overlays are closed in reverse order and document listeners are removed.
The service also listens for document `keydown` and `pointerdown` in the capture phase while at least one overlay is open.

## Components

### `ds-menu`

`DsMenu` renders an icon-button trigger and a menu panel portaled through `DsOverlayService` with optional heading, optional projected header content, separators, item metadata, and selection or toggle state.
The panel caps its minimum and maximum width to the viewport, caps its height with scrolling, and sizes items to the touch target minimum on coarse pointers.

Supporting types:

- `DsMenuPlacement` - `"bottom-start" | "bottom-end" | "top-start" | "top-end"`.
- `DsMenuSelectionMode` - `"none" | "single"`.
- `DsMenuItem` - readonly interface with `id: string`, `label: string`, optional `description?: string`, `meta?: string`, `icon?: string`, `disabled?: boolean`, `danger?: boolean`, `separatorBefore?: boolean`, `checked?: boolean`, and `closeOnSelect?: boolean`.

| Kind   | Name             | Type                            | Notes                                                                                      |
| ------ | ---------------- | ------------------------------- | ------------------------------------------------------------------------------------------ |
| Input  | `items`          | `readonly DsMenuItem[]`         | Default empty array.                                                                       |
| Input  | `heading`        | `string \| undefined`           | Optional menu heading rendered with `role="presentation"`.                                 |
| Input  | `placement`      | `DsMenuPlacement`               | Default `"bottom-end"`; passed to anchored overlay positioning.                            |
| Input  | `selectionMode`  | `DsMenuSelectionMode`           | Default `"none"`; `"single"` uses `menuitemradio` semantics.                               |
| Input  | `closeOnSelect`  | `boolean`                       | Default `true`; closes after a non-disabled item is selected unless the item overrides it. |
| Input  | `size`           | `DsSize \| undefined`           | Sets host `data-ds-density`; inherits surrounding density when omitted.                    |
| Input  | `ariaLabel`      | `string`                        | Default `"Menu"`; applied as `aria-label` on the menu panel.                               |
| Input  | `minWidth`       | `string \| undefined`           | Optional CSS `min-width` applied through the `--ds-menu-min-width` panel variable.         |
| Input  | `triggerIcon`    | `string`                        | Default `"more-horizontal"`.                                                               |
| Input  | `triggerLabel`   | `string`                        | Default `"Open menu"`.                                                                     |
| Input  | `triggerVariant` | `DsButtonVariant`               | Default `"ghost"`.                                                                         |
| Input  | `triggerShape`   | `DsIconButtonShape`             | Default `"circle"`; `"circle" \| "square"`.                                                |
| Input  | `triggerBadge`   | `string \| number \| undefined` | Optional badge passed to the trigger.                                                      |
| Input  | `open`           | `boolean` (two-way)             | Default `false`; supports `[(open)]`.                                                      |
| Input  | `selectedId`     | `string \| null` (two-way)      | Default `null`; supports `[(selectedId)]`.                                                 |
| Output | `opened`         | `void`                          | Emitted when the menu opens.                                                               |
| Output | `closed`         | `void`                          | Emitted when the menu closes.                                                              |
| Output | `itemSelect`     | `DsMenuItem`                    | Emitted when a non-disabled item is selected.                                              |

Public methods:

- `toggleFromTrigger(): void` - toggles the menu, opening with focus on the selected enabled item when available.
- `close(restoreFocus: boolean): void` - closes an open menu, emits `closed`, and optionally returns focus to the trigger.

Projection slots:

- `[dsMenuHeader]` - non-interactive content rendered below the heading and above the items inside a presentational wrapper.
  Header content must not include focusable controls; menu keyboard navigation ignores the header.

Accessibility and keyboard behavior:

- The trigger is a `ds-icon-button` with `aria-haspopup="menu"`, `aria-expanded`, and `aria-controls` pointing at the panel while open.
- The panel uses `role="menu"` and an `aria-label` from `ariaLabel`.
- Items use `role="menuitem"`, `menuitemcheckbox` when `checked` is defined outside `"single"` selection mode, or `menuitemradio` in `"single"` selection mode, with `aria-checked` set for checkable and toggle items.
- Toggle items render `ds-switch-indicator` as a decorative trailing visual and respect a per-item `closeOnSelect` override so they can keep the menu open.
- Disabled items use the native `disabled` attribute and cannot be selected; item focus is managed with roving `tabindex`.
- Arrow Down and Arrow Up move focus across enabled items with wrapping, and Home and End jump to the first or last enabled item.
- Escape on the panel prevents default, stops propagation, closes the menu, and restores focus to the trigger.
- Tab closes the menu without restoring focus.
- Outside `pointerdown` events close the menu through the overlay service without restoring focus.
- In `"single"` mode, selecting an item sets `selectedId` and renders a check icon for the selected item.

### `ds-popover`

`DsPopover` renders an icon-button trigger and a non-modal anchored dialog panel portaled through `DsOverlayService`, with an optional heading, optional projected header metadata, built-in close action, and scrollable body content.
The panel caps its width and height to the viewport, uses the `dvh` fallback for its maximum height, and keeps its body internally scrollable below the viewport cap.

Supporting type:

- `DsPopoverPlacement` - alias of `DsOverlayPlacement`.

| Kind   | Name             | Type                            | Notes                                                                                            |
| ------ | ---------------- | ------------------------------- | ------------------------------------------------------------------------------------------------ |
| Input  | `open`           | `boolean` (two-way)             | Default `false`; supports `[(open)]` and opens or closes the popover.                            |
| Input  | `triggerIcon`    | `string`                        | Default `"info"`.                                                                                |
| Input  | `triggerLabel`   | `string`                        | Default `"Open popover"`; accessible label for the trigger button.                               |
| Input  | `triggerVariant` | `DsButtonVariant`               | Default `"ghost"`.                                                                               |
| Input  | `triggerShape`   | `DsIconButtonShape`             | Default `"circle"`; `"circle" \| "square"`.                                                      |
| Input  | `triggerBadge`   | `string \| number \| undefined` | Optional badge passed to the trigger.                                                            |
| Input  | `heading`        | `string \| undefined`           | Optional heading used as the accessible name through `aria-labelledby`.                          |
| Input  | `ariaLabel`      | `string \| undefined`           | Fallback accessible name when no `heading` is provided; defaults to `"Popover"` in the template. |
| Input  | `placement`      | `DsPopoverPlacement`            | Default `"bottom-end"`; passed to anchored overlay positioning.                                  |
| Input  | `size`           | `DsSize \| undefined`           | Sets host `data-ds-density` and overlay density; inherits surrounding density when omitted.      |
| Input  | `showClose`      | `boolean`                       | Default `true`; renders the header close button.                                                 |
| Input  | `closeLabel`     | `string`                        | Default `"Close popover"`; accessible label for the close button.                                |
| Input  | `closeSize`      | `DsSize \| undefined`           | Optional close-button size; inherits surrounding density when omitted.                           |
| Input  | `closeOnEscape`  | `boolean`                       | Default `true`; closes on Escape through the overlay service.                                    |
| Input  | `width`          | `string \| undefined`           | Optional CSS width applied through `--ds-popover-width` and clamped to the viewport.             |
| Input  | `maxHeight`      | `string \| undefined`           | Optional CSS max-height applied through `--ds-popover-max-height`.                               |
| Output | `opened`         | `void`                          | Emitted when the popover opens.                                                                  |
| Output | `closed`         | `void`                          | Emitted when the popover closes.                                                                 |

Public method:

- `close(reason?: string): void` - closes the active overlay with the supplied reason, defaulting to `"programmatic"`.

Projection slots:

- Default content projects into the scrollable popover body.
- Content marked `[dsPopoverHeaderMeta]` projects into the header beside the heading, such as a `ds-badge`.

Accessibility and keyboard behavior:

- The trigger is a `ds-icon-button` with `aria-haspopup="dialog"`, `aria-expanded`, and `aria-controls` pointing at the panel while open.
- The panel uses `role="dialog"`, `aria-labelledby` when `heading` is set, otherwise `aria-label` from `ariaLabel` or `"Popover"`.
- The popover opens as a non-modal anchored overlay with `placement` from the input, `zIndex: "dropdown"`, `interactive: true`, `closeOnEscape` from the input, `closeOnOutsidePointer: true`, `focusOnOpen: true`, and `restoreFocus: true`.
- Opening focuses the initial focus target in the panel; closing restores focus to the trigger when it is still connected.
- Escape and outside pointerdown close the popover through `DsOverlayService`.
- The close button closes with reason `"close"`.
- Setting `open` to false closes the overlay with reason `"programmatic"`, and component destruction closes it programmatically.
- The panel uses the raised surface, border, large radius, and medium shadow tokens, caps width and height to the viewport, and uses `100dvh` with a `vh` fallback for max-height.

### `[dsTooltip]`

`DsTooltip` is an attribute directive that shows a text tooltip for its host element through `DsOverlayService` and an internal `ds-tooltip-panel`.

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
- Supports `sm`, `md`, and `lg` density through `data-ds-density`, and uses shared focus, touch-target, transition, typography, and hover mixins.
- The preview is portaled to the document body, so it escapes overflow clipping inside narrow containers and grid cells.
