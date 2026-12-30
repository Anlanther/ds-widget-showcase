# Design System Data Components

The data components are exported by `@design-system/data`.
They share the component conventions and density behavior documented in [design-system-components.md](../../ui/docs/design-system-components.md).

## Public symbols

`@design-system/data` re-exports the following public symbols from its source modules:

- `DsSortDirection` type from `./sort-header/sort-header`.
- `DsSortHeader` component from `./sort-header/sort-header`.
- `DsTableColumn` interface from `./table/table`.
- `DsTableRow` type from `./table/table`.
- `DsTableSort` interface from `./table/table`.
- `DsTableCell` directive from `./table/table`.
- `DsTable` component from `./table/table`.
- `DsPageEvent` interface from `./paginator/paginator`.
- `DsPaginatorItem` interface from `./paginator/paginator`.
- `DsPaginator` component from `./paginator/paginator`.
- `DsTreeTable`, `DsTreeTableNode`, `DsTreeTableColumn`, `DsTreeTableRow`, `DsTreeTableToggleEvent` from `./tree-table/`.
- `DsGroupedTable`, `DsGroupedTableRow`, `DsGroupedTableColumn`, `DsGroupedTableGroupField`, `DsGroupedTableToggleEvent` from `./grouped-table/`.

Import them from `@design-system/data`:

```ts
import {
    DsGroupedTable,
    DsPaginator,
    DsSortHeader,
    DsTable,
    DsTableCell,
    DsTreeTable,
} from "@design-system/data";
```

## Mobile and touch behavior

- `ds-sort-header` uses a touch-sized hit area on coarse pointers, and its hover styling is gated behind `hover: hover`.
- `ds-table` gates row hover styling behind `hover: hover` so taps do not leave sticky hover rows.
- `ds-paginator` uses touch-sized page and navigation buttons on coarse pointers, and below `sm` its controls fill the available width with space-between alignment instead of overflowing.
- `ds-icon-button` navigation controls in the paginator inherit the shared square touch target.

## Components

### `ds-sort-header`

Standalone sort button used by `ds-table` for sortable column headers and available directly for custom headers.
It uses the default `OnPush` change detection and applies its `size` input to the host `data-ds-density` attribute when set.

`DsSortDirection` is the literal union `"asc" | "desc"`.

| Kind   | Name             | Type                      | Notes                                                                        |
| ------ | ---------------- | ------------------------- | ---------------------------------------------------------------------------- |
| Input  | `columnId`       | `string` (required)       | Identifier for the sorted column.                                            |
| Input  | `label`          | `string \| undefined`     | Default `undefined`; when falsy, projected content is rendered as the label. |
| Input  | `direction`      | `DsSortDirection \| null` | Default `null`; active sort direction for the column.                        |
| Input  | `startDirection` | `DsSortDirection`         | Default `asc`; direction emitted when the current direction is `null`.       |
| Input  | `disabled`       | `boolean`                 | Default `false`; disables the button and ignores activation.                 |
| Input  | `ariaLabel`      | `string \| undefined`     | Default `undefined`; sets `aria-label` on the button.                        |
| Input  | `size`           | `DsSize \| undefined`     | Default `undefined`; inherits surrounding density when omitted.              |
| Output | `sortRequest`    | `DsSortDirection`         | Emits the requested next direction when activated.                           |

Content projection is available through the default `<ng-content />` slot, which renders inside the label span when `label` is not set.

The component renders a native `<button type="button">` with `click` handling and the `disabled` state.
Activating the button emits `startDirection` when `direction` is `null`, `desc` when `direction` is `asc`, and `asc` otherwise.
The chevron icons are decorative (`aria-hidden="true"`), and the matching arrow is marked active for the current direction.
No sort state is stored internally; the parent controls `direction` and reacts to `sortRequest`.

### `ds-table`

Standalone data table with sorting, loading, empty, and custom cell template support.
It uses the default `OnPush` change detection and applies its `size` input to the host `data-ds-density` attribute when set.

`DsTableColumn` fields:

