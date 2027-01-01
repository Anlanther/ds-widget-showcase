# Design System Data Components

The data components are exported by `@design-system/data` and share the component conventions and density behavior documented in [design-system-components.md](../../ui/docs/design-system-components.md).

## Public symbols

`@design-system/data` re-exports:

- `DsSortDirection`, `DsSortHeader` from `./sort-header/sort-header`.
- `DsTableColumn`, `DsTableRow`, `DsTableSort`, `DsTableCell`, `DsTable` from `./table/table`.
- `DsPageEvent`, `DsPaginatorItem`, `DsPaginator` from `./paginator/paginator`.
- `DsTreeTable`, `DsTreeTableNode`, `DsTreeTableColumn`, `DsTreeTableRow`, `DsTreeTableToggleEvent` from `./tree-table/`.
- `DsGroupedTable`, `DsGroupedTableRow`, `DsGroupedTableColumn`, `DsGroupedTableGroupField`, `DsGroupedTableToggleEvent` from `./grouped-table/`.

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

- `ds-sort-header` uses a touch-sized hit area on coarse pointers and `hover: hover` gating.
- `ds-table` gates row hover styling behind `hover: hover` so taps do not leave sticky rows.
- `ds-paginator` uses touch-sized page and navigation buttons and square `ds-icon-button` targets; below `sm`, controls fill the width with space-between alignment instead of overflowing.

## Components

Every component is standalone and applies `size` to the host `data-ds-density` attribute when set, inheriting surrounding density when omitted.

### `ds-sort-header`

Standalone sort button used by `ds-table` for sortable headers and for custom headers.
`DsSortDirection` is `"asc" | "desc"`.

#### When to use

- Use with `ds-table` sortable columns or in custom table headers that need the shared sort affordance and accessibility behavior.

- `columnId` (`string`, required): column id.
- `label` (`string | undefined`, default `undefined`): when falsy, projected content renders as the label.
- `direction` (`DsSortDirection | null`, default `null`): active sort direction.
- `startDirection` (`DsSortDirection`, default `asc`): direction emitted when the current direction is `null`.
- `disabled` (`boolean`, default `false`): disables the button and ignores activation.
- `ariaLabel` (`string | undefined`, default `undefined`): sets `aria-label` on the button.
- `size` (`DsSize | undefined`, default `undefined`): inherits surrounding density.
- Output `sortRequest` (`DsSortDirection`): emits the requested next direction on activation.

The default `<ng-content />` slot renders inside the label span when `label` is not set.
The component renders a native `<button type="button">` with click handling and `disabled`, and activating emits `startDirection` when `direction` is `null`, `desc` when `asc`, and `asc` otherwise.
Chevrons are decorative (`aria-hidden="true"`) with the matching arrow active; the parent controls `direction` and reacts to `sortRequest`.

### `ds-table`

Standalone data table with sorting, loading, empty, and custom cell templates.

`DsTableColumn` fields: `id: string` (column id and row key), `header: string` (visible text), optional `sortable: boolean`, `align: "start" | "center" | "end"`, `width: string` (inline header cell width), and `cell: (row: DsTableRow) => string | number`.
`DsTableRow` is `Readonly<Record<string, unknown>>`.
`DsTableSort` fields: `columnId: string` and `direction: DsSortDirection`.

#### When to use

- Use for flat tabular data with columns, optional sorting, and per-column cell templates.

Inputs:

- `columns` (`readonly DsTableColumn[]`, default `[]`), `rows` (`readonly DsTableRow[]`, default `[]`).
- `sort` (`DsTableSort | null`, two-way, default `null`): supports `[(sort)]`.
- `caption` (`string | undefined`, default `undefined`): renders a `<caption>` and suppresses the `aria-label` fallback.
- `ariaLabel` (`string | undefined`, default `undefined`): applied to the table only when `caption` is not set.
- `dense` (`boolean`, default `false`), `striped` (`boolean`, default `false`), `hoverable` (`boolean`, default `true`), `bordered` (`boolean`, default `true`), `stickyHeader` (`boolean`, default `false`).
- `loading` (`boolean`, default `false`): shows a loading status row instead of data rows.
- `loadingText` (`string`, default `Loading data`): spinner label and text.
- `emptyText` (`string`, default `No data`): shown when empty.
- `size` (`DsSize | undefined`, default `undefined`): inherits surrounding density.

Projection slots and content children:

- The default `<ng-content />` slot renders after the table wrapper for cell template directives.
- `[dsTableCell]` attribute directives are content children supplying per-column cell templates, and their input value is a column id.
- Custom cell templates receive the context `$implicit`, `row`, `value`, `column`, and `index`, where `$implicit` and `value` are the formatted cell value.

