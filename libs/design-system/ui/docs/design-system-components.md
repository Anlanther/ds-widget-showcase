# Design System Components

Every component is standalone, uses the default `OnPush` change detection, uses signal inputs and outputs, and is split into `.ts`, `.html`, and `.scss` files.
Components consume semantic token CSS custom properties and must render correctly with every token library exposed by `@design-system/tokens`.
Components are previewed through colocated `.stories.ts` files in the shared workspace Storybook with `@storybook/addon-docs`, global autodocs, and built-in Actions; see [storybook.md](../../../../docs/storybook.md).
Templates and styles use `templateUrl` and `styleUrl` paths relative to the component TypeScript file.

## Packages

`@design-system/ui` exports the provider, service, density directive, token and icon re-exports, and the foundational components documented on this page:

- `ds-icon`
- `ds-spinner`
- `ds-button`
- `ds-icon-button`
- `ds-drag-handle`
- `ds-badge`
- `ds-avatar`
- `ds-switch-indicator`
- `ds-card`
- `ds-definition-list`
- `ds-header`
- `ds-icon-tile`
- `ds-empty-state`
- `ds-banner`
- `ds-page-header`
- `ds-progress`
- `ds-ripple`
- `ds-message-bubble`
- `ds-typing-indicator`

Other component families live in separate design system packages so teams can own, build, and release them independently:

| Package                     | Contents                                                                                                                                                                                                                     | Documentation                                                                                          |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `@design-system/navigation` | `ds-tabs`, `ds-tab-bar`, `ds-nav-list`, `ds-list`, `ds-list-item`, `ds-stepper`, `ds-step`                                                                                                                                   | [design-system-components-navigation.md](../../navigation/docs/design-system-components-navigation.md) |
| `@design-system/forms`      | `ds-input`, `ds-toggle`, `ds-checkbox`, `ds-checkbox-tree`, `ds-checkbox-tree-summary`, `ds-radio-group`, `ds-button-toggle-group`, `ds-chip`, `ds-chip-list`, `ds-slider`, `ds-select`, `ds-autocomplete`, `ds-file-upload` | [design-system-components-forms.md](../../forms/docs/design-system-components-forms.md)                |
| `@design-system/overlays`   | `ds-menu`, `ds-dialog`, `ds-bottom-sheet`, `ds-snackbar`, `[dsTooltip]`, `DsOverlayService`, `DsSnackbarService`                                                                                                             | [design-system-components-overlays.md](../../overlays/docs/design-system-components-overlays.md)       |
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

### `ds-card`

| Kind   | Name          | Type                                        | Notes                                                                                                                   |
| ------ | ------------- | ------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Input  | `variant`     | `default \| outlined \| elevated \| filled` | Default `default`.                                                                                                      |
| Input  | `size`        | `DsSize`                                    | Inherits surrounding density when omitted.                                                                              |
| Input  | `padding`     | `none \| sm \| md \| lg`                    | Default `md`; maps to density spacing tokens.                                                                           |
| Input  | `sizing`      | `content \| fill`                           | Default `content`; `fill` stretches the card to its container height and pins the footer.                               |
| Input  | `heading`     | `string`                                    | Renders an `h2` heading.                                                                                                |
| Input  | `subheading`  | `string`                                    | Secondary header text.                                                                                                  |
| Input  | `icon`        | `string`                                    | Header icon name.                                                                                                       |
| Input  | `iconTone`    | `DsBadgeVariant`                            | Default `primary`.                                                                                                      |
| Input  | `accentTone`  | `string`                                    | Optional accent palette key for a top accent line; resolves unknown or unsafe keys to `neutral`; unset renders no line. |
| Input  | `interactive` | `boolean`                                   | Renders an accessible primary action button overlay over the card.                                                      |
| Input  | `selected`    | `boolean`                                   | Shows the selected border and ring treatment.                                                                           |
| Input  | `disabled`    | `boolean`                                   | Disables the primary action, dims the card, and sets the button disabled.                                               |
| Input  | `ariaLabel`   | `string`                                    | Accessible label for the primary action button; falls back to `heading`.                                                |
| Output | `cardClick`   | `Event`                                     | Emitted when the primary action is activated and the card is not disabled.                                              |
| Output | `focused`     | `FocusEvent`                                | Emitted on focus.                                                                                                       |
| Output | `blurred`     | `FocusEvent`                                | Emitted on blur.                                                                                                        |

Card projection slots use attribute directives:

```html
<ds-card heading="Collaborators" icon="users">
    <ds-badge dsCardHeaderAction variant="info">4</ds-badge>
    <p>Card body content</p>
    <ds-button dsCardFooter variant="outline">Invite</ds-button>
</ds-card>
```