- `id`: `string`, the column identifier and row field key.
- `header`: `string`, the visible header text.
- `sortable`: optional `boolean`.
- `align`: optional `"start" | "center" | "end"`.
- `width`: optional `string`, applied as an inline width on the header cell.
- `cell`: optional `(row: DsTableRow) => string | number`.

`DsTableRow` is `Readonly<Record<string, unknown>>`.

`DsTableSort` fields:

- `columnId`: `string`.
- `direction`: `DsSortDirection`.

| Kind  | Name           | Type                            | Notes                                                                                |
| ----- | -------------- | ------------------------------- | ------------------------------------------------------------------------------------ |
| Input | `columns`      | `readonly DsTableColumn[]`      | Default `[]`.                                                                        |
| Input | `rows`         | `readonly DsTableRow[]`         | Default `[]`.                                                                        |
| Input | `sort`         | `DsTableSort \| null` (two-way) | Default `null`; supports `[(sort)]`.                                                 |
| Input | `caption`      | `string \| undefined`           | Default `undefined`; renders a `<caption>` and suppresses the `aria-label` fallback. |
| Input | `ariaLabel`    | `string \| undefined`           | Default `undefined`; applied to the table only when `caption` is not set.            |
| Input | `dense`        | `boolean`                       | Default `false`.                                                                     |
| Input | `striped`      | `boolean`                       | Default `false`.                                                                     |
| Input | `hoverable`    | `boolean`                       | Default `true`.                                                                      |
| Input | `bordered`     | `boolean`                       | Default `true`.                                                                      |
| Input | `stickyHeader` | `boolean`                       | Default `false`.                                                                     |
| Input | `loading`      | `boolean`                       | Default `false`; shows a loading status row instead of data rows.                    |
| Input | `loadingText`  | `string`                        | Default `Loading data`; used for the spinner label and status text.                  |
| Input | `emptyText`    | `string`                        | Default `No data`; shown when `rows` is empty.                                       |
| Input | `size`         | `DsSize \| undefined`           | Default `undefined`; inherits surrounding density when omitted.                      |

Projection slots and content children:

- The default `<ng-content />` slot renders after the table wrapper for cell template directives.
- `[dsTableCell]` attribute directives are content children that supply per-column cell templates.
- The `[dsTableCell]` input value is a column id.

Custom cell templates receive the context `$implicit`, `row`, `value`, `column`, and `index`, where `$implicit` and `value` are the formatted cell value.

```html
<ds-table [columns]="columns" [rows]="rows" [(sort)]="sort">
    <ng-template dsTableCell="status" let-value>
        <span>{{ value }}</span>
    </ng-template>
</ds-table>
```

Sortable columns render a `ds-sort-header` with the column header as its label and the active direction from `sort`.
The `th` elements use `scope="col"` and set `aria-sort` to `ascending`, `descending`, or `none` for sortable columns.
A sort request updates the `sort` model with `{ columnId, direction }` only when the column has `sortable: true`.
Column `align` is exposed as `data-align` on header and body cells.

Cell values come from `column.cell(row)` when provided, otherwise from `row[column.id]`.
Cell results and raw values are converted with `String`, and `null` or `undefined` values render as an empty string.
Columns are tracked by `id` and rows are tracked by row identity.
When `loading` is true, a single status row spans `columns().length || 1` columns and renders a `ds-spinner` with `loadingText`.
When not loading and `rows` is empty, the status row renders `emptyText`.

Boolean visual flags are exposed as `data-dense`, `data-striped`, `data-hoverable`, `data-sticky`, `data-loading`, and `data-bordered` attributes on the table or its wrapper.

### `[dsTableCell]`

Attribute directive that marks an `<ng-template>` as the custom template for a table column.
It injects `TemplateRef<unknown>` and exposes it as the `template` property.

| Kind  | Name          | Type                | Notes                                                     |
| ----- | ------------- | ------------------- | --------------------------------------------------------- |
| Input | `dsTableCell` | `string` (required) | Alias of the required `column` input; sets the column id. |

