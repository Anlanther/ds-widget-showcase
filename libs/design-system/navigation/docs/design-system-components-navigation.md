# Design System Navigation Components

The navigation components are exported by `@design-system/navigation`.
They share the component conventions and density behavior documented in [design-system-components.md](../../ui/docs/design-system-components.md).

## Exported symbols

`src/index.ts` re-exports:

- Components: `DsList`, `DsListItem`, `DsNavList`, `DsTabs`, `DsTabBar`, `DsStepper`, `DsStep`
- Directives: `DsListItemTrailing`
- Types: `DsListInset`, `DsNavItem`, `DsNavListVariant`, `DsTabItem`, `DsTabsVariant`, `DsTabBarPosition`, `DsStepperOrientation`, `DsStepperLayout`

```ts
import {
    DsList,
    DsListItem,
    DsListItemTrailing,
    DsNavList,
    DsStep,
    DsStepper,
    DsTabBar,
    DsTabs,
} from "@design-system/navigation";
```

## Mobile and touch behavior

- Tabs, close buttons, navigation items, list items, and step headers use touch-sized hit areas on coarse pointers.
- The tabs strip scrolls horizontally, and the active tab scrolls into view with nearest block and inline alignment.
- `ds-tab-bar` reduces its gap and inline padding below `sm` while keeping projected actions reachable.
- `ds-stepper` makes its horizontal step navigation scrollable below `md` instead of overflowing the layout.
- `ds-stepper` rail layout collapses to a single stacked column below `md`, keeping the vertical step list above the content.
- Hover styling is gated behind `hover: hover`, while active, selected, and focus states remain visible on touch.

## Components

### `ds-tabs`

`DsTabItem` fields: `id`, `label`, optional `icon`, `badge`, `badgeVariant`, `disabled`, `closable`, and `group`.

#### When to use

- Use for peer content destinations or page-level sections that switch the main content region, where selection is navigational and usually route-addressable or shell-tab state, such as shell tabs and the Apps page Directory and My apps views.

| Kind   | Name         | Type                       | Notes                                                  |
| ------ | ------------ | -------------------------- | ------------------------------------------------------ |
| Input  | `tabs`       | `readonly DsTabItem[]`     | Default empty list.                                    |
| Input  | `activeId`   | `string \| null` (two-way) | Active tab id; supports `[(activeId)]`.                |
| Input  | `variant`    | `line \| pill`             | Default `line`.                                        |
| Input  | `size`       | `DsSize`                   | Inherits surrounding density when omitted.             |
| Input  | `ariaLabel`  | `string`                   | Default `Tabs`.                                        |
| Input  | `closeLabel` | `string`                   | Default `Close`; prefix for each close button label.   |
| Input  | `stretch`    | `boolean`                  | Stretches tabs across the available width.             |
| Output | `tabChange`  | `DsTabItem`                | Emitted when selection changes.                        |
| Output | `tabClose`   | `DsTabItem`                | Emitted when a tab marked `closable` requests closure. |

