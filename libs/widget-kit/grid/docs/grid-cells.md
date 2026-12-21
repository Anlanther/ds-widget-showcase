# Grid Cells, Tooltips, and Overlays

Shared cell components and overlays are registered by the built-in column rules or bound directly by a widget grid.
They use design-system primitives and tokens so status, boolean, action, tooltip, and empty states match the rest of the widget UI.

## Status cells

`WkStatusCellRenderer` renders a `ds-badge` for `status` columns.
Options come from `spec.options` or `spec.editor?.options` and use `GridColumnOption`:

```ts
const STATUS_OPTIONS = [
    { value: "open", label: "Open", tone: "info" },
    { value: "filled", label: "Filled", tone: "success" },
    { value: "rejected", label: "Rejected", tone: "danger" },
];
```

The renderer matches the cell value against option values, shows the option label, and uses `option.tone` as the badge variant, falling back to `neutral`.
When no option matches, it displays the raw value as text.
The renderer implements `refresh()` so value changes update the badge without recreating the cell.

## Boolean cells

`WkBooleanCellRenderer` renders `Yes` with a success badge for `true` or `"true"`, and `No` with a neutral badge otherwise.
The built-in `ds-boolean` rule assigns it automatically and centers the cell content.

## Action cells

`WkActionCellRenderer` renders a real `<button type="button">` for `actions` columns and invokes the widget's action handler through the AG Grid grid context.
Configure an action in the spec:

```ts
{
    id: "actions",
    header: "Actions",
    kinds: "actions",
    action: { id: "broadcast", label: "Broadcast" },
}
```

Provide a `GridActionContext` through `[context]` on the grid:

```ts
protected readonly gridContext: GridActionContext<Order> = {
    onCellAction: (event) => this.onCellAction(event),
    getRowId: (data) => data.id,
};
```

`GridCellActionEvent` includes `actionId`, `colId`, `rowId`, `value`, and `data`.
The built-in action rule sets `suppressMouseEventHandling` so clicking the button does not select or edit the cell as well.
The action column is non-sortable, non-editable, unfiltered, and has a minimum width of 150px.

## Broadcasting grid actions to other widgets

The toolkit does not hardcode widget interop identity.
The widget injects its interop context with `injectInterop({ appId, workspaceId, widgetId })` and publishes a typed message from the action callback:

```ts
private onCellAction(event: GridCellActionEvent<Order>): void {
    const reference = event.data?.reference ?? event.rowId;
    const message = `Grid action "${event.actionId}" on ${reference}`;
    this.interop.publish(
        createInteropMessage(InteropMessageType.Info, { text: message }),
    );
    this.onAction()?.({ type: "notify", message });
}
```

This keeps cross-widget messaging on the app-scoped `InteropService` contract and lets any widget map its grid actions to the appropriate typed message.
See [channels-and-messaging.md](../../../../libs/interop/docs/channels-and-messaging.md) for channel routing and [message-catalog.md](../../../../libs/interop/docs/message-catalog.md) for message types.

## Tooltips

`tooltip` on a `GridColumnSpec` accepts `true` (show the formatted cell value), a static string, or a callback returning a string or undefined.
When a tooltip is defined, set `tooltipComponent: WkGridTooltip` on `defaultColDef` or per column and register `TooltipModule`.
`WkGridTooltip` renders the tooltip text with widget-kit tokens and wraps text at a readable width.
Use `[tooltipShowDelay]` on the grid to tune the delay.

## Loading, empty, and no-matching overlays

The toolkit exports Angular overlay components that use `ds-spinner` and `ds-empty-state`:

- `WkGridLoadingOverlay` with `ILoadingOverlayAngularComp`
- `WkGridNoRowsOverlay` with `INoRowsOverlayAngularComp`
- `WkGridNoMatchingRowsOverlay` with `INoMatchingRowsOverlayAngularComp`

Wire them with AG Grid's `overlayComponentSelector` function:

```ts
protected readonly overlayComponentSelector: OverlaySelectorFunc<Order> = (params) => {
    switch (params.overlayType) {
        case "loading":
            return { component: WkGridLoadingOverlay };
        case "noRows":
            return { component: WkGridNoRowsOverlay };
        case "noMatchingRows":
            return { component: WkGridNoMatchingRowsOverlay };
        default:
            return undefined;
    }
};
```

Bind `[overlayComponentSelector]="overlayComponentSelector"` on the grid and use `[loading]` to control the loading state.
For the Infinite Row Model, binding `[loading]` to the server query controller's loading signal shows the loading overlay while a page is in flight.
