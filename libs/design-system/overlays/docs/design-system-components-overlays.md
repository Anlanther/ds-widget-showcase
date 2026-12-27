# Design System Overlay Components

These are the components, directives, and services exported by `@design-system/overlays` for menus, dialogs, bottom sheets, snackbars, tooltips, and shared portal-based overlay infrastructure.
See [design-system-components.md](../../ui/docs/design-system-components.md) for shared conventions and other design system packages.

## Exported symbols

The following symbols are exported from `libs/design-system/overlays/src/index.ts`.

### Components and directives

- `DsMenu` - selector `ds-menu`.
- `DsMenuHeader` - attribute directive selector `[dsMenuHeader]`.
- `DsDialog` - selector `ds-dialog`.
- `DsDialogFooter` - attribute directive selector `[dsDialogFooter]`.
- `DsDialogHeaderAction` - attribute directive selector `[dsDialogHeaderAction]`.
- `DsBottomSheet` - selector `ds-bottom-sheet`.
- `DsBottomSheetFooter` - attribute directive selector `[dsBottomSheetFooter]`.
- `DsBottomSheetHeaderAction` - attribute directive selector `[dsBottomSheetHeaderAction]`.
- `DsSnackbar` - selector `ds-snackbar`.
- `DsTooltip` - attribute directive selector `[dsTooltip]`.

### Services

- `DsOverlayService` - root-provided service for portal mounting, positioning, dismissal, focus management, and scroll locking.
- `DsSnackbarService` - root-provided service for imperative snackbar notifications.

### Supporting types and helpers

- Overlay core: `DsOverlayPlacement`, `DsOverlayZIndex`, `DsOverlayBaseOptions`, `DsOverlayTemplateOptions`, `DsOverlayComponentOptions`, `DsOverlayRef`, `ResolvedOverlayOptions`, and the `resolveOverlayOptions` function.
- Menu: `DsMenuPlacement`, `DsMenuSelectionMode`, `DsMenuItem`.
- Dialog: `DsDialogRole`, `DsDialogDismissReason`, `DsDialogSize`, `DsDialogPosition`.
- Bottom sheet: `DsBottomSheetDismissReason`.
- Snackbar service: `DsSnackbarConfig`, `DsSnackbarRef`.
- Tooltip: `DsTooltipPosition`.

```ts
import { DsMenu, DsMenuItem } from "@design-system/overlays";
import { DsOverlayService, DsSnackbarService } from "@design-system/overlays";
```

The internal panel components `DsSnackbarPanel` (selector `ds-snackbar-panel`) and `DsTooltipPanel` (selector `ds-tooltip-panel`) are not exported from `src/index.ts`.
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

### `ds-dialog`

`DsDialog` opens modal dialog content through `DsOverlayService` when its `open` state is true.

Supporting types and projection directives:

- `DsDialogRole` - `"dialog" | "alertdialog"`.
- `DsDialogDismissReason` - `"backdrop" | "close" | "escape" | "outside" | "programmatic"`.
- `DsDialogSize` - `{ readonly width: number; readonly height: number }`.
- `DsDialogPosition` - `{ readonly left: number; readonly top: number }`.
- `DsDialogFooter` - projects footer content selected by `[dsDialogFooter]`.
- `DsDialogHeaderAction` - projects header action content selected by `[dsDialogHeaderAction]`.

