# Design System Components

Every component is standalone, uses `ChangeDetectionStrategy.OnPush`, uses signal inputs and outputs, and is split into `.ts`, `.html`, and `.scss` files.
Each component also has a colocated `.stories.ts` file that renders it in Storybook.
Templates and styles use `templateUrl` and `styleUrl` paths relative to the component TypeScript file.

## Entry points

The primary entry point `@design-system/ui` exports the provider, service, density directive, token and icon re-exports, and the general components:

- `ds-icon`
- `ds-spinner`
- `ds-button`
- `ds-icon-button`
- `ds-badge`
- `ds-avatar`
- `ds-card`
- `ds-progress`
- `ds-tabs`
- `ds-tab-bar`
- `ds-nav-list`

Secondary entry points keep related components together:

- `@design-system/ui/forms` exports `ds-input` and `ds-toggle`.
- `@design-system/ui/overlays` exports `ds-menu` and its item types.
- `@design-system/ui/layout` exports `ds-divider`.

```ts
import { DsButton, DsCard } from "@design-system/ui";
import { DsInput, DsToggle } from "@design-system/ui/forms";
import { DsDivider } from "@design-system/ui/layout";
import { DsMenu, DsMenuItem } from "@design-system/ui/overlays";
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

### `ds-tabs`

`DsTabItem` fields: `id`, `label`, optional `icon`, `badge`, `badgeVariant`, and `disabled`.

| Kind   | Name        | Type                       | Notes                                      |
| ------ | ----------- | -------------------------- | ------------------------------------------ |
| Input  | `tabs`      | `readonly DsTabItem[]`     | Default empty list.                        |
| Input  | `activeId`  | `string \| null` (two-way) | Active tab id; supports `[(activeId)]`.    |
| Input  | `variant`   | `line \| pill`             | Default `line`.                            |
| Input  | `size`      | `DsSize`                   | Inherits surrounding density when omitted. |
| Input  | `ariaLabel` | `string`                   | Default `Tabs`.                            |
| Input  | `stretch`   | `boolean`                  | Stretches tabs across the available width. |
| Output | `tabChange` | `DsTabItem`                | Emitted when selection changes.            |

Tabs use `role="tablist"` and `role="tab"` with roving `tabindex` and `aria-selected`.
Arrow Left, Arrow Right, Arrow Up, Arrow Down, Home, and End move focus and selection between enabled tabs.

### `ds-tab-bar`

| Kind  | Name        | Type               | Notes                                      |
| ----- | ----------- | ------------------ | ------------------------------------------ |
| Input | `size`      | `DsSize`           | Inherits surrounding density when omitted. |
| Input | `position`  | `static \| sticky` | Default `static`.                          |
| Input | `elevated`  | `boolean`          | Adds elevation shadow.                     |
| Input | `ariaLabel` | `string`           | Accessible label for the header landmark.  |

`ds-tab-bar` projects left content through `[dsTabBarStart]` and right content through `[dsTabBarEnd]`.

### `ds-nav-list`

`DsNavItem` fields: `id`, `label`, optional `icon`, `description`, `badge`, `badgeVariant`, and `disabled`.

| Kind   | Name         | Type                       | Notes                                      |
| ------ | ------------ | -------------------------- | ------------------------------------------ |
| Input  | `items`      | `readonly DsNavItem[]`     | Default empty list.                        |
| Input  | `activeId`   | `string \| null` (two-way) | Active item id; supports `[(activeId)]`.   |
| Input  | `heading`    | `string`                   | Optional section heading.                  |
| Input  | `ariaLabel`  | `string`                   | Default `Navigation`.                      |
| Input  | `variant`    | `pill \| plain`            | Default `pill`.                            |
| Input  | `size`       | `DsSize`                   | Inherits surrounding density when omitted. |
| Output | `itemSelect` | `DsNavItem`                | Emitted when an item is selected.          |

### `ds-divider`

| Kind  | Name          | Type                     | Notes                                                 |
| ----- | ------------- | ------------------------ | ----------------------------------------------------- |
| Input | `orientation` | `horizontal \| vertical` | Default `horizontal`.                                 |
| Input | `inset`       | `none \| sm \| md`       | Default `none`; adds spacing around the rule.         |
| Input | `label`       | `string`                 | Optional labelled divider for horizontal orientation. |

### `ds-input`

`ds-input` implements `ControlValueAccessor` for Angular forms.
`DsInputType` is `text | email | password | search | number | url | tel`.

| Kind   | Name           | Type               | Notes                                                              |
| ------ | -------------- | ------------------ | ------------------------------------------------------------------ |
| Input  | `label`        | `string`           | Visible label; also used as the input label.                       |
| Input  | `hint`         | `string`           | Helper text linked with `aria-describedby`.                        |
| Input  | `error`        | `string`           | Error text; sets `aria-invalid` and links with `aria-describedby`. |
| Input  | `placeholder`  | `string`           | Native placeholder text.                                           |
| Input  | `type`         | `DsInputType`      | Default `text`.                                                    |
| Input  | `name`         | `string`           | Native input name.                                                 |
| Input  | `id`           | `string`           | Input id; generated when omitted.                                  |
| Input  | `autocomplete` | `string`           | Native autocomplete attribute.                                     |
| Input  | `size`         | `DsSize`           | Inherits surrounding density when omitted.                         |
| Input  | `disabled`     | `boolean`          | Input disabled state.                                              |
| Input  | `readonly`     | `boolean`          | Native read-only state.                                            |
| Input  | `required`     | `boolean`          | Marks the field required and shows a visual asterisk.              |
| Input  | `clearable`    | `boolean`          | Shows a clear button when the field has a value.                   |
| Input  | `prefixIcon`   | `string`           | Icon name before the input text.                                   |
| Input  | `suffixIcon`   | `string`           | Icon name after the input text.                                    |
| Input  | `ariaLabel`    | `string`           | Fallback label when no visible `label` is provided.                |
| Input  | `maxlength`    | `number`           | Native max length.                                                 |
| Input  | `minlength`    | `number`           | Native min length.                                                 |
| Input  | `min`          | `string \| number` | Native min value.                                                  |
| Input  | `max`          | `string \| number` | Native max value.                                                  |
| Input  | `step`         | `string \| number` | Native step value.                                                 |
| Input  | `value`        | `string` (two-way) | Value; supports `[(value)]` and Angular forms.                     |
| Output | `cleared`      | `void`             | Emitted when the clear button is activated.                        |
| Output | `submitted`    | `string`           | Emitted when Enter is pressed with the current value.              |
| Output | `focused`      | `FocusEvent`       | Emitted on focus.                                                  |
| Output | `blurred`      | `FocusEvent`       | Emitted on blur.                                                   |

### `ds-toggle`

`ds-toggle` implements `ControlValueAccessor` for Angular forms and renders a button with `role="switch"`.

| Kind   | Name          | Type                | Notes                                                    |
| ------ | ------------- | ------------------- | -------------------------------------------------------- |
| Input  | `label`       | `string`            | Visible label and switch accessible name.                |
| Input  | `description` | `string`            | Supporting text linked with `aria-describedby`.          |
| Input  | `size`        | `DsSize`            | Inherits surrounding density when omitted.               |
| Input  | `disabled`    | `boolean`           | Disabled state.                                          |
| Input  | `name`        | `string`            | Optional identifier context.                             |
| Input  | `id`          | `string`            | Switch id; generated when omitted.                       |
| Input  | `ariaLabel`   | `string`            | Fallback label when no visible `label` is provided.      |
| Input  | `checked`     | `boolean` (two-way) | Checked state; supports `[(checked)]` and Angular forms. |
| Output | `changed`     | `boolean`           | Emitted when the user toggles the switch.                |
| Output | `focused`     | `FocusEvent`        | Emitted on focus.                                        |
| Output | `blurred`     | `FocusEvent`        | Emitted on blur.                                         |

### `ds-menu`

`DsMenuItem` fields: `id`, `label`, optional `description`, `meta`, `icon`, `disabled`, `danger`, and `separatorBefore`.
`DsMenuPlacement` is `bottom-start | bottom-end | top-start | top-end`.
`DsMenuSelectionMode` is `none | single`.

| Kind   | Name             | Type                       | Notes                                                  |
| ------ | ---------------- | -------------------------- | ------------------------------------------------------ |
| Input  | `items`          | `readonly DsMenuItem[]`    | Default empty list.                                    |
| Input  | `heading`        | `string`                   | Optional menu heading.                                 |
| Input  | `placement`      | `DsMenuPlacement`          | Default `bottom-end`.                                  |
| Input  | `selectionMode`  | `DsMenuSelectionMode`      | Default `none`; `single` uses menuitemradio semantics. |
| Input  | `closeOnSelect`  | `boolean`                  | Default `true`.                                        |
| Input  | `size`           | `DsSize`                   | Inherits surrounding density when omitted.             |
| Input  | `ariaLabel`      | `string`                   | Default `Menu`.                                        |
| Input  | `minWidth`       | `string`                   | Optional CSS min-width for the panel.                  |
| Input  | `triggerIcon`    | `string`                   | Default `more-horizontal`.                             |
| Input  | `triggerLabel`   | `string`                   | Default `Open menu`.                                   |
| Input  | `triggerVariant` | `DsButtonVariant`          | Default `ghost`.                                       |
| Input  | `triggerShape`   | `circle \| square`         | Default `circle`.                                      |
| Input  | `triggerBadge`   | `string \| number`         | Optional trigger badge.                                |
| Input  | `open`           | `boolean` (two-way)        | Menu open state; supports `[(open)]`.                  |
| Input  | `selectedId`     | `string \| null` (two-way) | Selected item id; supports `[(selectedId)]`.           |
| Output | `opened`         | `void`                     | Emitted when the menu opens.                           |
| Output | `closed`         | `void`                     | Emitted when the menu closes.                          |
| Output | `itemSelect`     | `DsMenuItem`               | Emitted when a menu item is selected.                  |

The trigger receives `aria-haspopup="menu"`, `aria-expanded`, and `aria-controls`.
The panel uses `role="menu"` and items use `role="menuitem"` or `role="menuitemradio"`.
Arrow Down, Arrow Up, Home, and End move between enabled items; Escape closes and returns focus to the trigger.
Outside pointerdown events close the menu.
