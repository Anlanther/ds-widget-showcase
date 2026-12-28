# Design System Overlay Dialogs and Sheets

These are the dialog and bottom sheet components exported by `@design-system/overlays`.
Overlay infrastructure, export lists, menu, and tooltip behavior live in [design-system-components-overlays.md](./design-system-components-overlays.md), and snackbar components and services live in [design-system-components-overlays-snackbar.md](./design-system-components-overlays-snackbar.md).

## Components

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
