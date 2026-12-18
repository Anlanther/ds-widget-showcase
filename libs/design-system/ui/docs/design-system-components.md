# Design System Components

Every component is standalone, uses the default `OnPush` change detection, uses signal inputs and outputs, and is split into `.ts`, `.html`, and `.scss` files.
Components consume semantic token CSS custom properties and must render correctly with every token library exposed by `@design-system/tokens`.
Components are previewed through colocated `.stories.ts` files in Storybook.
Templates and styles use `templateUrl` and `styleUrl` paths relative to the component TypeScript file.

## Packages

`@design-system/ui` exports the provider, service, density directive, token and icon re-exports, and the foundational components documented on this page:

- `ds-icon`
- `ds-spinner`
- `ds-button`
- `ds-icon-button`
- `ds-badge`
- `ds-avatar`
- `ds-card`
- `ds-progress`
- `ds-ripple`

Other component families live in separate design system packages so teams can own, build, and release them independently:

| Package                     | Contents                                                                                                                                                   | Documentation                                                                                          |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `@design-system/navigation` | `ds-tabs`, `ds-tab-bar`, `ds-nav-list`, `ds-list`, `ds-list-item`, `ds-stepper`, `ds-step`                                                                 | [design-system-components-navigation.md](../../navigation/docs/design-system-components-navigation.md) |
| `@design-system/forms`      | `ds-input`, `ds-toggle`, `ds-checkbox`, `ds-radio-group`, `ds-button-toggle-group`, `ds-chip`, `ds-chip-list`, `ds-slider`, `ds-select`, `ds-autocomplete` | [design-system-components-forms.md](../../forms/docs/design-system-components-forms.md)                |
| `@design-system/overlays`   | `ds-menu`, `ds-dialog`, `ds-bottom-sheet`, `ds-snackbar`, `[dsTooltip]`, `DsOverlayService`, `DsSnackbarService`                                           | [design-system-components-overlays.md](../../overlays/docs/design-system-components-overlays.md)       |
| `@design-system/layout`     | `ds-divider`, `ds-toolbar`, `ds-grid-list`, `ds-grid-tile`, `ds-sidenav`, `ds-sidenav-container`                                                           | [design-system-components-layout.md](../../layout/docs/design-system-components-layout.md)             |
| `@design-system/data`       | `ds-sort-header`, `ds-table`, `[dsTableCell]`, `ds-paginator`                                                                                              | [design-system-components-data.md](../../data/docs/design-system-components-data.md)                   |
| `@design-system/disclosure` | `ds-accordion`, `ds-expansion-panel`                                                                                                                       | [design-system-components-disclosure.md](../../disclosure/docs/design-system-components-disclosure.md) |
| `@design-system/pickers`    | `ds-datepicker`, `ds-timepicker`                                                                                                                           | [design-system-components-pickers.md](../../pickers/docs/design-system-components-pickers.md)          |

```ts
import { DsButton, DsCard } from "@design-system/ui";
import { DsInput, DsToggle } from "@design-system/forms";
import { DsDivider, DsToolbar } from "@design-system/layout";
import { DsMenu, DsMenuItem } from "@design-system/overlays";
import { DsTable, DsPaginator } from "@design-system/data";
import { DsAccordion } from "@design-system/disclosure";
import { DsDatepicker } from "@design-system/pickers";
```

Components that accept `size` inherit the surrounding density when it is omitted.
Explicit `size="sm" | "md" | "lg"` values apply a local density scale for that component.

## Components

### `ds-icon`

Registry-driven SVG icon from `@design-system/icons`.

| Kind  | Name          | Type                             | Notes                                                  |
| ----- | ------------- | -------------------------------- | ------------------------------------------------------ |
| Input | `name`        | `string` (required)              | Icon registry key.                                     |
| Input | `size`        | `DsIconSize \| number \| string` | `xs`, `sm`, `md`, `lg`, `xl`, pixels, or CSS length.   |
| Input | `label`       | `string`                         | Provides an accessible label instead of `aria-hidden`. |
| Input | `color`       | `string`                         | CSS colour value; inherits by default.                 |
| Input | `strokeWidth` | `number`                         | Default `1.75`.                                        |

Unknown icon names warn once in development and render the fallback icon.

### `ds-spinner`

| Kind  | Name    | Type                             | Notes                                                            |
| ----- | ------- | -------------------------------- | ---------------------------------------------------------------- |
| Input | `size`  | `DsIconSize \| number \| string` | Defaults to the medium icon size token.                          |
| Input | `label` | `string`                         | Default `Loading`; exposed as `aria-label` with `role="status"`. |

