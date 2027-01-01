# Design System Components

Every component is standalone, uses the default `OnPush` change detection, uses signal inputs and outputs, and keeps `.ts`, `.html`, and `.scss` files with relative `templateUrl` and `styleUrl` paths.
Components consume semantic token CSS custom properties and must render correctly with every token library exposed by `@design-system/tokens`.
Components are previewed through colocated `.stories.ts` files in the shared workspace Storybook; see [storybook.md](../../../../docs/storybook.md).
Authoring workflow rules live in [design-system-development.md](../../../../docs/design-system-development.md), and the package map and dependency graph in [design-system.md](../../../../docs/design-system.md).

Components that accept `size: DsSize` inherit the surrounding density when it is omitted; explicit `size="sm" | "md" | "lg"` values apply a local density scale for that component, and component tables below omit that shared row.

## Packages

`@design-system/ui` exports the provider, service, density directive, token and icon re-exports, and the components documented on this page and its sibling pages.
This page documents the core primitives: `ds-icon`, `ds-spinner`, `ds-button`, `ds-icon-button`, `ds-drag-handle`, `ds-badge`, `ds-avatar`, and `ds-switch-indicator`.
The container and structure components in [design-system-components-containers.md](./design-system-components-containers.md) are `ds-card`, `ds-definition-list`, `ds-key-metrics`, `ds-key-metric`, and `ds-header`.
The display and feedback components in [design-system-components-display.md](./design-system-components-display.md) are `ds-icon-tile`, `ds-empty-state`, `ds-banner`, `ds-page-header`, `ds-progress`, and `ds-ripple`.
The chat primitives in [design-system-components-chat.md](./design-system-components-chat.md) are `ds-message-bubble` and `ds-typing-indicator`.

