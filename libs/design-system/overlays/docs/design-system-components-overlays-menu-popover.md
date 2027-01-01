# Design System Overlay Menu and Popover

These are the menu and popover components exported by `@design-system/overlays`.
Shared overlay infrastructure and the full export list live in [design-system-components-overlays.md](./design-system-components-overlays.md).
Dialog and bottom sheet components live in [design-system-components-overlays-dialogs.md](./design-system-components-overlays-dialogs.md), and tooltip, hover card, and citation chip components live in [design-system-components-overlays-tooltip-hover-card.md](./design-system-components-overlays-tooltip-hover-card.md).

## Components

### `ds-menu`

`DsMenu` renders an icon-button trigger and a menu panel portaled through `DsOverlayService` with optional heading, optional projected header content, separators, item metadata, and selection or toggle state.
The panel caps its minimum and maximum width to the viewport, caps its height with scrolling, and sizes items to the touch target minimum on coarse pointers.

#### When to use

- Use for a compact list of commands or single-choice options triggered from a button.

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

- The panel opens as a non-modal anchored overlay with `closeOnEscape: false` (Escape is handled by the panel), `closeOnOutsidePointer: true`, and no scroll lock, focus trap, focus on open, or focus restore.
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

#### When to use

- Use for contextual, click-triggered content such as details, small forms, or supplementary actions anchored to a trigger.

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
