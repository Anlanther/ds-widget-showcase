# Design System Container Components

These are the container and structure components exported by `@design-system/ui`.
Shared conventions, density, responsive and touch rules, and core primitives live in [design-system-components.md](./design-system-components.md).
Display, status, and feedback components live in [design-system-components-display.md](./design-system-components-display.md), and chat primitives live in [design-system-components-chat.md](./design-system-components-chat.md).

Every component on this page accepts the `size` input of type `DsSize`, which applies a local density scale and inherits the surrounding density when omitted.
Inputs are Angular signal inputs and outputs are signal outputs; defaults are stated per row.

## Components

### `ds-card`

#### When to use

- Use to group related content, summaries, or actions as a self-contained surface in pages, grids, and widgets.

| Kind   | Name           | Type                                        | Notes                                                                                                                   |
| ------ | -------------- | ------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Input  | `variant`      | `default \| outlined \| elevated \| filled` | Default `default`.                                                                                                      |
| Input  | `padding`      | `none \| sm \| md \| lg`                    | Default `md`; maps to density spacing tokens.                                                                           |
| Input  | `sizing`       | `content \| fill`                           | Default `content`; `fill` stretches the card to its container height and pins the footer.                               |
| Input  | `heading`      | `string`                                    | Visible heading text.                                                                                                   |
| Input  | `headingLevel` | `1 \| 2 \| 3 \| 4 \| 5 \| 6`                | Default `2`; selects the heading element level through `ds-header`.                                                     |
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

Card projection slots use the `[dsCardHeaderAction]` and `[dsCardFooter]` attribute directives:

```html
<ds-card heading="Collaborators" icon="users">
    <ds-badge dsCardHeaderAction variant="info">4</ds-badge>
    <p>Card body content</p>
    <ds-button dsCardFooter variant="outline">Invite</ds-button>
</ds-card>
```

When `interactive` is true, the card renders a transparent overlay button as its primary action that receives focus and handles click and keyboard activation.
The header action and footer slots stay above the overlay, so keep secondary controls such as favourite, delete, or menu buttons in those slots to keep them clickable.
The card header composes `ds-header` for the icon tile, heading, subheading, and header action slot.
When `accentTone` is set, a decorative `.ds-card[data-accent]::before` top line uses `var(--ds-accent-width)` and `var(--ds-accent-color-<key>)` with a neutral fallback.
The line inherits the card's top corner radii, sets `pointer-events: none`, and does not change border width, layout, variant, selected, hover, disabled, or box-shadow behavior; a category badge or other text content remains responsible for exposing meaning.

### `ds-definition-list`

Semantic definition list built on `<dl>`, `<dt>`, and `<dd>` for label and value facts.
`DsDefinitionList` renders the container and `DsDefinitionItem` is the `[dsDefinitionItem]` template directive projected as `<ng-template dsDefinitionItem>` children.

#### When to use

- Use for compact key-value summaries such as status, owners, metadata, and release facts.

| Kind  | Name    | Type                | Notes                                                    |
| ----- | ------- | ------------------- | -------------------------------------------------------- |
| Input | `label` | `string` (required) | Item label rendered in `<dt>`.                           |
| Input | `size`  | `DsSize`            | Container-only density override on `ds-definition-list`. |

```html
<ds-definition-list>
    <ng-template dsDefinitionItem label="Status">{{ status() }}</ng-template>
    <ng-template dsDefinitionItem label="Owners">
        <ds-badge variant="info">{{ owners() }}</ds-badge>
    </ng-template>
</ds-definition-list>
```

The value template renders inside `<dd>`, so callers keep conditional blocks, pipes, badges, and `data-test` attributes on their own elements.
Labels and values sit side by side at the `md` breakpoint and above, and stack in a single column below `md`.

### `ds-key-metrics`

Responsive key metric grid built from projected `ds-key-metric` items.
`DsKeyMetrics` (`ds-key-metrics`) renders the grid container, density context, and `role="list"`, and `DsKeyMetric` (`ds-key-metric`) renders an outlined `ds-card` with a value and label and `role="listitem"`.

#### When to use

- Use `ds-key-metrics` for small groups of headline numeric metrics or summary counts that stay readable at narrow widths.
- Use `ds-key-metric` as a projected item inside `ds-key-metrics` for a label with a value or custom projected content.

`ds-key-metrics` inputs:

| Kind  | Name          | Type                               | Notes                                                        |
| ----- | ------------- | ---------------------------------- | ------------------------------------------------------------ |
| Input | `cols`        | `number \| "auto"`                 | Default `auto`; auto-fills columns from `minColWidth`.       |
| Input | `minColWidth` | `string`                           | Default `150px`; minimum column width when `cols` is `auto`. |
| Input | `gutter`      | `none \| sm \| md \| lg \| number` | Default `md`; maps to density spacing tokens.                |
| Input | `ariaLabel`   | `string`                           | Accessible label for the metric list.                        |

`ds-key-metric` inputs:

| Kind  | Name         | Type                | Notes                                                               |
| ----- | ------------ | ------------------- | ------------------------------------------------------------------- |
| Input | `label`      | `string` (required) | Metric label shown below the value.                                 |
| Input | `value`      | `string \| number`  | Metric value; when omitted, projected content renders in its place. |
| Input | `accentTone` | `string`            | Optional accent palette key forwarded to the card top accent line.  |
| Input | `testId`     | `string`            | Optional value written to the host `data-test` attribute.           |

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

Metrics wrap across the available width and avoid horizontal overflow on narrow viewports.
Projected value content can render badges, formatted text, or other primitives when a plain value is not enough.

### `ds-header`

Compact heading block with an optional leading icon tile, heading, subtitle, and trailing action slot.

#### When to use

- Use for card, dialog, bottom-sheet, and panel headers where the title block sits beside an icon and actions.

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

Use the `dsHeaderAction` directive on projected trailing controls, badges, or status content.
`ds-card`, `ds-dialog`, and `ds-bottom-sheet` compose `ds-header` for their headers; the host-owned `app-widget-frame` window variant owns the compact dialog title bar.
