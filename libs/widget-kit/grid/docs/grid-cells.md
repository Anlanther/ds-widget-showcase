# Grid Cells, Tooltips, and Overlays

Shared cell components and overlays are registered by the built-in column rules or bound directly by a widget grid.
They use design-system primitives and tokens so status, boolean, action, tooltip, and empty states match the rest of the widget UI.

Each exported cell renderer and overlay component has a colocated `*.stories.ts` story file with `Widget Kit/Grid/<Component>` titles, required docs description headings, Actions spies, and mobile viewport coverage.
Grid stories render components through the story-only AG Grid harness under `libs/widget-kit/grid/storybook/harnesses/` with only the required AG Grid modules and treat AG Grid console errors and warnings as failures.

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

`WkActionCellRenderer` renders real `<button type="button">` controls for `actions` columns and invokes the widget's action handler through the AG Grid grid context.
Use `actions` for multiple buttons with optional `tone: "danger"`, or the single `action` descriptor.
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

## Identity, sparkline, and rating cells

`WkIdentityCellRenderer` renders a `ds-avatar` with primary and secondary text; configure `cellRendererParams` callbacks `primary`, `secondary`, `avatarName`, optional `icon`, and `tone`.
`WkSparklineCellRenderer` renders a lightweight token-based SVG bar or area sparkline with `kind` and a `values` callback; no chart library or AG Charts dependency is needed.
`WkRatingCellRenderer` renders design-system star icons with an accessible rating label and an optional `max`.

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

`tooltip` on a `GridColumnSpec` accepts `true` (show the formatted cell value), a static string, a `GridTooltipContent` object, or a callback returning a string, a `GridTooltipContent` object, or undefined.
When a tooltip is defined, set `tooltipComponent: WkGridTooltip` on `defaultColDef` or per column and register `TooltipModule`.
`WkGridTooltip` renders plain text and structured tooltip content with widget-kit tokens, a design-system raised surface, border, shadow, readable wrapping, and a viewport-capped width.
Use `[tooltipShowDelay]` on the grid to tune the delay.

`GridTooltipContent` supports:

- `title` - heading text shown at the top of the tooltip.
- `description` - supporting text below the title.
- `badge` - label and optional `DsBadgeVariant` tone shown beside the title.
- `details` - label, value, and optional `DsBadgeVariant` tone pairs rendered as a description list.
- `footnote` - muted supporting text at the bottom.

Keep structured tooltip content plain data; do not put HTML in tooltip values.
AG Grid validation and formula error tooltips use the column tooltip component and location.
`WkGridTooltip` applies the danger surface tone when `params.location` is `cellEditor` or `cellFormula`.
`dsGridTheme` tooltip parameters style AG Grid's built-in tooltip component; `WkGridTooltip` styles its own surface with `--ds-*` tokens.

A plain string tooltip uses `tooltip: true`, a fixed string, or a callback returning a string.
A structured tooltip returns `GridTooltipContent` from the column spec or callback:

```ts
{
    id: "reference",
    header: "Reference",
    tooltip: ({ data }) =>
        data
            ? {
                  title: data.reference,
                  description: data.instrumentName,
                  details: [
                      { label: "Symbol", value: data.instrumentSymbol },
                      { label: "Side", value: data.side, tone: "info" },
                  ],
              }
            : undefined,
}
```

AG Grid renders tooltips inside the grid popup layer, whose root wrapper has `overflow: hidden`.
Keep rich content concise and viewport-capped, and verify tooltips near grid edges when adding taller content.
For interactive rich content, enable `tooltipInteraction` on the grid and verify keyboard, focus, and touch behavior.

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
