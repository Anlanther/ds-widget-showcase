# Design System Overlay Snackbar

These are the snackbar component and imperative service exported by `@design-system/overlays`.
Overlay infrastructure and export lists live in [design-system-components-overlays.md](./design-system-components-overlays.md), menus and popovers in [design-system-components-overlays-menu-popover.md](./design-system-components-overlays-menu-popover.md), tooltips, hover cards, and citation chips in [design-system-components-overlays-tooltip-hover-card.md](./design-system-components-overlays-tooltip-hover-card.md), and dialogs and bottom sheets in [design-system-components-overlays-dialogs.md](./design-system-components-overlays-dialogs.md).

## Components

### `ds-snackbar`

`DsSnackbar` renders a declarative snackbar notification through `DsOverlayService` and an internal `ds-snackbar-panel`.

#### When to use

- Use for transient feedback after an action, with an optional action such as Undo and optional auto-dismiss.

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

## Services

### `DsSnackbarService`

`DsSnackbarService` is `@Injectable({ providedIn: "root" })` and opens snackbars imperatively using `DsOverlayService` and the internal `DsSnackbarPanel`.

`DsSnackbarRef` has a single method: `dismiss(): void`.
`DsSnackbarConfig` accepts optional `actionLabel?: string`, `variant?: DsSnackbarVariant`, `duration?: number`, `position?: DsSnackbarPosition`, `dismissible?: boolean`, `closeLabel?: string`, `ariaLive?: "polite" | "assertive"`, `size?: DsSize`, `onAction?: () => void`, and `onDismiss?: (reason: DsSnackbarDismissReason) => void`.

#### When to use

- Use `DsSnackbarService` for imperative snackbars triggered from code; use `ds-snackbar` for declarative template-driven notifications.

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