The spinner slows its animation under `prefers-reduced-motion: reduce`.

### `ds-button`

| Kind   | Name           | Type                                                 | Notes                                                      |
| ------ | -------------- | ---------------------------------------------------- | ---------------------------------------------------------- |
| Input  | `variant`      | `primary \| secondary \| outline \| ghost \| danger` | Default `primary`.                                         |
| Input  | `size`         | `DsSize`                                             | Inherits surrounding density when omitted.                 |
| Input  | `type`         | `button \| submit \| reset`                          | Default `button`.                                          |
| Input  | `disabled`     | `boolean`                                            | Default `false`.                                           |
| Input  | `loading`      | `boolean`                                            | Default `false`; shows a spinner and disables interaction. |
| Input  | `iconStart`    | `string`                                             | Icon name shown before the label.                          |
| Input  | `iconEnd`      | `string`                                             | Icon name shown after the label.                           |
| Input  | `fullWidth`    | `boolean`                                            | Stretches the button to fill its container.                |
| Input  | `ariaLabel`    | `string`                                             | Use when the button has no visible text.                   |
| Input  | `pressed`      | `boolean`                                            | Sets `aria-pressed` for toggle buttons.                    |
| Input  | `loadingLabel` | `string`                                             | Default `Loading`; used by the loading spinner.            |
| Output | `clicked`      | `MouseEvent`                                         | Emitted only when not disabled or loading.                 |
| Output | `focused`      | `FocusEvent`                                         | Emitted on focus.                                          |
| Output | `blurred`      | `FocusEvent`                                         | Emitted on blur.                                           |

### `ds-icon-button`

| Kind   | Name           | Type                                        | Notes                                                |
| ------ | -------------- | ------------------------------------------- | ---------------------------------------------------- |
| Input  | `icon`         | `string` (required)                         | Icon name.                                           |
| Input  | `label`        | `string` (required)                         | Accessible button label.                             |
| Input  | `variant`      | `DsButtonVariant`                           | Default `ghost`.                                     |
| Input  | `shape`        | `circle \| square`                          | Default `circle`.                                    |
| Input  | `size`         | `DsSize`                                    | Inherits surrounding density when omitted.           |
| Input  | `type`         | `button \| submit \| reset`                 | Default `button`.                                    |
| Input  | `disabled`     | `boolean`                                   | Default `false`.                                     |
| Input  | `loading`      | `boolean`                                   | Shows a spinner and disables interaction.            |
| Input  | `pressed`      | `boolean`                                   | Sets `aria-pressed` for toggle buttons.              |
| Input  | `badge`        | `string \| number`                          | Displays a small visual badge.                       |
| Input  | `loadingLabel` | `string`                                    | Default `Loading`.                                   |
| Input  | `hasPopup`     | `menu \| listbox \| tree \| grid \| dialog` | Sets `aria-haspopup`.                                |
| Input  | `expanded`     | `boolean`                                   | Sets `aria-expanded`.                                |
| Input  | `controls`     | `string`                                    | Sets `aria-controls` with the controlled element id. |
| Output | `clicked`      | `MouseEvent`                                | Emitted only when not disabled or loading.           |
| Output | `focused`      | `FocusEvent`                                | Emitted on focus.                                    |
| Output | `blurred`      | `FocusEvent`                                | Emitted on blur.                                     |

`DsIconButton` also exposes a `focus()` method for returning focus programmatically.

### `ds-badge`

| Kind   | Name          | Type                                                                    | Notes                                                     |
| ------ | ------------- | ----------------------------------------------------------------------- | --------------------------------------------------------- |
| Input  | `variant`     | `neutral \| primary \| success \| warning \| danger \| info \| outline` | Default `neutral`.                                        |
| Input  | `size`        | `DsSize`                                                                | Inherits surrounding density when omitted.                |
| Input  | `icon`        | `string`                                                                | Optional leading icon.                                    |
| Input  | `dot`         | `boolean`                                                               | Shows a leading status dot.                               |
| Input  | `pill`        | `boolean`                                                               | Default `true`; `false` uses the small radius.            |
| Input  | `label`       | `string`                                                                | Optional text alternative to content projection.          |
| Input  | `removable`   | `boolean`                                                               | Shows a remove button.                                    |
| Input  | `removeLabel` | `string`                                                                | Default `Remove`; accessible label for the remove button. |
| Output | `removed`     | `MouseEvent`                                                            | Emitted when the remove button is activated.              |

### `ds-avatar`