| Kind   | Name                | Type                    | Notes                                                                                                                                                 |
| ------ | ------------------- | ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Input  | `open`              | `boolean` (two-way)     | Default `false`; supports `[(open)]` and opens or closes the overlay.                                                                                 |
| Input  | `heading`           | `string \| undefined`   | Optional heading used as the accessible name via `aria-labelledby`.                                                                                   |
| Input  | `description`       | `string \| undefined`   | Optional description linked with `aria-describedby`.                                                                                                  |
| Input  | `size`              | `DsSize \| undefined`   | Sets density for the host and overlay; inherits when omitted.                                                                                         |
| Input  | `maxWidth`          | `string \| undefined`   | Optional CSS `max-width` applied to the dialog surface through `--ds-dialog-max-width`.                                                               |
| Input  | `role`              | `DsDialogRole`          | Default `"dialog"`; applied as the dialog role.                                                                                                       |
| Input  | `showClose`         | `boolean`               | Default `true`; renders the header close button.                                                                                                      |
| Input  | `closeLabel`        | `string`                | Default `"Close dialog"`; accessible label for the close button.                                                                                      |
| Input  | `closeOnBackdrop`   | `boolean`               | Default `true`; allows backdrop clicks to dismiss with reason `"backdrop"`.                                                                           |
| Input  | `closeOnEscape`     | `boolean`               | Default `true`; passed to the overlay's `closeOnEscape` option.                                                                                       |
| Input  | `ariaLabel`         | `string \| undefined`   | Fallback accessible name when no `heading` is provided; defaults to `"Dialog"` in the template.                                                       |
| Input  | `resizable`         | `boolean`               | Default `false`; enables edge and corner resize handles above `sm`.                                                                                   |
| Input  | `maximizable`       | `boolean`               | Default `false`; renders the header maximize toggle above `sm`.                                                                                       |
| Input  | `initialWidth`      | `number \| undefined`   | Optional initial dialog width in pixels; ignored as a bottom sheet below `sm`.                                                                        |
| Input  | `initialHeight`     | `number \| undefined`   | Optional initial dialog height in pixels; ignored as a bottom sheet below `sm`.                                                                       |
| Input  | `minWidth`          | `number`                | Default `320`; minimum width during pointer and keyboard resize.                                                                                      |
| Input  | `minHeight`         | `number`                | Default `240`; minimum height during pointer and keyboard resize.                                                                                     |
| Input  | `fill`              | `boolean`               | Default `false`; gives the body a full-height flex layout with zero padding and no body scroll.                                                       |
| Input  | `frameless`         | `boolean`               | Default `false`; hides the built-in header, window controls, and dialog surface so a host-owned window frame can supply them.                         |
| Input  | `movable`           | `boolean`               | Default `false`; enables pointer and keyboard movement from a host move handle above `sm` when not maximized.                                         |
| Input  | `beforeClose`       | `(reason) => boolean`   | Optional guard evaluated for user-initiated backdrop and Escape closes; return `false` to keep the dialog open. Programmatic closes bypass the guard. |
| Input  | `maximized`         | `boolean` (two-way)     | Default `false`; expands the dialog to the safe viewport area and remembers the restored size.                                                        |
| Input  | `maximizeLabel`     | `string`                | Default `"Maximize dialog"`; accessible label for the maximize button.                                                                                |
| Input  | `restoreLabel`      | `string`                | Default `"Restore dialog"`; accessible label for the restore button.                                                                                  |
| Input  | `resizeWidthLabel`  | `string`                | Default `"Resize dialog width"`; accessible label for the east resize separator.                                                                      |
| Input  | `resizeHeightLabel` | `string`                | Default `"Resize dialog height"`; accessible label for the south resize separator.                                                                    |
| Input  | `resizeCornerLabel` | `string`                | Default `"Resize dialog width and height"`; accessible label for the corner separator.                                                                |
| Output | `closed`            | `void`                  | Emitted after the overlay closes.                                                                                                                     |
| Output | `dismissed`         | `DsDialogDismissReason` | Emitted with the overlay close reason after the overlay closes.                                                                                       |
| Output | `resized`           | `DsDialogSize`          | Emitted after a pointer or keyboard resize gesture commits.                                                                                           |

Public methods:

- `close(reason: DsDialogDismissReason = "programmatic"): void` - closes the active overlay with the supplied reason.

Projection slots:

- Default content projects into the dialog body.
- Content marked `[dsDialogHeaderAction]` projects into the header actions before the close button.
- Content marked `[dsDialogFooter]` projects into the footer, which renders only when a footer directive content child exists.

Accessibility and keyboard behavior:

- The dialog is opened as a modal overlay with `zIndex: "modal"`, `closeOnEscape` from the input, and `closeOnOutsidePointer: false`.
- The dialog surface sets `aria-modal="true"`, `tabindex="-1"`, and `data-ds-overlay-focus`, so initial focus targets the dialog surface.
- The surface uses `role` from input, `aria-labelledby` when `heading` is set, otherwise `aria-label` from `ariaLabel` or `"Dialog"`, and `aria-describedby` when `description` is set.
- The backdrop is `aria-hidden="true"` and clicking it dismisses with reason `"backdrop"` only when `closeOnBackdrop` is true.
- The close button dismisses with reason `"close"`.
- Modal defaults from the overlay service trap Tab focus, lock body scroll, and restore focus on close.
- Above `sm`, `resizable` dialogs show east, south, and corner separators with pointer capture, pointer move, up, and cancel handling, viewport clamping, and minimum dimensions.
- Resize separators use `role="separator"`, accessible names, orientation, minimum, maximum, and current values, and arrow-key resizing with `Home` and `End`; handles keep coarse-pointer hit areas and token-driven focus rings.
- Resizing pins the dialog to its current viewport position so handles track the pointer, and `maximized` expands to the safe viewport area while restoring the remembered size and hiding resize handles.
- `movable` starts movement from a host-provided move handle through `startMove()`, clamps the dialog inside the viewport, and disables movement while compact or maximized.
- `frameless` hides the built-in header and surface so a host-owned window frame can provide the visible dialog chrome while `ds-dialog` keeps overlay geometry, resize handles, backdrop, focus, and modal behavior.
- `beforeClose` lets the host intercept user-initiated backdrop and Escape dismissal for confirmation flows without blocking programmatic close.
- `fill` removes body padding and scroll so an embedded widget or host-owned window frame can fill the dialog body with its own internal scrolling.
- Below the `sm` breakpoint the dialog presents as a full-width bottom sheet with `dvh` max-height, internal scrolling, safe-area footer padding, and reduced-motion support.
- Below `sm`, resize, maximize, and move behavior is disabled, explicit dialog dimensions are ignored, and pointer and keyboard resize behavior is disabled.
- Setting `open` to false closes the overlay with reason `"programmatic"`, and component destruction also closes it programmatically.

### `ds-bottom-sheet`

`DsBottomSheet` opens a modal bottom-sheet panel through `DsOverlayService` when its `open` state is true.

Supporting types and projection directives:

- `DsBottomSheetDismissReason` - `"backdrop" | "close" | "escape" | "outside" | "programmatic"`.
- `DsBottomSheetFooter` - projects footer content selected by `[dsBottomSheetFooter]`.
- `DsBottomSheetHeaderAction` - projects header action content selected by `[dsBottomSheetHeaderAction]`.

| Kind   | Name              | Type                         | Notes                                                                                          |
| ------ | ----------------- | ---------------------------- | ---------------------------------------------------------------------------------------------- |
| Input  | `open`            | `boolean` (two-way)          | Default `false`; supports `[(open)]` and opens or closes the overlay.                          |
| Input  | `heading`         | `string \| undefined`        | Optional heading used as the accessible name via `aria-labelledby`.                            |
| Input  | `subheading`      | `string \| undefined`        | Optional subheading linked with `aria-describedby`.                                            |
| Input  | `size`            | `DsSize \| undefined`        | Sets density for the host and overlay; inherits when omitted.                                  |
| Input  | `showHandle`      | `boolean`                    | Default `true`; renders a decorative `aria-hidden` handle.                                     |
| Input  | `showClose`       | `boolean`                    | Default `true`; renders the header close button.                                               |
| Input  | `closeLabel`      | `string`                     | Default `"Close sheet"`; accessible label for the close button.                                |
| Input  | `closeOnBackdrop` | `boolean`                    | Default `true`; allows backdrop clicks to dismiss with reason `"backdrop"`.                    |
| Input  | `closeOnEscape`   | `boolean`                    | Default `true`; passed to the overlay's `closeOnEscape` option.                                |
| Input  | `ariaLabel`       | `string \| undefined`        | Fallback accessible name when no `heading` is provided; defaults to `"Panel"` in the template. |
| Input  | `maxHeight`       | `string \| undefined`        | Optional CSS `max-height` applied to the sheet surface.                                        |
| Output | `closed`          | `void`                       | Emitted after the overlay closes.                                                              |
| Output | `dismissed`       | `DsBottomSheetDismissReason` | Emitted with the overlay close reason after the overlay closes.                                |

