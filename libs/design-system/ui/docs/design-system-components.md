# Design System Components

Every component is standalone, uses the default `OnPush` change detection, uses signal inputs and outputs, and is split into `.ts`, `.html`, and `.scss` files.
Components consume semantic token CSS custom properties and must render correctly with every token library exposed by `@design-system/tokens`.
Components are previewed through colocated `.stories.ts` files in the shared workspace Storybook with `@storybook/addon-docs`, global autodocs, and built-in Actions; see [storybook.md](../../../../docs/storybook.md).
Templates and styles use `templateUrl` and `styleUrl` paths relative to the component TypeScript file.

## Packages

`@design-system/ui` exports the provider, service, density directive, token and icon re-exports, and the core primitives documented on this page.
Container, structure, status, and display components are documented in [design-system-components-containers.md](./design-system-components-containers.md), and chat primitives in [design-system-components-chat.md](./design-system-components-chat.md).
Core primitives:

- `ds-icon`
- `ds-spinner`
- `ds-button`
- `ds-icon-button`
- `ds-drag-handle`
- `ds-badge`
- `ds-avatar`
- `ds-switch-indicator`
- `ds-card`
- `ds-key-metrics`
- `ds-key-metric`
- `ds-definition-list`
- `ds-header`
- `ds-icon-tile`
- `ds-empty-state`
- `ds-banner`
- `ds-page-header`
- `ds-progress`
- `ds-ripple`

The package also exports `ds-card`, `ds-key-metrics`, `ds-key-metric`, `ds-definition-list`, `ds-header`, `ds-icon-tile`, `ds-empty-state`, `ds-banner`, `ds-page-header`, `ds-progress`, `ds-ripple`, `ds-message-bubble`, and `ds-typing-indicator`; see the linked component documents.

Other component families live in separate design system packages so teams can own, build, and release them independently:

| Package                     | Contents                                                                                                                                                                                                                     | Documentation                                                                                          |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `@design-system/navigation` | `ds-tabs`, `ds-tab-bar`, `ds-nav-list`, `ds-list`, `ds-list-item`, `ds-stepper`, `ds-step`                                                                                                                                   | [design-system-components-navigation.md](../../navigation/docs/design-system-components-navigation.md) |
| `@design-system/forms`      | `ds-input`, `ds-toggle`, `ds-checkbox`, `ds-checkbox-tree`, `ds-checkbox-tree-summary`, `ds-radio-group`, `ds-button-toggle-group`, `ds-chip`, `ds-chip-list`, `ds-slider`, `ds-select`, `ds-autocomplete`, `ds-file-upload` | [design-system-components-forms.md](../../forms/docs/design-system-components-forms.md)                |
| `@design-system/overlays`   | `ds-menu`, `ds-popover`, `ds-dialog`, `ds-bottom-sheet`, `ds-snackbar`, `[dsTooltip]`, `DsOverlayService`, `DsSnackbarService`                                                                                               | [design-system-components-overlays.md](../../overlays/docs/design-system-components-overlays.md)       |
| `@design-system/layout`     | `ds-stack`, `ds-inline`, `ds-divider`, `ds-toolbar`, `ds-grid-list`, `ds-grid-tile`, `ds-sidenav`, `ds-sidenav-container`                                                                                                    | [design-system-components-layout.md](../../layout/docs/design-system-components-layout.md)             |
| `@design-system/data`       | `ds-sort-header`, `ds-table`, `[dsTableCell]`, `ds-paginator`                                                                                                                                                                | [design-system-components-data.md](../../data/docs/design-system-components-data.md)                   |
| `@design-system/disclosure` | `ds-accordion`, `ds-expansion-panel`                                                                                                                                                                                         | [design-system-components-disclosure.md](../../disclosure/docs/design-system-components-disclosure.md) |
| `@design-system/pickers`    | `ds-datepicker`, `ds-timepicker`                                                                                                                                                                                             | [design-system-components-pickers.md](../../pickers/docs/design-system-components-pickers.md)          |
| `@design-system/pipes`      | `dsDate`                                                                                                                                                                                                                     | [design-system-components-pipes.md](../../pipes/docs/design-system-components-pipes.md)                |
| `@design-system/tree`       | `ds-tree`, `[dsTreeStart]`, `[dsTreeEnd]`                                                                                                                                                                                    | [design-system-components-tree.md](../../tree/docs/design-system-components-tree.md)                   |

