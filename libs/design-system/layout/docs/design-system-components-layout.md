# Design System Layout Components

This page documents the standalone layout components exported by `@design-system/layout`.
See [design-system-components.md](../../ui/docs/design-system-components.md) for shared conventions and other design system packages.

## Exported symbols

`src/index.ts` re-exports:

- Components: `DsStack`, `DsInline`, `DsDivider`, `DsToolbar`, `DsGridList`, `DsGridTile`, `DsAutoGrid`, `DsAutoGridItem`, `DsSidenav`, `DsSidenavContainer`
- Attribute directives: `DsToolbarStart`, `DsToolbarCenter`, `DsToolbarEnd`
- Types: `DsStackAlign`, `DsSpaceStep`, `DsInlineAlign`, `DsInlineJustify`, `DsDividerOrientation`, `DsDividerInset`, `DsToolbarVariant`, `DsGridGutter`, `DsAutoGridAlign`, `DsSidenavMode`, `DsSidenavPosition`

```ts
import {
    DsInline,
    DsStack,
    DsDivider,
    DsToolbar,
    DsToolbarStart,
    DsToolbarEnd,
    DsGridList,
    DsGridTile,
    DsAutoGrid,
    DsAutoGridItem,
    DsSidenav,
    DsSidenavContainer,
} from "@design-system/layout";
```

## Mobile and touch behavior

- `ds-toolbar` wraps its start, center, and end areas below `md` so actions remain reachable instead of overflowing.
- `ds-grid-list` uses `min(100%, <minColWidth>)` for `auto` tracks, so tiles shrink to the container width on narrow screens.
- `ds-auto-grid` is a named `ds-auto-grid` size container; `ds-auto-grid-item` clamps to `min(100%, minWidth)` and stacks full width below the shared `sm` container width when `stack` is true.
- `ds-sidenav-container` in `over` mode uses a token-width aside and a full-area backdrop button, which suit compact drawer navigation.
- Styling relies on shared breakpoints and touch helpers rather than viewport-specific overrides.

## Layout components

### `ds-stack`

Vertical flex layout with token spacing and alignment.

#### When to use

- Use to stack form fields, text blocks, or card content vertically with consistent gaps.

| Kind  | Name    | Type                                   | Notes                                      |
| ----- | ------- | -------------------------------------- | ------------------------------------------ |
| Input | `gap`   | `1 \| 2 \| 3 \| 4 \| 5 \| 6 \| 7 \| 8` | Default `3`; maps to `--ds-space-*`.       |
| Input | `align` | `stretch \| start \| center \| end`    | Default `stretch`.                         |
| Input | `size`  | `DsSize`                               | Inherits surrounding density when omitted. |

The host is a flex column with `min-width: 0` and projects default content.

### `ds-inline`

Horizontal flex layout with token spacing, alignment, justification, and optional wrapping.

#### When to use

- Use to arrange buttons, badges, or small groups horizontally with consistent gaps and alignment.

| Kind  | Name      | Type                                            | Notes                                      |
| ----- | --------- | ----------------------------------------------- | ------------------------------------------ |
| Input | `gap`     | `1 \| 2 \| 3 \| 4 \| 5 \| 6 \| 7 \| 8`          | Default `2`; maps to `--ds-space-*`.       |
| Input | `align`   | `start \| center \| end \| baseline \| stretch` | Default `center`.                          |
| Input | `justify` | `start \| center \| end \| between`             | Default `start`.                           |
| Input | `wrap`    | `boolean`                                       | Default `false`.                           |
| Input | `size`    | `DsSize`                                        | Inherits surrounding density when omitted. |

### `ds-divider`

Visual separator rule with optional horizontal label.

#### When to use

- Use to separate groups of content or toolbar sections where a visual boundary improves scanability.

Exported supporting types:

- `DsDividerOrientation = 'horizontal' | 'vertical'`
- `DsDividerInset = 'none' | 'sm' | 'md'`