Public methods:

- `close(reason: DsBottomSheetDismissReason = "programmatic"): void` - closes the active overlay with the supplied reason.

Projection slots:

- Default content projects into the sheet body.
- Content marked `[dsBottomSheetHeaderAction]` projects into the header actions before the close button.
- Content marked `[dsBottomSheetFooter]` projects into the footer, which renders only when a footer directive content child exists.

Accessibility and keyboard behavior:

- The sheet is opened as a modal overlay with `zIndex: "modal"`, `closeOnEscape` from the input, and `closeOnOutsidePointer: false`.
- The sheet surface sets `role="dialog"`, `aria-modal="true"`, `tabindex="-1"`, and `data-ds-overlay-focus`, so initial focus targets the sheet surface.
- The sheet uses a `dvh` max-height with a `vh` fallback and adds bottom safe-area padding.
- The surface uses `aria-labelledby` when `heading` is set, otherwise `aria-label` from `ariaLabel` or `"Panel"`, and `aria-describedby` when `subheading` is set.
- The backdrop is `aria-hidden="true"` and clicking it dismisses with reason `"backdrop"` only when `closeOnBackdrop` is true.
- The close button dismisses with reason `"close"`.
- Modal defaults from the overlay service trap Tab focus, lock body scroll, and restore focus on close.
- Setting `open` to false closes the overlay with reason `"programmatic"`, and component destruction also closes it programmatically.

### `ds-snackbar`

`DsSnackbar` renders a declarative snackbar notification through `DsOverlayService` and an internal `ds-snackbar-panel`.

Supporting types declared in `snackbar-panel.ts` (not re-exported from `src/index.ts`):

- `DsSnackbarVariant` - `"neutral" | "success" | "warning" | "danger" | "info"`.
- `DsSnackbarPosition` - `"top-start" | "top-center" | "top-end" | "bottom-start" | "bottom-center" | "bottom-end"`.
- `DsSnackbarDismissReason` - `"timeout" | "action" | "close" | "escape" | "outside" | "programmatic"`.

| Kind   | Name          | Type                                   | Notes                                                                                                |
| ------ | ------------- | -------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Input  | `open`        | `boolean` (two-way)                    | Default `false`; supports `[(open)]` and opens or closes the overlay.                                |
| Input  | `message`     | `string`                               | Default empty string; displayed as the notification text.                                            |
| Input  | `actionLabel` | `string \| undefined`                  | Optional action button label.                                                                        |
| Input  | `variant`     | `DsSnackbarVariant`                    | Default `"neutral"`.                                                                                 |
| Input  | `position`    | `DsSnackbarPosition`                   | Default `"bottom-center"`; applied as `data-position` on the panel.                                  |
| Input  | `duration`    | `number`                               | Default `4000` milliseconds; a value greater than `0` starts the auto-dismiss timer.                 |
| Input  | `dismissible` | `boolean`                              | Default `true`; renders the dismiss button when true.                                                |
| Input  | `closeLabel`  | `string`                               | Default `"Dismiss notification"`; accessible label for the dismiss button.                           |
| Input  | `ariaLive`    | `"polite" \| "assertive" \| undefined` | Default `undefined`; resolved to `"assertive"` for `"danger"` and `"warning"`, otherwise `"polite"`. |
| Input  | `size`        | `DsSize \| undefined`                  | Sets density for the host and overlay; inherits when omitted.                                        |
| Output | `action`      | `void`                                 | Emitted before the snackbar closes with reason `"action"` when the action is clicked.                |
| Output | `dismissed`   | `DsSnackbarDismissReason`              | Emitted with the overlay close reason after the overlay closes.                                      |
| Output | `closed`      | `void`                                 | Emitted after the overlay closes.                                                                    |