```ts
import { DsButton, DsCard } from "@design-system/ui";
import { DsInput, DsToggle } from "@design-system/forms";
import { DsDivider, DsToolbar } from "@design-system/layout";
import { DsMenu, DsMenuItem } from "@design-system/overlays";
import { DsTable, DsPaginator } from "@design-system/data";
import { DsAccordion } from "@design-system/disclosure";
import { DsDatepicker } from "@design-system/pickers";
import { DsDatePipe } from "@design-system/pipes";
import { DsTree } from "@design-system/tree";
```

Components that accept `size` inherit the surrounding density when it is omitted.
Explicit `size="sm" | "md" | "lg"` values apply a local density scale for that component.

## Responsive and touch utilities

- `DsMediaQueryService` exposes cached signal-based `matches(query)` results for component logic that must switch rendering structure, using the breakpoint query helpers from `@design-system/tokens`.
- Interactive components apply `--ds-touch-target-min` hit areas under `pointer: coarse`, and text-entry controls use `--ds-form-font-size-min` on coarse pointers and below `sm`.
- Hover-only styling is gated behind `hover: hover` so touch taps do not leave sticky hover states.
- `ds-button` and `ds-icon-button` apply touch target minimums on coarse pointers, and `ds-drag-handle` uses the shared square touch target.
- Interactive `ds-card` keeps its overlay primary action across the card while header action and footer controls stay above it; card, button, icon-button, drag-handle, and badge hover styles are gated behind `hover: hover`.
- The base reset applies `text-size-adjust: 100%` so mobile browsers do not inflate text unexpectedly.

## Components

### `ds-icon`

Registry-driven SVG icon from `@design-system/icons`.
Built-in icons are grouped by functional category in `DS_ICON_CATEGORIES`.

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
| Input  | `pressed`      | `boolean`                                            | Sets `aria-pressed` and applies the pressed treatment.     |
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

Use `ds-button` for command actions or independent pressed toggles. Use `ds-tabs` for navigable peer sections and `ds-button-toggle-group` for mutually exclusive local modes; see [design-system.md](../../../../docs/design-system.md#choosing-tabs-buttons-and-toggles).

### `ds-drag-handle`

Shared drag handle rendered with the built-in 6-dot `drag-handle` icon.
When `label` is provided the component renders a keyboard-focusable `<button>` with that accessible label; when `label` is omitted it renders an `aria-hidden` decorative handle for rows or containers that are already draggable.

| Kind  | Name       | Type                  | Notes                                                                             |
| ----- | ---------- | --------------------- | --------------------------------------------------------------------------------- |
| Input | `label`    | `string \| undefined` | Accessible label; setting it switches from decorative to interactive button mode. |
| Input | `title`    | `string \| undefined` | Native tooltip on the interactive button.                                         |
| Input | `disabled` | `boolean`             | Default `false`; disables the interactive button.                                 |
| Input | `active`   | `boolean`             | Default `false`; shows the grabbing cursor and active surface while dragging.     |
| Input | `size`     | `DsSize`              | Inherits surrounding density when omitted.                                        |

The component exposes a `focus(options?)` method for returning focus to its interactive button programmatically.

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

### `ds-switch-indicator`

Presentational switch track and thumb used by switch-like controls such as `ds-toggle` and toggle menu items.
The host is decorative (`aria-hidden="true"`); the owning control provides the role, checked state, and keyboard behavior.

| Kind  | Name      | Type      | Notes                                                       |
| ----- | --------- | --------- | ----------------------------------------------------------- |
| Input | `checked` | `boolean` | Default `false`; moves the thumb and switches the track on. |
| Input | `size`    | `DsSize`  | Inherits surrounding density when omitted.                  |