Other component families live in separate design system packages with the same conventions; see the package map and dependency graph in [design-system.md](../../../../docs/design-system.md#packages) and each package's `docs/design-system-components-*.md`.

## Responsive and touch utilities

- `DsMediaQueryService` exposes cached signal-based `matches(query)` results for logic that must switch rendering structure, using the breakpoint query helpers from `@design-system/tokens`.
- Interactive components apply `--ds-touch-target-min` hit areas under `pointer: coarse`, and `ds-drag-handle` uses the shared square touch target; the shared token and Sass helpers are listed in [design-system.md](../../../../docs/design-system.md#mobile-and-touch).
- Hover-only styling on card, button, icon-button, drag-handle, and badge is gated behind `hover: hover` so touch taps do not leave sticky hover states; the base reset applies `text-size-adjust: 100%` so mobile browsers do not inflate text unexpectedly.

## Components

### `ds-icon`

Registry-driven SVG icon from `@design-system/icons`.
Built-in icons are grouped by functional category in `DS_ICON_CATEGORIES`.

#### When to use

- Use for decorative or labeled icons inside components and custom layouts when a dedicated icon component is needed.

| Kind  | Name          | Type                             | Notes                                                  |
| ----- | ------------- | -------------------------------- | ------------------------------------------------------ |
| Input | `name`        | `string` (required)              | Icon registry key.                                     |
| Input | `size`        | `DsIconSize \| number \| string` | `xs`, `sm`, `md`, `lg`, `xl`, pixels, or CSS length.   |
| Input | `label`       | `string`                         | Provides an accessible label instead of `aria-hidden`. |
| Input | `color`       | `string`                         | CSS colour value; inherits by default.                 |
| Input | `strokeWidth` | `number`                         | Default `1.75`.                                        |

Unknown icon names warn once in development and render the fallback icon.

### `ds-spinner`

#### When to use

- Use for compact inline loading indicators inside buttons, tables, panels, and overlays.

| Kind  | Name    | Type                             | Notes                                                            |
| ----- | ------- | -------------------------------- | ---------------------------------------------------------------- |
| Input | `size`  | `DsIconSize \| number \| string` | Defaults to the medium icon size token.                          |
| Input | `label` | `string`                         | Default `Loading`; exposed as `aria-label` with `role="status"`. |

The spinner slows its animation under `prefers-reduced-motion: reduce`.

### `ds-button`

#### When to use

- Use for commands and actions such as Edit, Cancel, Send, Save, or an independent toggle with `pressed`.

| Kind   | Name           | Type                                                 | Notes                                                      |
| ------ | -------------- | ---------------------------------------------------- | ---------------------------------------------------------- |
| Input  | `variant`      | `primary \| secondary \| outline \| ghost \| danger` | Default `primary`.                                         |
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

#### When to use

- Use for compact icon-only actions such as close, menu triggers, navigation controls, and toolbar buttons with an accessible `label`.

| Kind   | Name           | Type                                        | Notes                                                |
| ------ | -------------- | ------------------------------------------- | ---------------------------------------------------- |
| Input  | `icon`         | `string` (required)                         | Icon name.                                           |
| Input  | `label`        | `string` (required)                         | Accessible button label.                             |
| Input  | `variant`      | `DsButtonVariant`                           | Default `ghost`.                                     |
| Input  | `shape`        | `circle \| square`                          | Default `circle`.                                    |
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

#### When to use

- Use for draggable rows, cards, and lists where a visible handle communicates the drag affordance.

| Kind  | Name       | Type                  | Notes                                                                             |
| ----- | ---------- | --------------------- | --------------------------------------------------------------------------------- |
| Input | `label`    | `string \| undefined` | Accessible label; setting it switches from decorative to interactive button mode. |
| Input | `title`    | `string \| undefined` | Native tooltip on the interactive button.                                         |
| Input | `disabled` | `boolean`             | Default `false`; disables the interactive button.                                 |
| Input | `active`   | `boolean`             | Default `false`; shows the grabbing cursor and active surface while dragging.     |

The component exposes a `focus(options?)` method for returning focus to its interactive button programmatically.

### `ds-badge`

#### When to use

- Use for short status labels, counts, tags, and metadata inside cards, lists, headers, and table cells.

| Kind   | Name          | Type                                                                    | Notes                                                     |
| ------ | ------------- | ----------------------------------------------------------------------- | --------------------------------------------------------- |
| Input  | `variant`     | `neutral \| primary \| success \| warning \| danger \| info \| outline` | Default `neutral`.                                        |
| Input  | `icon`        | `string`                                                                | Optional leading icon.                                    |
| Input  | `dot`         | `boolean`                                                               | Shows a leading status dot.                               |
| Input  | `pill`        | `boolean`                                                               | Default `true`; `false` uses the small radius.            |
| Input  | `label`       | `string`                                                                | Optional text alternative to content projection.          |
| Input  | `removable`   | `boolean`                                                               | Shows a remove button.                                    |
| Input  | `removeLabel` | `string`                                                                | Default `Remove`; accessible label for the remove button. |
| Output | `removed`     | `MouseEvent`                                                            | Emitted when the remove button is activated.              |

### `ds-avatar`

#### When to use

- Use for people, teams, or entities in headers, lists, message bubbles, and menus when a compact identity marker is needed.

| Kind  | Name        | Type                                                                   | Notes                                                            |
| ----- | ----------- | ---------------------------------------------------------------------- | ---------------------------------------------------------------- |
| Input | `name`      | `string` (required)                                                    | Used for initials and the default accessible label.              |
| Input | `tone`      | `primary \| accent \| success \| warning \| danger \| info \| neutral` | Default `primary`.                                               |
| Input | `icon`      | `string`                                                               | Shows an icon instead of initials.                               |
| Input | `status`    | `online \| away \| busy \| offline`                                    | Adds a status indicator and includes it in the accessible label. |
| Input | `ariaLabel` | `string`                                                               | Overrides the generated accessible label.                        |

### `ds-switch-indicator`

Presentational switch track and thumb used by switch-like controls such as `ds-toggle` and toggle menu items.
The host is decorative (`aria-hidden="true"`); the owning control provides the role, checked state, and keyboard behavior.

#### When to use

- Use inside a custom switch-like control that owns its own role, checked state, and keyboard behavior.

| Kind  | Name      | Type      | Notes                                                       |
| ----- | --------- | --------- | ----------------------------------------------------------- |
| Input | `checked` | `boolean` | Default `false`; moves the thumb and switches the track on. |