```html
<ds-table [columns]="columns" [rows]="rows" [(sort)]="sort">
    <ng-template dsTableCell="status" let-value>
        <span>{{ value }}</span>
    </ng-template>
</ds-table>
```

Sortable columns render a `ds-sort-header` with the header as label and direction from `sort`; `th` cells use `scope="col"` and set `aria-sort` to `ascending`, `descending`, or `none` for sortable columns.
A sort request updates `sort` with `{ columnId, direction }` only when the column has `sortable: true`; `align` is exposed as `data-align` on header and body cells.
Cell values come from `column.cell(row)` or `row[column.id]`, are converted with `String`, and render `null` or `undefined` as an empty string.
Columns track by `id` and rows by identity.
While `loading`, one status row spans `columns().length || 1` and renders a `ds-spinner` with `loadingText`; when not loading and `rows` is empty, it renders `emptyText`.
Visual flags are exposed as `data-dense`, `data-striped`, `data-hoverable`, `data-sticky`, `data-loading`, and `data-bordered` on the table or wrapper.

### `[dsTableCell]`

Attribute directive that marks an `<ng-template>` as the custom template for a table column.
It injects `TemplateRef<unknown>` and exposes it as the `template` property.
Its required `dsTableCell` input (`string`) is an alias of the required `column` input and sets the column id.
Templates are collected as content children of `ds-table` and matched by column id; otherwise `ds-table` renders the formatted cell value.

#### When to use

- Use `[dsTableCell]` to provide a custom cell template for a specific table column when plain formatted values are not enough.

### `ds-paginator`

Standalone pagination control with range text, page-size selection, and numbered page buttons.

`DsPageEvent` fields: `pageIndex: number`, `pageSize: number`, `length: number`, `previousPageIndex: number`.
`DsPaginatorItem` fields: `index: number`, `label: string`, `ariaLabel: string`, `ellipsis: boolean`.

#### When to use

- Use with paged tables or collections when users need to move between pages or change the page size.

Inputs and output:

- `length` (`number`, default `0`): total items.
- `pageIndex` (`number`, two-way, default `0`): supports `[(pageIndex)]`; locally clamped for rendering.
- `pageSize` (`number`, two-way, default `10`): supports `[(pageSize)]`.
- `pageSizeOptions` (`readonly number[]`, default `[5, 10, 25, 50]`): merged with `pageSize` in the select.
- `showPageSize` (`boolean`, default `true`), `showRangeLabel` (`boolean`, default `true`), `showFirstLastButtons` (`boolean`, default `true`).
- `disabled` (`boolean`, default `false`): disables controls and ignores interactions.
- `size` (`DsSize | undefined`, default `undefined`): inherits surrounding density.
- `ariaLabel` (`string`, default `Pagination`): sets `aria-label` on the `<nav>`.
- `pageSizeLabel` (`string`, default `Items per page`): visible label and select `aria-label`.
- `rangeLabel` (`string | undefined`, default `undefined`): replaces the generated range text when set.
- `firstLabel` (`string`, default `First page`), `previousLabel` (`string`, default `Previous page`), `nextLabel` (`string`, default `Next page`), `lastLabel` (`string`, default `Last page`): navigation button labels.
- Output `page` (`DsPageEvent`): emitted when the user changes page or page size.

It has no content projection slots and renders its own controls with `ds-icon-button` navigation.
It computes `totalPages` as `max(1, ceil(max(0, length) / max(1, pageSize)))` and clamps the rendered page index to `0` through `totalPages - 1`.
Range text is `0 of 0` when `length` is `0`, otherwise `start - end of length`; a defined `rangeLabel` overrides it.
Page-size options merge with the current `pageSize`, keep finite positive values, floor, deduplicate, and sort ascending.
Up to seven pages show every number; above seven, it shows the first page, a window around the current page, and the last page with an `...` ellipsis item where pages are omitted.
The root is a `<nav>` with `aria-label` from `ariaLabel` and `data-disabled` when disabled; page buttons are native buttons with labels such as `Page 1` and `aria-current="page"` on the current page.
The first, previous, next, and last buttons are `ds-icon-button` controls labelled from their label inputs; previous and next are always rendered, first and last only when `showFirstLastButtons` is true, and all respect `disabled`.
The page-size control is a native `<select>` with a visible label and matching `aria-label`.
Navigation clamps to valid bounds and ignores interactions when disabled; page selection updates `pageIndex` and emits `page` with the new `pageIndex`, current `pageSize`, `length`, and prior `pageIndex`; page-size changes reset `pageIndex` to `0`, update `pageSize`, and emit `page` with `pageIndex: 0` and the previous page index.
Native buttons and select provide keyboard behavior.

### `ds-tree-table`