Templates are collected as content children of `ds-table` and matched by column id.
When no matching directive exists for a column, `ds-table` renders the formatted cell value instead.

### `ds-paginator`

Standalone pagination control with range text, page-size selection, and numbered page buttons.
It uses the default `OnPush` change detection and applies its `size` input to the host `data-ds-density` attribute when set.

`DsPageEvent` fields:

- `pageIndex`: `number`.
- `pageSize`: `number`.
- `length`: `number`.
- `previousPageIndex`: `number`.

`DsPaginatorItem` fields:

- `index`: `number`.
- `label`: `string`.
- `ariaLabel`: `string`.
- `ellipsis`: `boolean`.

| Kind   | Name                   | Type                  | Notes                                                                        |
| ------ | ---------------------- | --------------------- | ---------------------------------------------------------------------------- |
| Input  | `length`               | `number`              | Default `0`; total number of items.                                          |
| Input  | `pageIndex`            | `number` (two-way)    | Default `0`; supports `[(pageIndex)]` and is locally clamped for rendering.  |
| Input  | `pageSize`             | `number` (two-way)    | Default `10`; supports `[(pageSize)]`.                                       |
| Input  | `pageSizeOptions`      | `readonly number[]`   | Default `[5, 10, 25, 50]`; merged with the current `pageSize` in the select. |
| Input  | `showPageSize`         | `boolean`             | Default `true`; renders the page-size select.                                |
| Input  | `showRangeLabel`       | `boolean`             | Default `true`; renders the range text.                                      |
| Input  | `showFirstLastButtons` | `boolean`             | Default `true`; renders the first and last buttons.                          |
| Input  | `disabled`             | `boolean`             | Default `false`; disables controls and ignores interactions.                 |
| Input  | `size`                 | `DsSize \| undefined` | Default `undefined`; inherits surrounding density when omitted.              |
| Input  | `ariaLabel`            | `string`              | Default `Pagination`; sets `aria-label` on the `<nav>`.                      |
| Input  | `pageSizeLabel`        | `string`              | Default `Items per page`; used as the visible label and select `aria-label`. |
| Input  | `rangeLabel`           | `string \| undefined` | Default `undefined`; replaces the generated range text when set.             |
| Input  | `firstLabel`           | `string`              | Default `First page`; accessible label for the first button.                 |
| Input  | `previousLabel`        | `string`              | Default `Previous page`; accessible label for the previous button.           |
| Input  | `nextLabel`            | `string`              | Default `Next page`; accessible label for the next button.                   |
| Input  | `lastLabel`            | `string`              | Default `Last page`; accessible label for the last button.                   |
| Output | `page`                 | `DsPageEvent`         | Emitted when the user changes page or page size.                             |

There are no content projection slots; the paginator renders its own controls and uses `ds-icon-button` for navigation buttons.

The paginator computes `totalPages` as `max(1, ceil(max(0, length) / max(1, pageSize)))` and clamps the rendered page index to `0` through `totalPages - 1`.
The generated range text is `0 of 0` when `length` is `0`, otherwise `start - end of length`, with a custom `rangeLabel` taking precedence when defined.
The page-size options are combined with the current `pageSize`, filtered to finite values greater than zero, floored, deduplicated, and sorted ascending.
Up to seven total pages show every page number.
Above seven total pages, the control shows the first page, a window around the current page, and the last page, inserting an `...` ellipsis item where pages are omitted.

The root element is a `<nav>` with `aria-label` from `ariaLabel` and a `data-disabled` attribute when disabled.
Page buttons are native buttons with `aria-label` values such as `Page 1` and set `aria-current="page"` on the current page.
The first, previous, next, and last buttons are `ds-icon-button` controls with accessible labels from their corresponding label inputs.
The previous and next buttons are always rendered, while first and last are rendered only when `showFirstLastButtons` is true.
Previous and next controls are disabled at the first and last page respectively, and all navigation buttons respect `disabled`.
The page-size control is a native `<select>` with a visible label and matching `aria-label`.

