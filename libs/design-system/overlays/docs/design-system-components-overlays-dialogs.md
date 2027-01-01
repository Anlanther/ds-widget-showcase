# Design System Overlay Dialogs and Sheets

These are the dialog and bottom sheet components exported by `@design-system/overlays`.
Shared overlay infrastructure and the export list live in [design-system-components-overlays.md](./design-system-components-overlays.md).
The other overlay component docs are [design-system-components-overlays-menu-popover.md](./design-system-components-overlays-menu-popover.md), [design-system-components-overlays-tooltip-hover-card.md](./design-system-components-overlays-tooltip-hover-card.md), and [design-system-components-overlays-snackbar.md](./design-system-components-overlays-snackbar.md).
See [design-system-components.md](../../ui/docs/design-system-components.md) for shared conventions and other design system packages.

## Components

### `ds-dialog`

`DsDialog` opens modal dialog content through `DsOverlayService` when its `open` state is true.

#### When to use

- Use for focused modal tasks, confirmations, forms, and detail views that block background interaction.

Supporting types and projection directives:

- `DsDialogRole` - `"dialog" | "alertdialog"`.
- `DsDialogDismissReason` - `"backdrop" | "close" | "escape" | "outside" | "programmatic"`.
- `DsDialogSize` - `{ readonly width: number; readonly height: number }`.
- `DsDialogPosition` - `{ readonly left: number; readonly top: number }`.
- `DsDialogFooter` - projects footer content selected by `[dsDialogFooter]`.
- `DsDialogHeaderAction` - projects header action content selected by `[dsDialogHeaderAction]`.

| Kind   | Name                | Type                    | Notes                                                          |
| ------ | ------------------- | ----------------------- | -------------------------------------------------------------- |
| Input  | `open`              | `boolean` (two-way)     | Default `false`; supports `[(open)]`.                          |
| Input  | `heading`           | `string \| undefined`   | Optional; accessible name via `aria-labelledby`.               |
| Input  | `description`       | `string \| undefined`   | Optional; linked with `aria-describedby`.                      |
| Input  | `size`              | `DsSize \| undefined`   | Sets density for host and overlay; inherits when omitted.      |
| Input  | `maxWidth`          | `string \| undefined`   | Optional CSS `max-width` via `--ds-dialog-max-width`.          |
| Input  | `role`              | `DsDialogRole`          | Default `"dialog"`; applied as the dialog role.                |
| Input  | `showClose`         | `boolean`               | Default `true`; renders the header close button.               |
| Input  | `closeLabel`        | `string`                | Default `"Close dialog"`; close button accessible label.       |
| Input  | `closeOnBackdrop`   | `boolean`               | Default `true`; backdrop dismisses with reason `"backdrop"`.   |
| Input  | `closeOnEscape`     | `boolean`               | Default `true`; passed as overlay `closeOnEscape`.             |
| Input  | `ariaLabel`         | `string \| undefined`   | Fallback name without `heading`; template default `"Dialog"`.  |
| Input  | `resizable`         | `boolean`               | Default `false`; resize handles above `sm`.                    |
| Input  | `maximizable`       | `boolean`               | Default `false`; header maximize toggle above `sm`.            |
| Input  | `initialWidth`      | `number \| undefined`   | Optional initial width in pixels; ignored below `sm`.          |
| Input  | `initialHeight`     | `number \| undefined`   | Optional initial height in pixels; ignored below `sm`.         |
| Input  | `minWidth`          | `number`                | Default `320`; minimum width during resize.                    |
| Input  | `minHeight`         | `number`                | Default `240`; minimum height during resize.                   |
| Input  | `fill`              | `boolean`               | Default `false`; full-height flex body, no padding or scroll.  |
| Input  | `frameless`         | `boolean`               | Default `false`; hides header, controls, and surface chrome.   |
| Input  | `movable`           | `boolean`               | Default `false`; drag from a host move handle above `sm`.      |
| Input  | `beforeClose`       | `(reason) => boolean`   | Optional guard for user closes; `false` keeps it open.         |
| Input  | `maximized`         | `boolean` (two-way)     | Default `false`; expands to safe viewport area, restores size. |
| Input  | `maximizeLabel`     | `string`                | Default `"Maximize dialog"`; maximize button label.            |
| Input  | `restoreLabel`      | `string`                | Default `"Restore dialog"`; restore button label.              |
| Input  | `resizeWidthLabel`  | `string`                | Default `"Resize dialog width"`; east separator label.         |
| Input  | `resizeHeightLabel` | `string`                | Default `"Resize dialog height"`; south separator label.       |
| Input  | `resizeCornerLabel` | `string`                | Default `"Resize dialog width and height"`; corner label.      |
| Output | `closed`            | `void`                  | Emitted after the overlay closes.                              |
| Output | `dismissed`         | `DsDialogDismissReason` | Emitted with the overlay close reason after it closes.         |
| Output | `resized`           | `DsDialogSize`          | Emitted after a pointer or keyboard resize commits.            |

Public methods:

- `close(reason: DsDialogDismissReason = "programmatic"): void` - closes the active overlay with the supplied reason.
- `startMove(event: PointerEvent): void` - starts pointer movement for a host-owned move handle; ignores non-primary or non-left-button events and does nothing when movement is unavailable.

Projection slots:

- Default content projects into the dialog body.
- Content marked `[dsDialogHeaderAction]` projects into the header actions before the close button.
- Content marked `[dsDialogFooter]` projects into the footer, which renders only when a footer directive content child exists.

Accessibility and keyboard behavior:

