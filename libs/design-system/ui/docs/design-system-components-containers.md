# Design System Container and Display Components

These are the container, structure, status, and display components exported by `@design-system/ui`.
Core primitives and shared platform conventions live in [design-system-components.md](./design-system-components.md), and chat primitives live in [design-system-components-chat.md](./design-system-components-chat.md).

## Components

### `ds-card`

| Kind   | Name           | Type                                        | Notes                                                                                                                   |
| ------ | -------------- | ------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Input  | `variant`      | `default \| outlined \| elevated \| filled` | Default `default`.                                                                                                      |
| Input  | `size`         | `DsSize`                                    | Inherits surrounding density when omitted.                                                                              |
| Input  | `padding`      | `none \| sm \| md \| lg`                    | Default `md`; maps to density spacing tokens.                                                                           |
| Input  | `sizing`       | `content \| fill`                           | Default `content`; `fill` stretches the card to its container height and pins the footer.                               |
| Input  | `heading`      | `string`                                    | Renders an `h2` heading.                                                                                                |
| Input  | `subheading`   | `string`                                    | Secondary header text.                                                                                                  |
| Input  | `icon`         | `string`                                    | Header icon name.                                                                                                       |
| Input  | `iconTone`     | `DsBadgeVariant`                            | Default `primary`.                                                                                                      |
| Input  | `iconPosition` | `start \| end`                              | Default `start`; places the header icon tile before or after the titles and action.                                     |
| Input  | `accentTone`   | `string`                                    | Optional accent palette key for a top accent line; resolves unknown or unsafe keys to `neutral`; unset renders no line. |
| Input  | `interactive`  | `boolean`                                   | Renders an accessible primary action button overlay over the card.                                                      |
| Input  | `selected`     | `boolean`                                   | Shows the selected border and ring treatment.                                                                           |
| Input  | `disabled`     | `boolean`                                   | Disables the primary action, dims the card, and sets the button disabled.                                               |
| Input  | `ariaLabel`    | `string`                                    | Accessible label for the primary action button; falls back to `heading`.                                                |
| Output | `cardClick`    | `Event`                                     | Emitted when the primary action is activated and the card is not disabled.                                              |
| Output | `focused`      | `FocusEvent`                                | Emitted on focus.                                                                                                       |
| Output | `blurred`      | `FocusEvent`                                | Emitted on blur.                                                                                                        |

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

### `ds-key-metrics`

Responsive key metric grid built from projected `ds-key-metric` items.
`DsKeyMetrics` renders the grid container and density context, and each `DsKeyMetric` renders an outlined `ds-card` with a value and label.

| Kind      | Name           | Type             | Notes                                    |
| --------- | -------------- | ---------------- | ---------------------------------------- |
| Component | `DsKeyMetrics` | `ds-key-metrics` | Grid container with `role="list"`.       |
| Component | `DsKeyMetric`  | `ds-key-metric`  | Metric card item with `role="listitem"`. |

`ds-key-metrics` inputs:

| Kind  | Name          | Type                               | Notes                                                        |
| ----- | ------------- | ---------------------------------- | ------------------------------------------------------------ |
| Input | `cols`        | `number \| "auto"`                 | Default `auto`; auto-fills columns from `minColWidth`.       |
| Input | `minColWidth` | `string`                           | Default `150px`; minimum column width when `cols` is `auto`. |
| Input | `gutter`      | `none \| sm \| md \| lg \| number` | Default `md`; maps to density spacing tokens.                |
| Input | `size`        | `DsSize`                           | Inherits surrounding density when omitted.                   |
| Input | `ariaLabel`   | `string`                           | Accessible label for the metric list.                        |

`ds-key-metric` inputs:

| Kind  | Name         | Type                | Notes                                                               |
| ----- | ------------ | ------------------- | ------------------------------------------------------------------- |
| Input | `label`      | `string` (required) | Metric label shown below the value.                                 |
| Input | `value`      | `string \| number`  | Metric value; when omitted, projected content renders in its place. |
| Input | `accentTone` | `string`            | Optional accent palette key forwarded to the card top accent line.  |
| Input | `testId`     | `string`            | Optional value written to the host `data-test` attribute.           |
| Input | `size`       | `DsSize`            | Inherits surrounding density when omitted.                          |

```html
<ds-key-metrics ariaLabel="Widget lifecycle summary">
    <ds-key-metric
        label="Widgets"
        [value]="summary.total"
        testId="lifecycle-metric-total"
    />
    <ds-key-metric label="Available in release" [value]="summary.available" />
</ds-key-metrics>
```

Metrics wrap across the available width with configurable column sizing and gutters and avoid horizontal overflow on narrow viewports.
The value uses the large heading typography token and the label uses muted small text, both scaling with density.
Projected value content can render badges, formatted text, or other primitives when a plain value is not enough.

### `ds-header`

Compact heading block with an optional leading icon tile, heading, subtitle, and trailing action slot.

| Kind  | Name           | Type                                   | Notes                                                                        |
| ----- | -------------- | -------------------------------------- | ---------------------------------------------------------------------------- |
| Input | `heading`      | `string`                               | Optional heading rendered as `h1` through `h6` based on `level`.             |
| Input | `headingId`    | `string`                               | Optional id for the heading element.                                         |
| Input | `subtitle`     | `string`                               | Optional supporting text.                                                    |
| Input | `subtitleId`   | `string`                               | Optional id for the subtitle element.                                        |
| Input | `level`        | `1 \| 2 \| 3 \| 4 \| 5 \| 6`           | Default `2`; selects the heading element.                                    |
| Input | `headingSize`  | `sm \| md \| lg \| xl \| 2xl`          | Default `lg`; maps to heading typography mixins.                             |
| Input | `subtitleSize` | `xs \| sm \| md \| lg`                 | Default `sm`; maps to muted body text sizes.                                 |
| Input | `icon`         | `string`                               | Optional `ds-icon-tile` icon name.                                           |
| Input | `iconTone`     | `DsBadgeVariant`                       | Default `primary`; icon tile tone.                                           |
| Input | `iconScale`    | `sm \| md \| lg`                       | Default `md`; icon tile scale.                                               |
| Input | `iconPosition` | `start \| end`                         | Default `start`; places the icon tile before or after the titles and action. |
| Input | `gap`          | `1 \| 2 \| 3 \| 4 \| 5 \| 6 \| 7 \| 8` | Default `3`; space between the icon, titles, and actions.                    |
| Input | `align`        | `start \| center`                      | Default `start`; vertical alignment of the row items.                        |
| Input | `truncate`     | `boolean`                              | Default `false`; truncates the heading and subtitle to one line.             |
| Input | `size`         | `DsSize`                               | Inherits surrounding density when omitted.                                   |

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
Full-body widget states set both `fill` and `framed`; see [loading-states.md](../../../../docs/loading-states.md).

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