Hierarchical data table on the `@design-system/tree` hierarchy core.
It renders expandable rows, optional rolled-up values, selection, sorting headers, `DsTableCell` templates, sticky headers, density, loading, and empty states.

#### When to use

- Use for a collapsible hierarchy that is primarily read as a table with columns, sorting, and aggregate or rollup values.

Inputs and outputs:

- `nodes` (`readonly DsTreeTableNode[]`, default `[]`): hierarchical rows (`id`, `data`, optional `children`, `disabled`).
- `columns` (`readonly DsTreeTableColumn[]`, default `[]`): columns with optional `value`, `format`, and `rollup` callbacks.
- `expandedIds` (`readonly string[]`, two-way, default `[]`): expanded branch ids.
- `selectedId` (`string | null`, two-way, default `null`): selected row id.
- `sort` (`DsTableSort | null`, two-way, default `null`): sort state.
- `readonly` (`boolean`, default `false`): blocks row selection while keeping expansion available.
- Table options: `ariaLabel`, `dense`, `striped`, `hoverable`, `bordered`, `loading`, `loadingText`, `emptyText`, and `size` as in `ds-table`, plus `stickyHeader` (`boolean`, default `true`) and `maxHeight` (`string | undefined`).
- Output `nodeToggle` (`DsTreeTableToggleEvent`): emitted with the node and next expanded state.
- Output `nodeSelect` (`DsTreeTableNode["data"]`): emitted when a row is selected.

Methods `expandAll()` and `collapseAll()` update the controlled expansion state.

Types:

- `DsTreeTableRow` is `Readonly<Record<string, unknown>>`.
- `DsTreeTableNode<T = DsTreeTableRow>`: `{ id: string; data: T; children?: readonly DsTreeTableNode<T>[]; disabled?: boolean }`.
- `DsTreeTableColumn<T = DsTreeTableRow>`: `{ id: string; header: string; sortable?: boolean; align?: "start" | "center" | "end"; width?: string; value?: (data: T, node: DsTreeTableNode<T>) => unknown; format?: (value: unknown, node: DsTreeTableNode<T>) => string; rollup?: (childValues: readonly unknown[]) => unknown }`.
- `DsTreeTableToggleEvent<T = DsTreeTableRow>`: `{ node: DsTreeTableNode<T>; expanded: boolean }`.

### `ds-grouped-table`

Data table that groups flat rows by ordered group fields and renders group rows with counts and aggregates.

#### When to use

- Use when flat rows should be summarized by one or more grouping fields with optional aggregate columns.

Inputs and outputs:

- `rows` (`readonly DsGroupedTableRow[]`, default `[]`): flat source rows.
- `columns` (`readonly DsGroupedTableColumn[]`, default `[]`): columns with optional `cell`, `aggregate`, `aggregateFn`, and `aggregateFormat`.
- `groupBy` (`readonly DsGroupedTableGroupField[]`, default `[]`): ordered grouping fields with labels and optional formatters.
- `expandedGroupKeys` (`readonly string[]`, two-way, default `[]`): expanded group keys.
- `selectedRowId` (`string | null`, two-way, default `null`): selected data row id.
- `sort` (`DsTableSort | null`, two-way, default `null`): sort state.
- `readonly` (`boolean`, default `false`): blocks row selection while keeping group expansion available.
- Table options: `ariaLabel`, `dense`, `striped`, `hoverable`, `bordered`, `loading`, `loadingText`, `emptyText`, and `size` as in `ds-table`, plus `stickyHeader` (`boolean`, default `true`) and `maxHeight` (`string | undefined`).
- Output `groupToggle` (`DsGroupedTableToggleEvent`): emitted with the group key, field labels, value, and next expanded state.
- Output `rowSelect` (`DsGroupedTableRow`): emitted when a data row is selected.

Methods `expandAll()` and `collapseAll()` update the controlled group expansion state.

Types:

- `DsGroupedTableRow` is `Readonly<Record<string, unknown>>`.
- `DsGroupedTableColumn<T = DsGroupedTableRow>`: `{ id: string; header: string; sortable?: boolean; align?: "start" | "center" | "end"; width?: string; cell?: (row: T) => string | number | null | undefined; aggregate?: boolean; aggregateFn?: (rows: readonly T[]) => unknown; aggregateFormat?: (value: unknown) => string }`.
- `DsGroupedTableGroupField`: `{ field: string; label?: string; format?: (value: unknown) => string }`.
- `DsGroupedTableToggleEvent`: `{ key: string; field: string; fieldLabel: string; value: string; expanded: boolean }`.

Both hierarchical tables render through the shared internal `ds-hierarchical-table` renderer, with sticky headers, dense and striped modes, hoverable rows, loading and empty states, and `DsTableCell` templates.