Public methods:

- `close(reason: DsSnackbarDismissReason = "programmatic"): void` - clears the dismiss timer and closes the active overlay with the supplied reason.

Projection slots: none; the component renders the internal `ds-snackbar-panel` with the configured inputs.

Accessibility and keyboard behavior:

- The snackbar opens as a non-modal `zIndex: "toast"` overlay with `interactive: true`, no scroll lock, no focus trap, no focus on open, no focus restore, `closeOnEscape: true`, and `closeOnOutsidePointer: false`.
- The internal panel host sets `role="alert"` when `ariaLive` resolves to `"assertive"`, otherwise `role="status"`, and applies `aria-live`.
- The panel maps variants to icons: `"success"` uses `check`, `"warning"` and `"danger"` use `alert-triangle`, `"info"` uses `info`, and the default uses `bell`; the icon is `aria-hidden="true"`.
- The optional action is a native button, and the optional dismiss control is a native button with `aria-label` from `closeLabel`.
- Bottom-anchored snackbar positions offset with `env(safe-area-inset-bottom)`, and top-anchored positions offset with `env(safe-area-inset-top)`, through the shared safe-area helpers.
- Escape closes the top overlay with reason `"escape"` through `DsOverlayService`.
- The auto-dismiss timer closes the overlay with reason `"timeout"` when `duration` is greater than `0`.
- When the action is clicked, the component emits `action` and closes with reason `"action"`.
- When the dismiss button is clicked, the component closes with reason `"close"`.
- Closing via any path sets `open` to false if needed and emits `dismissed` then `closed`.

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

## Services

### `DsSnackbarService`

`DsSnackbarService` is `@Injectable({ providedIn: "root" })` and opens snackbars imperatively using `DsOverlayService` and the internal `DsSnackbarPanel`.

`DsSnackbarRef` has a single method: `dismiss(): void`.
`DsSnackbarConfig` accepts optional `actionLabel?: string`, `variant?: DsSnackbarVariant`, `duration?: number`, `position?: DsSnackbarPosition`, `dismissible?: boolean`, `closeLabel?: string`, `ariaLive?: "polite" | "assertive"`, `size?: DsSize`, `onAction?: () => void`, and `onDismiss?: (reason: DsSnackbarDismissReason) => void`.

| Method                                                 | Returns         | Behavior                                                                                                                                                                                          |
| ------------------------------------------------------ | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `show(message: string, config: DsSnackbarConfig = {})` | `DsSnackbarRef` | Opens a `zIndex: "toast"` non-modal overlay with the panel inputs, starts a timeout when `duration` is greater than `0`, and returns a ref whose `dismiss()` closes with reason `"programmatic"`. |

Service behavior:

- Defaults are `variant: "neutral"`, `position: "bottom-center"`, `dismissible: true`, `closeLabel: "Dismiss notification"`, and `duration: 4000`.
- `ariaLive` defaults to `"assertive"` for `"danger"` and `"warning"` variants, otherwise `"polite"`.
- Overlay options use `interactive: true`, `lockScroll: false`, `trapFocus: false`, `focusOnOpen: false`, `restoreFocus: false`, `closeOnEscape: true`, and `closeOnOutsidePointer: false`.
- The overlay is opened with `density` set to `config.size ?? undefined`.
- Panel `action` emits call `config.onAction?.()` and then dismiss with reason `"action"`.
- Panel `dismiss` emits dismiss with reason `"close"`.
- On close, the service clears the timeout, unsubscribes panel subscriptions, and calls `config.onDismiss?.(reason)`.
- A `duration` of `0` or less creates a persistent notification with no auto-dismiss timer.