Navigation clamps requests to valid page bounds and ignores interactions when disabled.
Selecting a page updates `pageIndex` and emits `page` with the new `pageIndex`, current `pageSize`, `length`, and the prior `pageIndex`.
Changing the page size resets `pageIndex` to `0`, updates `pageSize`, and emits `page` with `pageIndex: 0` and the previous page index.
All keyboard behavior comes from the native buttons and select elements.

### `ds-tree-table`

Hierarchical data table built on the shared hierarchy core from `@design-system/tree`.
It renders expandable rows, optional rolled-up values, selection, sorting headers, custom cell templates through `DsTableCell`, sticky headers, density, loading, and empty states.

| Kind   | Name                                  | Type                            | Notes                                                                                     |
| ------ | ------------------------------------- | ------------------------------- | ----------------------------------------------------------------------------------------- |
| Input  | `nodes`                               | `readonly DsTreeTableNode[]`    | Default `[]`; hierarchical rows with `id`, `data`, optional `children`, and `disabled`.   |
| Input  | `columns`                             | `readonly DsTreeTableColumn[]`  | Default `[]`; column definitions with optional `value`, `format`, and `rollup` callbacks. |
| Input  | `expandedIds`                         | `readonly string[]` (two-way)   | Default `[]`; expanded branch ids.                                                        |
| Input  | `selectedId`                          | `string \| null` (two-way)      | Default `null`; selected row id.                                                          |
| Input  | `sort`                                | `DsTableSort \| null` (two-way) | Default `null`; sort state.                                                               |
| Input  | `readonly`                            | `boolean`                       | Default `false`; blocks row selection while keeping expansion available.                  |
| Input  | `ariaLabel`, display and size options | table options                   | Same table display flags as `ds-table` plus `maxHeight`.                                  |
| Output | `nodeToggle`                          | `DsTreeTableToggleEvent`        | Emitted with the node and next expanded state.                                            |
| Output | `nodeSelect`                          | `DsTreeTableNode["data"]`       | Emitted when a row is selected.                                                           |

Methods `expandAll()` and `collapseAll()` update the controlled expansion state.

### `ds-grouped-table`

Data table that groups flat rows using ordered group fields and renders group header rows with counts and aggregates.

| Kind   | Name                                  | Type                                  | Notes                                                                                 |
| ------ | ------------------------------------- | ------------------------------------- | ------------------------------------------------------------------------------------- |
| Input  | `rows`                                | `readonly DsGroupedTableRow[]`        | Default `[]`; flat source rows.                                                       |
| Input  | `columns`                             | `readonly DsGroupedTableColumn[]`     | Default `[]`; column definitions with optional `cell`, `aggregateFn`, and formatting. |
| Input  | `groupBy`                             | `readonly DsGroupedTableGroupField[]` | Default `[]`; ordered grouping fields with labels and optional formatters.            |
| Input  | `expandedGroupKeys`                   | `readonly string[]` (two-way)         | Default `[]`; expanded group keys.                                                    |
| Input  | `selectedRowId`                       | `string \| null` (two-way)            | Default `null`; selected data row id.                                                 |
| Input  | `sort`                                | `DsTableSort \| null` (two-way)       | Default `null`; sort state.                                                           |
| Input  | `readonly`                            | `boolean`                             | Default `false`; blocks row selection while keeping group expansion available.        |
| Input  | `ariaLabel`, display and size options | table options                         | Same table display flags as `ds-table` plus `maxHeight`.                              |
| Output | `groupToggle`                         | `DsGroupedTableToggleEvent`           | Emitted with the group key, field labels, value, and next expanded state.             |
| Output | `rowSelect`                           | `DsGroupedTableRow`                   | Emitted when a data row is selected.                                                  |

Methods `expandAll()` and `collapseAll()` update the controlled group expansion state.
Both hierarchical tables render through the shared internal `ds-hierarchical-table` renderer, support sticky headers, dense and striped modes, hoverable rows, loading and empty states, and reuse `DsTableCell` templates.