When `interactive` is true, the card renders a transparent overlay button as its primary action and keeps header action and footer slots above it.
Keep secondary controls such as favourite, delete, or menu buttons in the header action or footer slots so they remain clickable.
The primary action button receives focus and handles click and keyboard activation.

The card header composes `ds-header` for the icon tile, heading, subheading, and header action slot.
With `sizing="fill"`, the card host stretches to its container height and the footer stays at the bottom.

When `accentTone` is set, the card renders a decorative top accent line with a `.ds-card[data-accent]::before` pseudo-element.
The line uses `var(--ds-accent-width)` for its height, inherits the card's top corner radii, stays non-interactive with `pointer-events: none`, and uses `var(--ds-accent-color-<key>)` with a neutral fallback.
It does not change the card border width or layout and preserves variant, selected, hover, disabled, and box-shadow behavior; the category badge or other text content remains responsible for exposing meaning.

### `ds-definition-list`

Semantic definition list built on `<dl>`, `<dt>`, and `<dd>` for label and value facts.
`DsDefinitionItem` is a template directive projected as `<ng-template dsDefinitionItem>` children.

| Kind      | Name               | Type                 | Notes                                                    |
| --------- | ------------------ | -------------------- | -------------------------------------------------------- |
| Component | `DsDefinitionList` | `ds-definition-list` | Renders the definition list container.                   |
| Directive | `DsDefinitionItem` | `[dsDefinitionItem]` | Provides the `label` input and projected value template. |

| Kind  | Name    | Type                | Notes                                                                       |
| ----- | ------- | ------------------- | --------------------------------------------------------------------------- |
| Input | `label` | `string` (required) | Item label rendered in `<dt>`.                                              |
| Input | `size`  | `DsSize`            | Container-only density override; inherits surrounding density when omitted. |

```html
<ds-definition-list>
    <ng-template dsDefinitionItem label="Status">{{ status() }}</ng-template>
    <ng-template dsDefinitionItem label="Owners">
        <ds-badge variant="info">{{ owners() }}</ds-badge>
    </ng-template>
</ds-definition-list>
```

The value template renders inside `<dd>`, so callers keep conditional blocks, pipes, badges, and `data-test` attributes on their own elements.
Labels and values sit side by side at `md` breakpoint and above, and stack in a single column below `md`.
Spacing and typography use density tokens and the shared responsive mixins.

### `ds-header`

Compact heading block with an optional leading icon tile, heading, subtitle, and trailing action slot.

| Kind  | Name           | Type                                   | Notes                                                            |
| ----- | -------------- | -------------------------------------- | ---------------------------------------------------------------- |
| Input | `heading`      | `string`                               | Optional heading rendered as `h1` through `h6` based on `level`. |
| Input | `headingId`    | `string`                               | Optional id for the heading element.                             |
| Input | `subtitle`     | `string`                               | Optional supporting text.                                        |
| Input | `subtitleId`   | `string`                               | Optional id for the subtitle element.                            |
| Input | `level`        | `1 \| 2 \| 3 \| 4 \| 5 \| 6`           | Default `2`; selects the heading element.                        |
| Input | `headingSize`  | `sm \| md \| lg \| xl \| 2xl`          | Default `lg`; maps to heading typography mixins.                 |
| Input | `subtitleSize` | `xs \| sm \| md \| lg`                 | Default `sm`; maps to muted body text sizes.                     |
| Input | `icon`         | `string`                               | Optional leading `ds-icon-tile` icon name.                       |
| Input | `iconTone`     | `DsBadgeVariant`                       | Default `primary`; icon tile tone.                               |
| Input | `iconScale`    | `sm \| md \| lg`                       | Default `md`; icon tile scale.                                   |
| Input | `gap`          | `1 \| 2 \| 3 \| 4 \| 5 \| 6 \| 7 \| 8` | Default `3`; space between the icon, titles, and actions.        |
| Input | `align`        | `start \| center`                      | Default `start`; vertical alignment of the row items.            |
| Input | `truncate`     | `boolean`                              | Default `false`; truncates the heading and subtitle to one line. |
| Input | `size`         | `DsSize`                               | Inherits surrounding density when omitted.                       |

Use the `dsHeaderAction` directive on projected trailing controls, badges, or status content.
`ds-card`, `ds-dialog`, and `ds-bottom-sheet` compose `ds-header` for their headers; the host-owned `app-widget-frame` window variant owns the compact dialog title bar.

### `ds-icon-tile`

Tone-colored square or circular icon container built on `ds-icon`.

