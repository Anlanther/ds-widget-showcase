# Design System Overlay Components

`@design-system/overlays` exports shared portal-based overlay infrastructure, anchored overlay components, modal dialogs and sheets, and snackbars.
See [design-system-components.md](../../ui/docs/design-system-components.md) for shared conventions and other design system packages.

| Document                                                                                                             | Covers                                                  |
| -------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| [design-system-components-overlays-menu-popover.md](./design-system-components-overlays-menu-popover.md)             | `ds-menu` and `ds-popover`.                             |
| [design-system-components-overlays-tooltip-hover-card.md](./design-system-components-overlays-tooltip-hover-card.md) | `[dsTooltip]`, `[dsHoverCard]`, and `ds-citation-chip`. |
| [design-system-components-overlays-dialogs.md](./design-system-components-overlays-dialogs.md)                       | `ds-dialog` and `ds-bottom-sheet`.                      |
| [design-system-components-overlays-snackbar.md](./design-system-components-overlays-snackbar.md)                     | `ds-snackbar` and `DsSnackbarService`.                  |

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

- `DsOverlayService` - `@Service()` root-provided service for portal mounting, positioning, dismissal, focus management, and scroll locking.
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

The internal panel components `DsSnackbarPanel` (selector `ds-snackbar-panel`), `DsTooltipPanel` (selector `ds-tooltip-panel`), and `DsHoverCardPanel` (selector `ds-hover-card-panel`) are not exported from `src/index.ts`.
The snackbar supporting types `DsSnackbarVariant`, `DsSnackbarPosition`, and `DsSnackbarDismissReason` are declared in `snackbar-panel.ts` and used in `DsSnackbar` and `DsSnackbarConfig` signatures but are not re-exported by `snackbar.ts` or `src/index.ts`.

## Shared overlay infrastructure

`DsOverlayService` mounts overlay content in a container appended to `document.body`, positions anchored overlays next to an anchor element, manages a stacking order, and coordinates dismissal and focus.
Every overlay component in this package uses this service for portal mounting and dismissal.

Implementation modules live under `libs/design-system/overlays/src/lib/overlay/`: `overlay.service.ts` owns the service facade, stack, and lifecycle, `overlay-ref.ts` owns per-overlay close, positioning, and focus, `overlay-container.ts` creates panes and resolves density, `overlay-scroll-lock.ts` owns reference-counted body scroll locking, `overlay-focus.ts` detects focusable elements and traps Tab focus, and `overlay-position.ts` computes anchored positions.

### Placement and z-index types

- `DsOverlayPlacement` - `"top" | "top-start" | "top-end" | "bottom" | "bottom-start" | "bottom-end" | "left" | "left-start" | "left-end" | "right" | "right-start" | "right-end"`.
- `DsOverlayZIndex` - `"dropdown" | "overlay" | "modal" | "toast"`.

### Option types and defaults

`DsOverlayBaseOptions` is extended by `DsOverlayTemplateOptions` (adds `template: TemplateRef<unknown>` and optional `context?: unknown`) and `DsOverlayComponentOptions<T>` (adds `component: Type<T>`, optional `inputs?: Readonly<Record<string, unknown>>`, and optional `setup?: (componentRef: ComponentRef<T>) => void`).
`resolveOverlayOptions(options)` fills defaults for the resolved options.

| Option                  | Type                          | Default behavior                                                                                                                                                                 |
| ----------------------- | ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `anchor`                | `HTMLElement \| null`         | `null`; omit for modal or viewport overlays.                                                                                                                                     |
| `placement`             | `DsOverlayPlacement`          | `"bottom-start"`; flips to the opposite side when the preferred side does not fit.                                                                                               |
| `offset`                | `number`                      | `0`; when not greater than `0`, positioning reads `--ds-space-2` with an `8` pixel fallback.                                                                                     |
| `modal`                 | `boolean`                     | `false`.                                                                                                                                                                         |
| `interactive`           | `boolean`                     | `true`; when `false`, the overlay pane uses `pointer-events: none`.                                                                                                              |
| `lockScroll`            | `boolean`                     | Defaults to `modal`; locks `document.body` overflow while open.                                                                                                                  |
| `trapFocus`             | `boolean`                     | Defaults to `modal`; keeps Tab focus inside the top overlay.                                                                                                                     |
| `focusOnOpen`           | `boolean`                     | Defaults to `modal`; focuses the initial focus target when opened.                                                                                                               |
| `restoreFocus`          | `boolean`                     | `true`; restores focus to the previously focused element when closed.                                                                                                            |
| `closeOnEscape`         | `boolean`                     | `true`; closes the top overlay on Escape.                                                                                                                                        |
| `closeOnOutsidePointer` | `boolean`                     | `Boolean(anchor) && !modal`; closes on pointerdown outside the overlay and its anchor.                                                                                           |
| `matchAnchorWidth`      | `boolean`                     | `false`; sets the overlay `min-width` to the anchor width.                                                                                                                       |
| `zIndex`                | `DsOverlayZIndex`             | `"modal"` when `modal`, otherwise `"dropdown"` when anchored, otherwise `"overlay"`; default dropdown or overlay layers are promoted to `"modal"` while a modal overlay is open. |
| `density`               | `string \| null`              | Omitted; inferred from the closest `[data-ds-density]` ancestor of the anchor or active element, then the document element.                                                      |
| `beforeClose`           | `(reason: string) => boolean` | Optional guard called with the close reason on every close attempt, including programmatic closes; return `false` to keep the overlay open.                                      |
| `onClose`               | `(reason: string) => void`    | Optional callback invoked after the overlay closes.                                                                                                                              |

### `DsOverlayService`

`DsOverlayService` is a `@Service()` root-provided service and exposes two public methods.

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
`close()` is idempotent and defaults to reason `"programmatic"`; it runs `beforeClose` when configured, runs cleanup callbacks in reverse order, removes the overlay from the stack, destroys the view, removes the element, restores focus when allowed, and calls `onClose(reason)`.

The service tracks open overlays in a stack and only the topmost overlay receives document-level keyboard and outside-pointer handling.
Escape with `closeOnEscape` enabled calls `preventDefault()`, stops propagation, and closes with reason `"escape"`.
With `closeOnOutsidePointer` enabled, pointerdown outside both the overlay element and its anchor closes with reason `"outside"`.
When `trapFocus` is enabled, Tab and Shift+Tab cycle through focusable elements inside the top overlay; if no focusable element exists, Tab is prevented.

`focusInitial()` focuses the first element matching `[autofocus]` or `[data-ds-overlay-focus]`, falling back to the first focusable element.
Focusable detection matches links, enabled buttons, inputs, selects, textareas, `contenteditable="true"` elements, and elements with non-negative `tabindex`, excluding disabled, `aria-hidden="true"`, inert, hidden, or unrendered elements.
When `restoreFocus` is enabled, focus returns to the previously focused element only if it is still connected and the current focus is on the body or inside the closing overlay.

Scroll locking is reference-counted across overlays and restores the previous `document.body.style.overflow` when the last locked overlay closes.
When the service's injector is destroyed, all open overlays are closed in reverse order and document listeners are removed.
The service listens for document `keydown` and `pointerdown` in the capture phase while at least one overlay is open and removes the listeners when the stack empties.