| Kind  | Name        | Type                                                                   | Notes                                                            |
| ----- | ----------- | ---------------------------------------------------------------------- | ---------------------------------------------------------------- |
| Input | `name`      | `string` (required)                                                    | Used for initials and the default accessible label.              |
| Input | `size`      | `DsSize`                                                               | Inherits surrounding density when omitted.                       |
| Input | `tone`      | `primary \| accent \| success \| warning \| danger \| info \| neutral` | Default `primary`.                                               |
| Input | `icon`      | `string`                                                               | Shows an icon instead of initials.                               |
| Input | `status`    | `online \| away \| busy \| offline`                                    | Adds a status indicator and includes it in the accessible label. |
| Input | `ariaLabel` | `string`                                                               | Overrides the generated accessible label.                        |

### `ds-card`

| Kind   | Name          | Type                                        | Notes                                                                      |
| ------ | ------------- | ------------------------------------------- | -------------------------------------------------------------------------- |
| Input  | `variant`     | `default \| outlined \| elevated \| filled` | Default `default`.                                                         |
| Input  | `size`        | `DsSize`                                    | Inherits surrounding density when omitted.                                 |
| Input  | `padding`     | `none \| sm \| md \| lg`                    | Default `md`; maps to density spacing tokens.                              |
| Input  | `heading`     | `string`                                    | Renders an `h2` heading.                                                   |
| Input  | `subheading`  | `string`                                    | Secondary header text.                                                     |
| Input  | `icon`        | `string`                                    | Header icon name.                                                          |
| Input  | `iconTone`    | `DsBadgeVariant`                            | Default `primary`.                                                         |
| Input  | `interactive` | `boolean`                                   | Makes the card focusable and activatable with click, Enter, or Space.      |
| Input  | `selected`    | `boolean`                                   | Shows the selected border and ring treatment.                              |
| Input  | `disabled`    | `boolean`                                   | Disables interaction and dims the card.                                    |
| Input  | `ariaLabel`   | `string`                                    | Accessible label for interactive cards.                                    |
| Output | `cardClick`   | `Event`                                     | Emitted on click or keyboard activation when interactive and not disabled. |
| Output | `focused`     | `FocusEvent`                                | Emitted on focus.                                                          |
| Output | `blurred`     | `FocusEvent`                                | Emitted on blur.                                                           |

Card projection slots use attribute directives:

```html
<ds-card heading="Collaborators" icon="users">
    <ds-badge dsCardHeaderAction variant="info">4</ds-badge>
    <p>Card body content</p>
    <ds-button dsCardFooter variant="outline">Invite</ds-button>
</ds-card>
```

### `ds-progress`

| Kind  | Name            | Type                                      | Notes                                                     |
| ----- | --------------- | ----------------------------------------- | --------------------------------------------------------- |
| Input | `value`         | `number`                                  | Default `0`; clamped between `0` and `max`.               |
| Input | `max`           | `number`                                  | Default `100`.                                            |
| Input | `label`         | `string`                                  | Header label; also used as a fallback `aria-label`.       |
| Input | `showValue`     | `boolean`                                 | Displays the rounded percentage.                          |
| Input | `variant`       | `primary \| success \| warning \| danger` | Default `primary`.                                        |
| Input | `size`          | `DsSize`                                  | Inherits surrounding density when omitted.                |
| Input | `indeterminate` | `boolean`                                 | Animates an indeterminate fill and omits `aria-valuenow`. |
| Input | `ariaLabel`     | `string`                                  | Accessible label for the progressbar.                     |

### `ds-ripple`

Attribute directive `[dsRipple]` that renders a pointer-triggered ripple animation on its host.

| Kind  | Name                | Type      | Notes                                                            |
| ----- | ------------------- | --------- | ---------------------------------------------------------------- |
| Input | `dsRippleDisabled`  | `boolean` | Default `false`; disables ripple creation.                       |
| Input | `dsRippleCentered`  | `boolean` | Default `false`; originates the ripple from the host center.     |
| Input | `dsRippleUnbounded` | `boolean` | Default `false`; enlarges the ripple beyond the host bounds.     |
| Input | `dsRippleClip`      | `boolean` | Default `true`; sets `overflow: hidden` on the host when needed. |
| Input | `dsRippleColor`     | `string`  | Optional CSS colour; defaults to the host `currentColor`.        |
| Input | `dsRippleRadius`    | `number`  | Optional radius in pixels; overrides the computed ripple size.   |

The directive spawns a ripple on `pointerdown`, and from the center on Enter or Space.
It skips ripples when disabled, when the host is disabled, or when `prefers-reduced-motion: reduce` is active.
It reads `--ds-motion-duration-normal` and `--ds-motion-easing-standard` from the host for animation timing.
