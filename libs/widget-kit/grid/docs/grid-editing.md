# Grid Editing

`GridEditController` adds optimistic editing, validation, atomic save, error reporting, and failure revert to a widget grid without wrapping `<ag-grid-angular>`.
The widget owns the grid and toolbar; the controller owns pending changes, validation state, saving state, and revert callbacks.

## Column editing setup

Mark editable columns in the spec with `editable` and/or `editor`.
A widget may gate editability behind an explicit edit mode by resolving those specs with an `editable` callback that reads edit-mode state, and highlight them with `DS_GRID_EDITABLE_CELL_CLASS` in `cellClassRules` and `DS_GRID_EDITABLE_HEADER_CLASS` in `headerClass`.
Call `api.refreshCells({ force: true })` and `api.refreshHeader()` when the mode changes so the highlight updates without replacing column definitions.

```ts
const SPECS = [
    {
        id: "quantity",
        header: "Quantity",
        kinds: "number",
        editable: true,
        bulkEditable: true,
        editor: {
            kind: "number",
            validators: [
                { kind: "required" },
                { kind: "min", value: 1 },
                { kind: "max", value: 1_000_000 },
            ],
        },
    },
];
```

`resolveGridColumns()` maps editor kinds to AG Grid provided editors and attaches a `getValidationErrors` callback that calls `validateGridValue()`.
Bind `[invalidEditValueMode]="'block'"` on the grid so AG Grid keeps the editor open and marks the cell invalid when a value fails validation.
When the user commits an invalid value, the cell receives `ag-cell-editing-error`, the editor input reports `aria-invalid="true"`, and no `cellValueChanged` event is emitted.

Wire cell edits into the controller from `(cellValueChanged)`:

```ts
protected onCellValueChanged(event: CellValueChangedEvent<Order>): void {
    const data = event.data;
    if (!data || Object.is(event.oldValue, event.newValue)) {
        return;
    }
    const colId = event.column?.getColId() ?? event.colDef.colId ?? "";
    if (!colId || colId === "actions") {
        return;
    }
    this.editController.recordEdit({
        rowId: data.id,
        colId,
        field: event.colDef.field ?? colId,
        oldValue: event.oldValue as unknown,
        newValue: event.newValue as unknown,
        data,
    });
}
```

Rows need a stable id through `getRowId` so reverts and saves map back to the correct row.
Suppress edit recording with a local flag when applying transactions for bulk edits or reverts.

## Controller options and state

```ts
protected readonly editController = new GridEditController<Order>({
    saveChanges: (changes) => this.saveOrderChanges(changes),
    validate: (change) => {
        const spec = this.currentSpecs.find((item) => item.id === change.colId);
        return spec?.editor?.validators?.length
            ? (validateGridValue(spec, change.newValue, change.originalRow)[0] ?? null)
            : null;
    },
    onRevert: (rows) => this.revertRows(rows),
    onSaved: () => this.afterSave(),
    onSaveError: (message) => this.notifySaveError(message),
});
```

`GridEditController` exposes:

- `pendingEdits` - computed list of pending `GridEditChange` records.
- `pendingCount` - computed number of pending cell edits.
- `dirty` - computed true when pending edits exist.
- `saving` - signal true while the save Observable is in flight.
- `saveError` - signal with the latest save error message.
- `cellErrors` - signal map of `rowId::colId` to validation messages.
- `cellError(rowId, colId)` and `hasPending(rowId, colId)` helpers.

`recordEdit()` stores the first original value for each edited row so a failure can revert the entire row.
Editing a cell back to its original value removes the pending change, and a row with no remaining pending changes is removed from the original row map.
`recordBulkEdit()` records column-scoped edits for multiple rows through the same pending map.

## Validation and save

`validateAll()` runs the optional `validate` callback over every pending change, stores messages in `cellErrors`, and returns false when any change is invalid.
`save()`:

1. Returns early when saving is already in progress or there are no pending changes.
2. Runs `validateAll()` and sets `saveError` when validation fails.
3. Sets `saving` true and clears `saveError`.
4. Subscribes to `saveChanges(changes)`.
5. On success clears pending changes, original rows, cell errors, and save errors, then calls `onSaved(result)`.
6. On failure records `saveError`, clears pending state, calls `onRevert(originalRows)` so the grid returns to committed row values, and calls `onSaveError(message)`.

The save Observable must be all-or-nothing from the service's perspective.
For example, `CoreDemoService.saveOrders()` validates updates and updates fixture state atomically, throwing before applying when `simulateFailure` is true or an update is invalid.

Revert rows into the grid with a transaction while suppressing edit events:

```ts
private revertRows(rows: readonly Order[]): void {
    const api = this.gridApi;
    if (!api || rows.length === 0) {
        return;
    }
    this.suppressEditEvents = true;
    try {
        api.applyTransaction({ update: rows.map((row) => ({ ...row })) });
    } finally {
        this.suppressEditEvents = false;
    }
}
```

Use `revert()` for the user-facing Revert button; it discards pending changes, clears errors, and calls `onRevert(originalRows)`.
Call `dispose()` on component destruction to unsubscribe any in-flight save.

## Column-scoped bulk editing

Bulk editing targets a selected column across loaded rows rather than overwriting the entire grid.
A widget toolbar selects one bulk-editable column and a value, validates the value using the same column rules, and builds updates only for rows whose current value differs.

```ts
const records: GridEditBulkRecord<Order>[] = [];
const updates: Order[] = [];
gridApi.forEachNode((node) => {
    const data = node.data;
    if (!data) {
        return;
    }
    const current = (data as unknown as Record<string, unknown>)[field];
    if (Object.is(current, value)) {
        return;
    }
    updates.push({ ...data, [field]: value });
    records.push({ rowId: data.id, colId, field, data, newValue: value });
});
this.suppressEditEvents = true;
try {
    gridApi.applyTransaction({ update: updates });
} finally {
    this.suppressEditEvents = false;
}
this.editController.recordBulkEdit(records);
```

`recordBulkEdit()` captures the previous value from each `data` record, so the subsequent save failure or Revert restores the original values for every changed row.
A bulk edit updates pending counts, uses the same validation and atomic save path, and reverts with the cell edits when the API call fails.

## Error reporting and refresh

Render `saveError` in a danger banner or notify the host with `HostCommandService` using `HostCommandType.NotificationShow` (`notification.show`) and fall back to `onAction({ type: "notify" })` when no host is connected.
After a successful save, reload grid row data from the domain service and refresh server queries so the grid reflects committed server state.
Keep the grid and toolbar under widget control; the toolkit does not inject toolbar UI.