Use `ds-tabs` for peer content destinations or page-level sections that switch the main content region, where the selection is navigational and usually route-addressable or shell-tab state, such as the shell tabs and the Apps page Directory and My apps views.
Do not use tabs for local component modes, actions, or filters: use `ds-button-toggle-group` for mutually exclusive local modes, `ds-button` for commands, and filter controls for narrowing data; see [design-system.md](../../../../docs/design-system.md#choosing-tabs-buttons-and-toggles).
Tabs use `role="tablist"` and `role="tab"` with roving `tabindex` and `aria-selected`.
Arrow Left, Arrow Right, Arrow Up, Arrow Down, Home, and End move focus and selection between enabled tabs.
Tabs with `closable: true` render a sibling close button labelled `<closeLabel> <label>`; `DsTabs` only emits `tabClose` and leaves removal to the consumer.
After the consumer removes the tab, the component focuses the next tab, or the previous tab when closing the last tab, using the updated tab list.
Tabs with different `group` values are visually segregated by a divider rendered between adjacent tabs whose group changes.

### `ds-tab-bar`

#### When to use

- Use at the top of app shells or panes to host shell navigation and end-aligned actions.

| Kind  | Name        | Type               | Notes                                      |
| ----- | ----------- | ------------------ | ------------------------------------------ |
| Input | `size`      | `DsSize`           | Inherits surrounding density when omitted. |
| Input | `position`  | `static \| sticky` | Default `static`.                          |
| Input | `elevated`  | `boolean`          | Adds elevation shadow.                     |
| Input | `ariaLabel` | `string`           | Accessible label for the header landmark.  |

`ds-tab-bar` projects left content through `[dsTabBarStart]` and right content through `[dsTabBarEnd]`.

### `ds-nav-list`

`DsNavItem` fields: `id`, `label`, optional `icon`, `description`, `badge`, `badgeVariant`, `ariaLabel`, and `disabled`.

#### When to use

- Use for app, workspace, or section navigation where items select a destination or view.

| Kind   | Name         | Type                       | Notes                                                                                           |
| ------ | ------------ | -------------------------- | ----------------------------------------------------------------------------------------------- |
| Input  | `items`      | `readonly DsNavItem[]`     | Default empty list.                                                                             |
| Input  | `activeId`   | `string \| null` (two-way) | Active item id; supports `[(activeId)]`.                                                        |
| Input  | `heading`    | `string`                   | Optional section heading; hidden when collapsed.                                                |
| Input  | `ariaLabel`  | `string`                   | Default `Navigation`.                                                                           |
| Input  | `variant`    | `pill \| plain`            | Default `pill`.                                                                                 |
| Input  | `collapsed`  | `boolean`                  | Default `false`; hides text and badges, centers icons, adds item titles, and shows a badge dot. |
| Input  | `size`       | `DsSize`                   | Inherits surrounding density when omitted.                                                      |
| Output | `itemSelect` | `DsNavItem`                | Emitted when an item is selected.                                                               |

When collapsed, each item uses `ariaLabel` or its `label` as the button accessible name and exposes the label plus badge as a native title tooltip.

### `ds-list`

Container for `ds-list-item` rows with density-aware spacing and optional visual treatments.

`DsListInset` is `none | sm | md`.

#### When to use

- Use to present content rows such as files, records, settings links, or metadata summaries.

| Kind  | Name        | Type          | Notes                                                      |
| ----- | ----------- | ------------- | ---------------------------------------------------------- |
| Input | `dense`     | `boolean`     | Default `false`; reduces row spacing through `data-dense`. |
| Input | `bordered`  | `boolean`     | Default `false`; draws a surrounding border.               |
| Input | `divided`   | `boolean`     | Default `false`; draws separators between rows.            |
| Input | `inset`     | `DsListInset` | Default `none`; adds inset spacing through `data-inset`.   |
| Input | `size`      | `DsSize`      | Inherits surrounding density when omitted.                 |
| Input | `ariaLabel` | `string`      | Sets `aria-label` on the inner `role="list"` container.    |

### `ds-list-item`

Row component for `ds-list` with text, icon, metadata, link, and keyboard-activatable modes.

#### When to use

- Use inside `ds-list` for a single content row with heading, description, metadata, icons, link, or button behavior.

| Kind   | Name           | Type            | Notes                                                                                                        |
| ------ | -------------- | --------------- | ------------------------------------------------------------------------------------------------------------ |
| Input  | `heading`      | `string`        | Primary text.                                                                                                |
| Input  | `description`  | `string`        | Secondary text.                                                                                              |
| Input  | `meta`         | `string`        | Trailing metadata text.                                                                                      |
| Input  | `icon`         | `string`        | Leading icon name.                                                                                           |
| Input  | `trailingIcon` | `string`        | Trailing icon name.                                                                                          |
| Input  | `href`         | `string`        | Renders the row as a link with this href.                                                                    |
| Input  | `target`       | `self \| blank` | Sets `target="_blank"` when `blank`.                                                                         |
| Input  | `rel`          | `string`        | Default `noopener noreferrer` when `target` is `blank`; otherwise omitted unless set.                        |
| Input  | `clickable`    | `boolean`       | Default `false`; makes the row interactive without a link.                                                   |
| Input  | `selected`     | `boolean`       | Default `false`; applies the selected style and sets `aria-pressed="true"` on clickable rows without `href`. |
| Input  | `current`      | `boolean`       | Default `false`; sets `aria-current="page"`.                                                                 |
| Input  | `disabled`     | `boolean`       | Default `false`; blocks interaction for interactive rows.                                                    |
| Input  | `size`         | `DsSize`        | Inherits surrounding density when omitted.                                                                   |
| Output | `activated`    | `Event`         | Emitted on click, or on Enter or Space for non-link clickable rows.                                          |
| Output | `focused`      | `FocusEvent`    | Emitted on focus.                                                                                            |
| Output | `blurred`      | `FocusEvent`    | Emitted on blur.                                                                                             |

A row is interactive when `href` or `clickable` is set.
Rows with `href` render an anchor and rely on native link behavior.
Clickable rows without `href` render a native `<button type="button">`, so Enter and Space activation is native.
Non-interactive rows render a plain container without interactive semantics.
Disabled interactive rows use the native disabled state or `aria-disabled="true"` and ignore activation.
Default projected content renders inside the text area after `heading` and `description`.
Project trailing content with `dsListItemTrailing` on a projected element, such as a badge or static indicator; it renders after `meta` and before `trailingIcon`.
Both icons render with `aria-hidden="true"`.

### `ds-stepper`

Multi-step navigation shell that coordinates projected `ds-step` children.

`DsStepperOrientation` is `horizontal | vertical`.
`DsStepperLayout` is `stacked | rail`.

#### When to use

- Use for guided multi-step flows such as setup wizards or checkout sequences where progress through ordered steps matters.

| Kind   | Name            | Type                   | Notes                                                                                                      |
| ------ | --------------- | ---------------------- | ---------------------------------------------------------------------------------------------------------- |
| Input  | `activeIndex`   | `number` (two-way)     | Default `0`; supports `[(activeIndex)]`.                                                                   |
| Input  | `orientation`   | `DsStepperOrientation` | Default `horizontal`; applies to the stacked layout.                                                       |
| Input  | `layout`        | `DsStepperLayout`      | Default `stacked`; `rail` places a vertical step list in a side column of `8 × --ds-size-base` above `md`. |
| Input  | `linear`        | `boolean`              | Default `false`; later steps require completed steps.                                                      |
| Input  | `showConnector` | `boolean`              | Default `true`; renders connectors between steps.                                                          |
| Input  | `size`          | `DsSize`               | Inherits surrounding density when omitted.                                                                 |
| Input  | `ariaLabel`     | `string`               | Default `Progress`; label for the step navigation.                                                         |
| Output | `stepChange`    | `DsStep`               | Emitted when the active step changes.                                                                      |

The component exposes `next()`, `previous()`, and `reset()` methods for programmatic navigation.
Projected `ds-step` headers render in an ordered list inside a labelled `nav`, and default content renders in the step content area.
The `rail` layout ignores `orientation` and always renders the step list vertically beside the content.
Disabled steps and steps blocked by `linear` mode cannot be activated.
Arrow keys, Home, and End move focus between activatable step headers.
`completed` gates forward navigation in linear mode, while `invalid` only renders header feedback and `aria-invalid` so consumers can surface failed validation after an attempt.
Step indicators stay top-aligned with the first label line when descriptions wrap.

### `ds-step`

Step definition and content panel used inside `ds-stepper`.

#### When to use

- Use inside `ds-stepper` to define one step label, optional description or icon, and content panel.

| Kind  | Name          | Type                | Notes                                                                                                            |
| ----- | ------------- | ------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Input | `label`       | `string` (required) | Visible step label.                                                                                              |
| Input | `description` | `string`            | Supporting text under the label.                                                                                 |
| Input | `icon`        | `string`            | Icon name shown in the indicator instead of the number.                                                          |
| Input | `optional`    | `boolean`           | Default `false`; shows an `Optional` marker.                                                                     |
| Input | `completed`   | `boolean`           | Default `false`; marks the step completed and gates `linear` navigation.                                         |
| Input | `invalid`     | `boolean`           | Default `false`; shows failed validation feedback and sets `aria-invalid` without blocking navigation by itself. |
| Input | `disabled`    | `boolean`           | Default `false`; prevents activation.                                                                            |
| Input | `size`        | `DsSize`            | Inherits surrounding density when omitted.                                                                       |

The step content is hidden unless it is the active step of its surrounding stepper.
Outside a stepper, a step renders as active.