| Kind  | Name    | Type                                                                    | Notes                                                              |
| ----- | ------- | ----------------------------------------------------------------------- | ------------------------------------------------------------------ |
| Input | `icon`  | `string` (required)                                                     | Icon registry key.                                                 |
| Input | `tone`  | `neutral \| primary \| success \| warning \| danger \| info \| outline` | Default `primary`; uses shared tone tokens.                        |
| Input | `scale` | `sm \| md \| lg`                                                        | Default `md`; maps to control height, 1.5x base size, and 2x base. |
| Input | `size`  | `DsSize`                                                                | Inherits surrounding density when omitted.                         |
| Input | `label` | `string`                                                                | Adds `role="img"` and an accessible label; hidden otherwise.       |

### `ds-empty-state`

Centered empty, loading, or error state with optional icon tile, heading, description, and projected actions.

| Kind  | Name           | Type                                                                    | Notes                                                                      |
| ----- | -------------- | ----------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| Input | `loading`      | `boolean`                                                               | Default `false`; renders `ds-spinner` instead of the icon tile.            |
| Input | `loadingLabel` | `string`                                                                | Default `Loading`; accessible label for the spinner.                       |
| Input | `icon`         | `string`                                                                | Optional icon shown in a large `ds-icon-tile`.                             |
| Input | `tone`         | `neutral \| primary \| success \| warning \| danger \| info \| outline` | Default `neutral`; controls the icon tile tone.                            |
| Input | `heading`      | `string`                                                                | Optional heading rendered as `h2`.                                         |
| Input | `description`  | `string`                                                                | Optional supporting text.                                                  |
| Input | `framed`       | `boolean`                                                               | Default `false`; adds the dashed border and surface background.            |
| Input | `fill`         | `boolean`                                                               | Default `false`; stretches to fill a flex parent with scrolling if needed. |
| Input | `size`         | `DsSize`                                                                | Inherits surrounding density when omitted.                                 |

Projected content renders as the centered action area and is hidden when empty.

### `ds-banner`

Inline status or alert callout with an optional icon, content, and action slot.

| Kind  | Name   | Type                                   | Notes                                                            |
| ----- | ------ | -------------------------------------- | ---------------------------------------------------------------- |
| Input | `tone` | `info \| success \| warning \| danger` | Default `info`; uses subtle, border, and foreground tone tokens. |
| Input | `icon` | `string`                               | Optional leading icon.                                           |
| Input | `role` | `status \| alert \| note`              | Default `status`.                                                |
| Input | `size` | `DsSize`                               | Inherits surrounding density when omitted.                       |

Use the `dsBannerAction` directive on projected action controls.

### `ds-page-header`

Page or section heading group with a description and end-aligned projected content.

| Kind  | Name          | Type                | Notes                                             |
| ----- | ------------- | ------------------- | ------------------------------------------------- |
| Input | `heading`     | `string` (required) | Rendered as `h1`, `h2`, or `h3` based on `level`. |
| Input | `headingId`   | `string`            | Optional id for the heading element.              |
| Input | `description` | `string`            | Optional supporting paragraph.                    |
| Input | `level`       | `1 \| 2 \| 3`       | Default `1`; selects the heading tag and size.    |
| Input | `size`        | `DsSize`            | Inherits surrounding density when omitted.        |

Projected content renders on the end side for summaries, badges, and actions.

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

### `ds-message-bubble`

Message surface for chat, comments, and thread views, with role-based tone, start or end alignment, status treatment, and avatar and action slots.

| Kind  | Name        | Type                                            | Notes                                                                                     |
| ----- | ----------- | ----------------------------------------------- | ----------------------------------------------------------------------------------------- |
| Input | `role`      | `user \| assistant \| system \| tool`           | Default `assistant`; selects bubble tone and border radius.                               |
| Input | `alignment` | `auto \| start \| end`                          | Default `auto`; `auto` aligns `user` to the end and other roles to the start.             |
| Input | `status`    | `complete \| streaming \| interrupted \| error` | Default `complete`; streaming sets `aria-busy`, interrupted and error use warning/danger. |
| Input | `label`     | `string`                                        | Optional sender label in the header.                                                      |
| Input | `meta`      | `string`                                        | Optional subtle header metadata.                                                          |
| Input | `size`      | `DsSize`                                        | Inherits surrounding density when omitted.                                                |

Projected default content renders in the bubble body.
Use `[dsMessageBubbleAvatar]` for a leading avatar slot and `[dsMessageBubbleActions]` for the action row below the content.

### `ds-typing-indicator`

Inline status indicator for typing and streaming states.

| Kind  | Name      | Type            | Notes                                                         |
| ----- | --------- | --------------- | ------------------------------------------------------------- |
| Input | `variant` | `dots \| caret` | Default `dots`; caret is used inline while text is streaming. |
| Input | `label`   | `string`        | Default `Assistant is typing`; exposed as `aria-label`.       |
| Input | `size`    | `DsSize`        | Inherits surrounding density when omitted.                    |

The host uses `role="status"` and the animation is disabled under `prefers-reduced-motion: reduce`.