| Kind  | Name          | Type                   | Notes                                                          |
| ----- | ------------- | ---------------------- | -------------------------------------------------------------- |
| Input | `orientation` | `DsDividerOrientation` | Default `horizontal`.                                          |
| Input | `inset`       | `DsDividerInset`       | Default `none`; non-`none` values are exposed as `data-inset`. |
| Input | `label`       | `string \| undefined`  | Default `undefined`; rendered only for horizontal orientation. |

The host sets `role="separator"` and reflects the orientation through `aria-orientation` and `data-orientation`.
A horizontal divider with a truthy `label` renders the label between two rule segments; a vertical divider renders a single rule and ignores the label.

### `ds-toolbar`

Horizontal action bar with start, center, and end projection areas.

Exported supporting type: `DsToolbarVariant = 'default' | 'flat' | 'raised' | 'sunken'`.

#### When to use

- Use for page or panel action bars that group primary controls, filters, and overflow actions.

| Kind  | Name        | Type                  | Notes                                                                   |
| ----- | ----------- | --------------------- | ----------------------------------------------------------------------- |
| Input | `variant`   | `DsToolbarVariant`    | Default `default`; exposed as `data-variant`.                           |
| Input | `size`      | `DsSize \| undefined` | Inherits surrounding density when omitted; sets `data-ds-density`.      |
| Input | `ariaLabel` | `string`              | Default `Toolbar`; sets `aria-label` on the inner `role="toolbar"` bar. |
| Input | `sticky`    | `boolean`             | Default `false`; sets `data-sticky="true"` when true.                   |

Projection uses three attribute directives and a default slot inside an inner `role="toolbar"` element:

- `[dsToolbarStart]` places content in the start area.
- `[dsToolbarCenter]` places content in the center area.
- `[dsToolbarEnd]` places content in the end area.
- Unmarked projected content also renders in the center area after `[dsToolbarCenter]` content.

The toolbar exposes `size` through `data-ds-density` on the host and uses the same `DsSize` density scales as other components.

### `ds-grid-list`

Responsive CSS grid that projects `ds-grid-tile` items.

Exported supporting type: `DsGridGutter = 'none' | 'sm' | 'md' | 'lg'`.

#### When to use

- Use for responsive card or tile layouts that need consistent columns, gutters, and optional tile spans.

| Kind  | Name          | Type                  | Notes                                                                                                                           |
| ----- | ------------- | --------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Input | `cols`        | `number \| 'auto'`    | Default `2`; `auto` fills tracks using `minColWidth`.                                                                           |
| Input | `gutter`      | `DsGridGutter`        | Default `md`; sets `--ds-grid-gutter` (`none` 0px, `sm` space-2, `md` space-3, `lg` space-5, or a numeric spacing step 1 to 8). |
| Input | `rowHeight`   | `string`              | Default `auto`; sets `--ds-grid-row-height`.                                                                                    |
| Input | `minColWidth` | `string`              | Default `calc(var(--ds-size-base) * 8)`; used only in `auto` mode.                                                              |
| Input | `size`        | `DsSize \| undefined` | Inherits surrounding density when omitted; sets `data-ds-density`.                                                              |
| Input | `ariaLabel`   | `string \| undefined` | Default `undefined`; sets `aria-label` on the list container.                                                                   |

The inner container has `role="list"` and projects default content.
Numeric `cols` values are coerced to integers and clamped to a minimum of `1`, producing `repeat(n, minmax(0, 1fr))`.
`cols="auto"` produces `repeat(auto-fill, minmax(min(100%, <minColWidth>), 1fr))`.
Gutter tokens map to `0px` for `none`, `--ds-space-2` for `sm`, `--ds-space-3` for `md`, and `--ds-space-5` for `lg`.

### `ds-auto-grid`

Wrapping row that projects `ds-auto-grid-item` children with per-item sizing and a named container query.

Exported supporting type: `DsAutoGridAlign = 'start' | 'center' | 'end' | 'stretch'`.

#### When to use

- Use when items need different minimum and maximum widths inside one wrapping row.
- Use when sizing should respond to the widget or panel container rather than the viewport.