- The dialog opens as a modal overlay with `zIndex: "modal"`, `closeOnEscape` from the input, and `closeOnOutsidePointer: false`; the overlay service traps Tab focus, locks body scroll, and restores focus on close.
- The surface sets `role` from input, `aria-modal="true"`, `tabindex="-1"`, and `data-ds-overlay-focus`, so initial focus targets the surface.
- `aria-labelledby` links `heading` unless `frameless`; otherwise `aria-label` uses `ariaLabel` or `"Dialog"`. `aria-describedby` links `description` when set.
- With `frameless` and a `heading`, the surface has no accessible name, so the host frame must supply it.
- The `aria-hidden` backdrop dismisses with reason `"backdrop"` only when `closeOnBackdrop` is true; the close button dismisses with reason `"close"`.
- Above `sm`, `resizable` dialogs show east, south, and corner `role="separator"` handles with accessible names, orientation, minimum, maximum, and current values, pointer capture, viewport clamping, and minimum dimensions.
- Arrow keys resize by 16 pixels, Shift plus arrow by 48 pixels, and Home and End jump to the minimum or maximum size.
- Resizing pins the dialog at its current viewport position so handles track the pointer.
- `maximized` expands to the safe viewport area, hides resize handles, and disables movement; restoring clears the explicit position and returns to the remembered size, and closing resets `maximized` to false.
- `movable` starts dragging from a host move handle through `startMove()`, pins the position, clamps movement inside the viewport, and is disabled when compact or maximized.
- `frameless` hides the built-in header and surface while `ds-dialog` keeps overlay geometry, resize handles, backdrop, focus, and modal behavior.
- `fill` removes body padding and scroll so an embedded widget or host-owned window frame provides its own scrolling.
- Below `sm`, the dialog becomes a full-width bottom sheet with internal scrolling, `dvh` max-height with a `vh` fallback, safe-area footer padding, and reduced-motion support; resize, maximize, move, resize handles, and explicit dimensions are disabled.
- `beforeClose` lets the host intercept user-initiated backdrop and Escape dismissal without blocking programmatic close.
- Setting `open` to false closes the overlay with reason `"programmatic"`, and component destruction also closes it programmatically.

### `ds-bottom-sheet`

`DsBottomSheet` opens a modal bottom-sheet panel through `DsOverlayService` when its `open` state is true.

#### When to use

- Use for mobile-friendly modal tasks, filters, or selection panels that should present as a bottom sheet at all viewport sizes.

Supporting types and projection directives:

- `DsBottomSheetDismissReason` - `"backdrop" | "close" | "escape" | "outside" | "programmatic"`.
- `DsBottomSheetFooter` - projects footer content selected by `[dsBottomSheetFooter]`.
- `DsBottomSheetHeaderAction` - projects header action content selected by `[dsBottomSheetHeaderAction]`.

| Kind   | Name              | Type                         | Notes                                                        |
| ------ | ----------------- | ---------------------------- | ------------------------------------------------------------ |
| Input  | `open`            | `boolean` (two-way)          | Default `false`; supports `[(open)]`.                        |
| Input  | `heading`         | `string \| undefined`        | Optional; accessible name via `aria-labelledby`.             |
| Input  | `subheading`      | `string \| undefined`        | Optional; linked with `aria-describedby`.                    |
| Input  | `size`            | `DsSize \| undefined`        | Sets density for host and overlay; inherits when omitted.    |
| Input  | `showHandle`      | `boolean`                    | Default `true`; decorative `aria-hidden` handle.             |
| Input  | `showClose`       | `boolean`                    | Default `true`; renders the header close button.             |
| Input  | `closeLabel`      | `string`                     | Default `"Close sheet"`; close button accessible label.      |
| Input  | `closeOnBackdrop` | `boolean`                    | Default `true`; backdrop dismisses with reason `"backdrop"`. |
| Input  | `closeOnEscape`   | `boolean`                    | Default `true`; passed as overlay `closeOnEscape`.           |
| Input  | `ariaLabel`       | `string \| undefined`        | Fallback name without `heading`; template default `"Panel"`. |
| Input  | `maxHeight`       | `string \| undefined`        | Optional CSS `max-height` applied to the sheet surface.      |
| Output | `closed`          | `void`                       | Emitted after the overlay closes.                            |
| Output | `dismissed`       | `DsBottomSheetDismissReason` | Emitted with the overlay close reason after it closes.       |

Public method:

- `close(reason: DsBottomSheetDismissReason = "programmatic"): void` - closes the active overlay with the supplied reason.

Projection slots:

- Default content projects into the sheet body.
- Content marked `[dsBottomSheetHeaderAction]` projects into the header actions before the close button.
- Content marked `[dsBottomSheetFooter]` projects into the footer, which renders only when a footer directive content child exists.

Accessibility and keyboard behavior:

- The sheet opens as a modal overlay with `zIndex: "modal"`, `closeOnEscape` from the input, and `closeOnOutsidePointer: false`; the overlay service traps Tab focus, locks body scroll, and restores focus on close.
- The surface sets `role="dialog"`, `aria-modal="true"`, `tabindex="-1"`, and `data-ds-overlay-focus`, so initial focus targets the sheet surface.
- The surface uses `aria-labelledby` when `heading` is set, otherwise `aria-label` from `ariaLabel` or `"Panel"`, and `aria-describedby` when `subheading` is set.
- The sheet caps max-height at `min(90dvh, 24 * --ds-size-base)` with a `90vh` fallback, can be overridden by `maxHeight`, and adds bottom safe-area padding.
- The `aria-hidden` backdrop dismisses with reason `"backdrop"` only when `closeOnBackdrop` is true; the close button dismisses with reason `"close"`.
- Setting `open` to false closes the overlay with reason `"programmatic"`, and component destruction also closes it programmatically.
