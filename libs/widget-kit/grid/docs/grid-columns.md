# Grid Columns and Rules

Widgets describe columns with serializable `GridColumnSpec` values and resolve them into AG Grid `ColDef` arrays through `resolveGridColumns()`.
The spec model lets widgets share column rule packs, validate specs, apply column-scoped rules, and persist column definition edits without storing functions.

## Column spec

A `GridColumnSpec<TData>` contains:

- `id` - stable column id used for state, editing, and persistence.
- `header` - column header label.
- `field` - optional data field; defaults to `id`.
- `kinds` - one or more semantic kinds: `text`, `number`, `currency`, `percent`, `date`, `datetime`, `boolean`, `status`, or `actions`.
- `currency` - ISO currency code used by `currency` formatting.
- `editable` - boolean or predicate receiving `{ data, value }`.
- `bulkEditable` - marks the column for bulk edit controls.
- `editor` - editor kind and validators.
- `options` - value and label options for status or select columns.
- `action` - action descriptor for action cells.
- `tooltip` - `true`, a static string, a static `GridTooltipContent` object, or a callback receiving `{ data, value }` and returning a string, `GridTooltipContent`, or undefined.
- Layout and presentation overrides: `width`, `minWidth`, `flex`, `align`, `filter`, `sortable`, `hide`, `pinned`, `valueFormatter`, `cellRenderer`, `cellRendererParams`, and `colDef`.
- Behaviour and Enterprise passthroughs: `valueGetter`, `valueParser`, `cellClassRules`, `enableRowGroup`, `enablePivot`, `enableValue`, `aggFunc`, `rowDrag`, `columnGroupShow`, `action`, and `actions`.
- The `richSelect` editor kind maps to `agRichSelectCellEditor` when `RichSelectModule` is registered; `select` keeps `agSelectCellEditor`.

Keep callbacks such as `tooltip`, `editable`, `valueFormatter`, and `cellRenderer` in the widget's base specs.
They are not serializable and are stripped when column definitions are persisted.

## Built-in rules

`BUILT_IN_GRID_COLUMN_RULES` is prepended automatically by `resolveGridColumns()`.
Built-in rules apply default filters, formatters, alignment, and cell renderers:

| Rule id      | Matches                         | Applied defaults                                                                                |
| ------------ | ------------------------------- | ----------------------------------------------------------------------------------------------- |
| `ds-text`    | `text`                          | Text filter with one condition.                                                                 |
| `ds-number`  | `number`, `currency`, `percent` | Number filter, end alignment, locale number, currency, or percent formatter.                    |
| `ds-date`    | `date`, `datetime`              | Text filter and `DateService`-backed locale date or datetime formatter.                         |
| `ds-boolean` | `boolean`                       | `WkBooleanCellRenderer`, centered content, and text filter.                                     |
| `ds-status`  | `status`                        | `WkStatusCellRenderer` with options from the spec or editor, and text filter.                   |
| `ds-actions` | `actions`                       | `WkActionCellRenderer`, non-sortable and non-editable, no filter, and a minimum width of 150px. |

When a spec omits `kinds`, `action` implies `actions`, a number editor implies `number`, and everything else defaults to `text`.
Date and datetime formatters parse, validate, and format values through `DateService` from `@date-service/date-service`.
AG Grid date filters keep the `agDateColumnFilter` control, while date filter values are compared and parsed through `DateService` in the domain service.

## Shared rule packs and per-grid rules

`resolveGridColumns(specs, options)` accepts:

```ts
const columnDefs = resolveGridColumns(SPECS, {
    gridId: "orders-editable",
    rulePacks: [SHARED_DATA_GRID_RULES, SHARED_OPERATIONS_GRID_RULES],
    columnRules: [ordersSpecificRule],
});
```

Rules run in this order: built-in rules, then rule packs in array order, then `columnRules`.
Each rule has an `id`, a `matches(spec)` predicate, and an `apply(colDef, spec, context)` function returning the next `ColDef`.
`context.gridId` lets a shared rule pack vary behaviour by grid identity when required.
Use shared rule packs in `libs/widget-kit/grid` only for rules used by multiple widgets; keep single-widget rules beside the widget's column specs.

Put shared rule packs in a cohesive module that exports readonly `GridColumnRule` arrays.
Rules should read from the spec or design-system tokens and avoid widget-specific imports.

## Editors and validators

`GridEditorSpec` supports these kinds and maps them to AG Grid provided editors:

- `text` - `agTextCellEditor`
- `number` - `agNumberCellEditor`
- `date` - `agDateStringCellEditor`
- `select` - `agSelectCellEditor`, using option values from `editor.options` or the spec's `options`
- `checkbox` - `agCheckboxCellEditor`

Validators live on `editor.validators` and are evaluated by both AG Grid inline validation and `GridEditController` bulk validation:

- `required`
- `min` and `max` for numbers
- `minLength` and `maxLength` for strings
- `pattern` for regular-expression string validation
- `oneOf` for allowed value lists

`validateGridValue(spec, value, data)` returns the list of error messages for one value.
`validateGridColumnSpecs(specs)` checks column ids, duplicate ids, headers, action descriptors, select options, and numeric validator limits.

The Community select editor displays raw option values rather than option labels.
`GridColumnOption.label` is used by status cell badges; no custom design-system cell editor is provided for labelled selects.

## Column definition editing

Use `applyGridColumnViewChanges(api, changes, applyOrder?)` for view-level changes such as visibility, width, or pinning on selected columns.
It wraps `api.applyColumnState()` and returns whether the change succeeded.

Use `applyGridColumnDefinitions(api, columnDefs, options?)` when replacing column definitions, such as changing headers or editor setup from a column definition editor.
AG Grid resets column state when column definitions are replaced, so the helper captures `api.getState()` first and restores it after `setGridOption("columnDefs", ...)` while ignoring filter and pagination restoration.
Call `GridStateController.flush(api.getState())` after a definition change when the widget persists custom column definitions, so the edited definition is written immediately.

## Persisting column definitions

`serializeGridColumnSpecs(specs)` keeps the serializable fields (`id`, `field`, `header`, kinds, currency, boolean editable, bulk editable, editor descriptors, options, action, static string and structured tooltips, sizes, flex, align, filter, sortable, hide, and pinned) and drops callbacks and renderers.
`restoreGridColumnSpecs(baseSpecs, snapshot)` reads saved definitions, merges each saved spec over the matching current base spec so callbacks survive reload, ignores unknown ids, and appends new base columns so saved state survives adding columns.
If restored specs fail validation, the helper returns the base specs unchanged.

Pass the current definitions to `GridStateController` through `getColumnDefinitions` and restore them when building the initial grid definitions:

```ts
const specs = computed(() =>
    restoreGridColumnSpecs(BASE_SPECS, savedSnapshot()),
);
const columnDefs = computed(() =>
    resolveGridColumns(specs(), { gridId: "orders" }),
);
```

See [grid-state.md](./grid-state.md) for the snapshot payload and controller wiring.