| Kind  | Name        | Type                                   | Notes                                                                |
| ----- | ----------- | -------------------------------------- | -------------------------------------------------------------------- |
| Input | `gap`       | `1 \| 2 \| 3 \| 4 \| 5 \| 6 \| 7 \| 8` | Default `3`; maps to `--ds-space-*`.                                 |
| Input | `align`     | `DsAutoGridAlign`                      | Default `start`.                                                     |
| Input | `size`      | `DsSize \| undefined`                  | Inherits surrounding density when omitted; sets `data-ds-density`.   |
| Input | `ariaLabel` | `string \| undefined`                  | Default `undefined`; sets `aria-label` on the inner group container. |

The inner container has `role="group"` and is a named `ds-auto-grid` inline-size container.

### `ds-auto-grid-item`

Item for `ds-auto-grid` with per-item min and max width sizing.

#### When to use

- Use as a direct child of `ds-auto-grid` for items that need their own width bounds.

| Kind  | Name       | Type                  | Notes                                                                                               |
| ----- | ---------- | --------------------- | --------------------------------------------------------------------------------------------------- |
| Input | `minWidth` | `string`              | Default `calc(var(--ds-size-base) * 12)`; any CSS length or token expression.                       |
| Input | `maxWidth` | `string \| undefined` | Default `undefined`; caps the item width when set.                                                  |
| Input | `grow`     | `number`              | Default `1`; relative grow factor when row space remains.                                           |
| Input | `stack`    | `boolean`             | Default `true`; below the shared `sm` container width the item stacks full width and drops its max. |

The item sets its own flex basis, `min(100%, minWidth)` minimum, and max width through CSS custom properties.

### `ds-grid-tile`

Grid item for use inside `ds-grid-list`; projects default content.

#### When to use

- Use as a direct child of `ds-grid-list` to place content in the grid and optionally span columns or rows.

| Kind  | Name      | Type     | Notes                                             |
| ----- | --------- | -------- | ------------------------------------------------- |
| Input | `colspan` | `number` | Default `1`; sets host `grid-column` to `span N`. |
| Input | `rowspan` | `number` | Default `1`; sets host `grid-row` to `span N`.    |

Both span values are clamped to a minimum of `1`.

### `ds-sidenav`

Content container placed inside `ds-sidenav-container`.
It declares no inputs or outputs and projects its content with a single default slot.

#### When to use

- Use inside `ds-sidenav-container` to project the aside navigation content.

### `ds-sidenav-container`

Responsive navigation shell pairing a `ds-sidenav` aside with main content, supporting `over`, `push`, and `side` modes.

#### When to use

- Use for app or workspace navigation that can collapse into an overlay drawer on compact layouts.

Exported supporting types:

- `DsSidenavMode = 'over' | 'push' | 'side'`
- `DsSidenavPosition = 'start' | 'end'`

| Kind  | Name         | Type                  | Notes                                                                 |
| ----- | ------------ | --------------------- | --------------------------------------------------------------------- |
| Input | `opened`     | `boolean` (two-way)   | Default `false`; supports `[(opened)]`.                               |
| Input | `mode`       | `DsSidenavMode`       | Default `over`; exposed as `data-mode`.                               |
| Input | `position`   | `DsSidenavPosition`   | Default `start`; exposed as `data-position`.                          |
| Input | `size`       | `DsSize \| undefined` | Inherits surrounding density when omitted; sets `data-ds-density`.    |
| Input | `ariaLabel`  | `string`              | Default `Navigation`; sets `aria-label` on the aside.                 |
| Input | `closeLabel` | `string`              | Default `Close navigation`; sets `aria-label` on the backdrop button. |
| Input | `width`      | `string \| undefined` | Default `undefined`; sets `--ds-sidenav-width` on the aside.          |
| Input | `backdrop`   | `boolean`             | Default `true`; backdrop is shown only when opened in `over` mode.    |

The component exposes public methods:

- `open()` sets `opened` to `true`.
- `close()` sets `opened` to `false`.
- `toggle()` flips `opened`.

Projection uses `ds-sidenav` elements for the aside and default content for the main content area.
When closed, the aside receives `aria-hidden="true"` and the `inert` attribute.
The backdrop is a `button` rendered only when `opened` is true, `mode` is `over`, and `backdrop` is true; clicking it calls `close()`.
A `document` `keydown.escape` listener closes the container when it is open in `over` mode.
